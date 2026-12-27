/* Garden of Two — who decides. At first nobody has to; two people talk. In a bigger village somebody must have the last word, and there are many ways to
   find out who: the oldest ones, everybody in one circle, one person they trust, one family, those who keep a faith, the best of every trade, a council,
   pebbles in a jar, or whoever is strongest and simply takes it. Which one it becomes depends on what people there think is right (js/49-ideals.js), on how
   many they are and on what they know. None of them is the last one. What people put up with is counted every day, and when it has been too little for too
   long, they sit down and do not get up again, or worse.

   town.rule: {kind, since, head: person id, seats: [person ids], laws (js/49-laws.js), next: the next election or look around, on the calendar, trust: 0..100, low: since when
     that is not enough, on the calendar, refused: how often the one in charge has looked the other way, faith: for the keepers, house: {id, name} for a family, side: who won} */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY;
  function known(id) { return !!G.S.known[id]; }
  function person(id) { return G.byId(G.S.people, id); }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function grown(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.guest && G.age(p) >= 16; }); }
  function adults(t) { return grown(t).filter(function (p) { return !p.at && !p.guest; }); }
  function pop(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.guest; }).length; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? '' : k === 'town' ? low(o[k]) : o[k]; }).replace(/(^|[.!?\u201d] )the /g, '$1The '); }
  function count(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n); }
  function P() { return G.politics; }

  /* ================================================================ whom they listen to */
  /* Friends, age, things made, a kind and careful nature. */
  function trust(p, folk) {
    var s = 0, a = G.age(p);
    folk.forEach(function (q) { if (q !== p) s += Math.min(60, p.bond[q.id] || 0); });
    return s / Math.max(1, folk.length - 1) + Math.min(26, (a - 16) * 0.7) + Math.min(24, p.made.length * 2.4) + p.trait.kind * 16 + p.trait.careful * 10 + p.trait.curious * 6 - (a > 76 ? (a - 76) * 2 : 0);
  }
  function trusted(t) { var f = grown(t).filter(function (p) { return !p.guest; }); return f.map(function (p) { return [trust(p, f), p]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (q) { return q[1]; }); }
  /* How alike two people think, -1..1. */
  function alike(a, b) { var v = G.idealsOf(a), w = G.idealsOf(b), s = 0, x = 0, y = 0, k; for (k in v) { s += v[k] * w[k]; x += v[k] * v[k]; y += w[k] * w[k]; } return x && y ? s / Math.sqrt(x * y) : 0; }
  function opposed(a, b) { var s = G.byId(G.S.sides || [], a), u = G.byId(G.S.sides || [], b); return !!(s && u && s.key === u.key && s.dir !== u.dir); }
  G.opposedSides = opposed;

  /* ================================================================ ways of deciding
     room: how many people it works for. ideal: what somebody has to think to like it. base: how readily people come to it once they can. pace: what it does to their days
     (idea: new ideas, build and craft: how fast that goes, joy: how fast good spirits wear off). gives: the same in words. */
  var RULE = {
    elders: { name: 'The elders', room: 32, base: 0.12, ideal: { new: -0.8, free: -0.2 }, pace: { idea: 0.94 }, does: 'When something has to be decided, the oldest talk it over by the fire until nobody disagrees anymore.', gives: 'Few quarrels, few surprises. New ideas come a little slower.',
      start: ['There were too many voices at the fire, so {names} were asked to listen to all of them and then say what to do. The elders decide in {town} now.', 'Two families wanted the same dry spot. {names} settled it in one evening, and since then everybody in {town} brings such things to the elders.'] },
    circle: { name: 'Everybody in one circle', room: 30, base: 0.08, ideal: { free: 0.5, own: -0.7 }, pace: { joy: 0.9, build: 0.95 }, does: 'They all sit down together, and stay until nobody disagrees anymore. It can take a while.', gives: 'Nobody is left out, and every fifth evening all of them sit together. Things get built a little slower.',
      start: ['Nobody in {town} wanted to be the one who decides. So all of them sat down in a circle, and stayed until it was decided. That is how they do it now.', '{name} said that a circle has no end where somebody could sit on top. {town} has decided everything in a circle since that night.'] },
    leader: { name: 'A leader', room: 38, base: 0.12, ideal: { free: -0.6, earth: -0.4 }, pace: { build: 1.1 }, does: 'One person the others trust has the last word, for as long as they are trusted.', gives: 'Somebody says where the next wall goes, so it gets built faster.',
      start: ['The others were still talking when the river rose. {name} was already carrying stones to the bank. {town} follows {name} now.', 'Nobody chose a day for it. At some point everybody in {town} simply looked at {name} before doing anything.'] },
    house: { name: 'One family', room: 42, base: 0.1, ideal: { new: -0.6, free: -0.4, own: 0.5 }, pace: { build: 1.06, idea: 0.96 }, does: 'The last word belongs to one family, and goes from parent to child.', gives: 'Nobody has to ask who comes next. Not everybody likes the answer.',
      start: ['When it had to be somebody else, nobody in {town} asked who. They looked at {name}, who has the same way of standing in a door as {old}. {house} decides here now.', '{old} had decided things in {town} for so long that the chair had taken the shape of the family. {name} sits in it now, and it fits.'] },
    keepers: { name: 'Those who keep the faith', room: 44, base: 0.14, ideal: { sky: 1 }, pace: { idea: 0.92, joy: 0.92 }, does: 'Faith and town are one here. Whoever believes most deeply is asked, and asks the sky.', gives: 'Hard days are easier to carry together. Questions with new answers have it harder.',
      start: ['In {town} they asked {name} about the weather, then about the harvest, and in the end about everything. {faith} and {town} are one now.', 'There were nearly as many people at the evening gatherings as there were in {town}, so they settled everything else there as well. Whoever keeps {faith} decides now.'] },
    crafts: { name: 'The trades', room: 48, base: 0.16, ideal: { earth: -0.7, new: 0.4 }, pace: { craft: 1.12, idea: 1.05 }, does: 'Every trade sends the one who is best at it. They decide quickly, and with dirty hands.', gives: 'Whatever is made here is made faster.',
      start: ['Whoever knows iron does not know rain, {name} said, and nobody knows both. So every trade in {town} sends somebody now: {names}.', '{names} were in the middle of an argument about a wheel when they noticed that they had just decided three other things as well. The trades decide in {town} now.'] },
    council: { name: 'A council', room: 50, base: 0.3, ideal: { peace: 0.5, free: 0.1 }, pace: { idea: 1.03 }, does: 'A few people from different families sit together and count hands.', gives: 'Somebody always has time to talk, with each other and with other towns.',
      start: ['One head is not enough for all of {town}, {name} said. Now {names} sit together, and three hands beat two.', 'A square table was built in {town}, with a chair on every side. {names} are the first council.'] },
    votes: { name: 'Everybody votes', room: 60, base: 0.42, ideal: { free: 0.7, new: 0.4 }, pace: { idea: 1.08, joy: 0.95 }, does: 'Every four years all grown people put a pebble in a jar for the one they want.', gives: 'Everybody counts. New ideas come faster, and laws change more often.',
      start: ['Everybody in {town} will get one pebble. There will be a few jars. For the first time, all of them will choose together.', '\u201cWhy do only the ones with chairs decide?\u201d somebody asked in {town}, and nobody had a good answer. From now on everyone votes.'] },
    strong: { name: 'Whoever is strongest', room: 40, base: -9, ideal: { peace: -0.8, free: -0.8 }, pace: { build: 1.12, idea: 0.84, joy: 1.2 }, does: 'Nobody asked for it. One of them says what is done, and a few others stand behind that chair.', gives: 'The work goes fast. Nobody sings while doing it.',
      start: ['One morning {name} stood in front of the stores of {town} with a few others and said that things would be simpler from now on. Nobody has laughed out loud since.', '{name} did not ask {town} who should decide. {name} asked who wanted to say something about it, and waited, with folded arms. Nobody did.'] }
  };
  G.RULE = RULE;
  var ENDS = {
    grow: ['{town} has grown. What works for twenty people around one fire does not work for {n}.', 'There are {n} of them in {town} now, and some of them had never even been asked.'],
    talk: ['Nobody in {town} was really against {was}, but hardly anybody was for it anymore either.', 'It took {town} a whole evening to agree that {was} had had its time.'],
    sit: ['{x} people in {town} sat down by the fire in the morning and did not get up to work. In the evening {old} came out, looked at them, and sat down as well.', 'Nobody in {town} shouted. {x} of them simply stopped doing what {old} said. After a while {old} noticed that there was nothing left to say.'],
    gone: ['{old} is not there anymore, and {town} had to think about who decides.', 'After {old} there was a long silence in {town}, and nobody wanted to be the one to fill it alone.'],
    revolt: ['It was over by the evening. {old} does not decide anything in {town} anymore.'], heir: [''], force: [''], first: [''], faith: ['']
  }, WAS = { elders: 'asking the elders', circle: 'sitting in a circle', leader: 'following one person', house: 'following one family', keepers: 'asking the faithful', crafts: 'asking the trades', council: 'the council', votes: 'voting', strong: 'doing as they are told' };
  function title(t) { var r = t.rule; return !r ? '' : { elders: 'elder', circle: 'one of the circle', leader: 'leader', house: 'head of the house', keepers: 'keeper of the faith', crafts: 'speaker of the trades', council: 'speaker of the council', votes: 'elected speaker', strong: 'the one in charge' }[r.kind]; }
  G.ruleTitle = title;
  G.rulePace = function (what, t) { t = t || G.hereTown(); return (t && t.rule && RULE[t.rule.kind].pace[what]) || 1; };
  G.roomFor = function (t) { return (t && t.rule ? RULE[t.rule.kind].room : 28) + (G.S.towns.length < 2 ? 8 : 0); };

  var ALONE = { leader: 1, house: 1, keepers: 1, strong: 1 };                 // one person, one family or one faith has the last word

  /* ---- what is possible in a town, and what fits it ---- */
  /* The faith that a good part of a town belongs to, or null. */
  function faithIn(t, share) {
    var n = {}, all = adults(t), best = null; if (all.length < 4) return null;
    all.forEach(function (p) { if (p.faith) n[p.faith.id] = (n[p.faith.id] || 0) + (p.faith.depth > 30 ? 1 : 0.6); });
    (G.S.faiths || []).forEach(function (f) { if ((n[f.id] || 0) >= all.length * share && (!best || n[f.id] > n[best.id])) best = f; }); return best;
  }
  G.faithIn = faithIn;
  /* The best of every trade: [person, ...]. */
  function trades(t) {
    var top = {}, k; adults(t).forEach(function (p) { var s = p.trade; if (!s || (p.skill[s] || 0) < 18) return; if (!top[s] || p.skill[s] > top[s].skill[s]) top[s] = p; });
    var out = []; for (k in top) if (out.indexOf(top[k]) < 0) out.push(top[k]); return out.sort(function (a, b) { return (b.skill[b.trade] || 0) - (a.skill[a.trade] || 0); }).slice(0, 6);
  }
  function heir(h, t) {
    if (!h) return null;
    return (h.kids || []).map(person).filter(function (p) { return p && p.town === t.id && !p.at && !p.guest && G.age(p) >= 17 && G.age(p) < 66; }).sort(function (a, b) { return (b.bond[h.id] || 0) + G.age(b) - (a.bond[h.id] || 0) - G.age(a); })[0] || null;
  }
  function may(t, k) {
    var n = pop(t), e = G.eraOf(t).id;
    return k === 'elders' ? n >= 8 && e >= 1 : k === 'circle' ? n >= 8 && n <= 36 && e >= 1 : k === 'leader' ? n >= 10 && e >= 2 : k === 'house' ? !!(t.rule && (t.rule.kind === 'leader' || t.rule.kind === 'strong') && heir(person(t.rule.head), t) && G.since(t.rule.since) > 5)
      : k === 'keepers' ? n >= 9 && !!faithIn(t, 0.5) : k === 'crafts' ? n >= 14 && e >= 4 && trades(t).length >= 4 : k === 'council' ? n >= 14 && e >= 4 && G.knows(t, 'writing') : k === 'votes' ? n >= 14 && e >= 6 && (G.knows(t, 'paper') || G.knows(t, 'printing_press')) : false;
  }
  function score(t, k) {
    var all = adults(t), s = 0; all.forEach(function (p) { s += G.like(G.idealsOf(p), RULE[k].ideal); }); s = all.length ? s / all.length : 0;
    return s * 2.4 + RULE[k].base - Math.max(0, pop(t) - RULE[k].room) * 0.06;
  }
  /* The way that would suit this town best, other than the one it has: {k, s}. */
  function best(t, luck) {
    var out = null, now = t.rule && t.rule.kind, k, s; for (k in RULE) { if (k === now || !may(t, k)) continue; s = score(t, k) + G.rnd() * (luck || 0.25); if (!out || s > out.s) out = { k: k, s: s }; } return out;
  }

  function seatsFor(t, kind) {
    var list = trusted(t).filter(function (p) { return !p.at; }), out = [], n = kind === 'elders' || kind === 'keepers' ? 3 : kind === 'council' ? (pop(t) > 26 ? 5 : 3) : 0, f, sides = {};
    if (kind === 'crafts') return trades(t).map(function (p) { return p.id; });
    if (kind === 'keepers') { f = t.rule && t.rule.faith; return list.filter(function (p) { return p.faith && p.faith.id === f; }).sort(function (a, b) { return keeps(b) - keeps(a); }).slice(0, 3).map(function (p) { return p.id; }); }
    if (kind === 'elders') list = list.filter(function (p) { return G.age(p) >= 30; }).concat(list).filter(function (p, i, a) { return a.indexOf(p) === i; }).slice(0, 8).sort(function (a, b) { return a.born - b.born; });
    if (kind === 'council') G.sidesIn(t).forEach(function (s) { var h = G.headOfSide(s, t); if (h && G.membersOf(s, t).length >= 4 && out.length < n - 1 && !kinOf(out, h)) out.push(h); });                    // whoever speaks for many gets a chair
    list.forEach(function (p) { if (out.length < n && out.indexOf(p) < 0 && !(kind === 'council' && kinOf(out, p))) out.push(p); });
    return out.map(function (p) { return p.id; });
  }
  function keeps(p) { var f = p.faith && G.byId(G.S.faiths, p.faith.id); return !f ? 0 : p.faith.depth + (f.founder === p.id ? 60 : 0) + Math.min(20, G.age(p) * 0.3); }
  function kinOf(l, p) { return l.some(function (q) { return q.mate === p.id || p.mom === q.id || p.dad === q.id || q.mom === p.id || q.dad === p.id; }); }
  function namesOf(ids) { return G.list(ids.map(person).filter(Boolean).slice(0, 5).map(function (p) { return p.name; })); }

  /* A new way of deciding begins. how: grow, talk, sit, gone, heir, faith, force, revolt, first. x: {by: person, old: name, n} */
  function begin(t, kind, how, x) {
    var S = G.S, old = t.rule, was = old && person(old.head), list = trusted(t).filter(function (p) { return !p.at; }), r, f, words, h, s; x = x || {};
    if (!list.length) return null;
    r = t.rule = { kind: kind, since: S.tick, head: null, seats: [], laws: old ? old.laws : [], no: (old && old.no) || {}, next: kind === 'votes' ? G.cal() : G.inYears(2), trust: 60 };
    if (kind === 'keepers') { f = faithIn(t, 0.3); if (f) r.faith = f.id; }
    if (kind === 'house') { h = x.by || heir(was, t) || list[0]; r.house = { id: (was || h).id, name: 'the house of ' + (was || h).name }; }
    r.seats = seatsFor(t, kind); h = x.by || h || null;
    if (!h && kind === 'leader') h = list.filter(function (p) { return G.age(p) < 66 && p !== was; })[0] || list[0];
    r.head = kind === 'circle' || kind === 'votes' ? null : h ? h.id : r.seats.length && kind !== 'council' ? r.seats[0] : list[0].id;
    if (kind === 'council' && r.seats.indexOf(r.head) < 0) r.seats[0] = r.head;
    h = person(r.head) || list[0]; s = G.sidesIn(t).filter(function (q) { var o = {}; o[q.key] = q.dir * 100; return how !== 'force' && G.like(o, RULE[kind].ideal) > 0.38 && G.membersOf(q, t).length > 2; })[0];
    words = { names: namesOf(r.seats), name: h.name, town: t.name, n: pop(t), x: x.n ? G.cap(count(x.n)) : '', old: x.old || (was && was.name) || 'The old one', was: old ? WAS[old.kind] : 'the old way', faith: f ? f.name : '', house: r.house ? r.house.name : '' };
    G.log('rule', fill((G.pick(ENDS[how] || ['']) + ' ' + G.pick(RULE[kind].start)).trim(), words) + (s && how !== 'first' ? ' ' + G.cap(s.name) + ' had asked for it for a long time.' : ''), { who: r.seats.concat(r.head ? [r.head] : []), big: true });
    if (s) s.won++;
    adults(t).forEach(function (p) { p.need.joy = Math.min(100, p.need.joy + (kind === 'strong' ? -18 : 9)); });
    G.emit('rule', { town: t, how: how }); return r;
  }

  /* ================================================================ do they put up with it? */
  /* How content somebody is with the way it is decided here, 0..100. */
  G.approves = function (p, t) {
    var r = t && t.rule, v, s, h, n = 0; if (!r) return 50;
    v = G.idealsOf(p); h = r.head && person(r.head); s = 47 + G.like(v, RULE[r.kind].ideal) * 28;
    r.laws.forEach(function (l) { n += G.like(v, G.spiritOf(l)); }); s += G.clamp(n, -2.4, 2.4) * 8;
    if (h && h !== p) s += G.clamp(((p.bond[h.id] || 0) - 24) * 0.17, -6, 10) + alike(p, h) * 8;
    if (G.standsBehind) s += (G.standsBehind(p, { it: RULE[r.kind].ideal, keep: 1, by: h && h !== p ? h : null }) - 0.5) * 16;           // and what they have learned from living like this
    if (h === p || r.seats.indexOf(p.id) >= 0) s += 16;
    if (p.side && h && h.side && h !== p) s += p.side === h.side ? 9 : opposed(p.side, h.side) ? -15 : -3;
    if (r.kind === 'keepers') s += p.faith && p.faith.id === r.faith ? 10 : -15;
    if (r.kind === 'house' && h && G.related(p, h)) s += 9;
    /* People get used to a way of deciding, and after some years they get tired of it. Those who vote can do something about that. */
    n = G.since(r.kind === 'votes' && r.last ? r.last.tick : r.since); s += Math.min(5, n * 0.8) - (r.kind === 'votes' ? 0 : G.clamp((n - 9) * (ALONE[r.kind] ? 1.1 : 0.7), 0, 15));
    s += (p.need.joy - 74) * 0.14 - (p.need.food < 40 ? 8 : 0) - Math.max(0, pop(t) - RULE[r.kind].room) * 1.1;
    return Math.round(G.clamp(s, 0, 100));
  };
  function mood(t) {
    var r = t.rule, all = adults(t), now; if (!all.length) return; now = all.reduce(function (n, p) { return n + G.approves(p, t); }, 0) / all.length;
    r.trust = r.trust === undefined ? Math.round(now) : Math.round((r.trust + (now - r.trust) * Math.max(0.02, 0.3 * G.share())) * 10) / 10;
    if (r.trust < 43) { if (r.low === undefined) r.low = Math.round(G.cal()); } else if (r.trust > 47) { delete r.low; r.refused = 0; }
  }
  function unhappy(t) {
    var r = t.rule, long = r.low === undefined ? 0 : (G.cal() - r.low) / DAY / C.YEAR, b; if (long < 0.6 || G.since(r.since) < 1.6) return false;
    if (r.kind === 'votes') { if (long > 1.2 && (r.next - G.cal()) / DAY / C.YEAR > 0.6 && G.rare(0.09)) { r.next = G.cal(); G.log('rule', 'Nobody in ' + low(t.name) + ' wanted to wait for the next election. They will vote now.', { who: [] }); } return false; }
    if (!ALONE[r.kind]) { if (G.rare(0.08) && (b = best(t))) { begin(t, b.k, 'talk'); return true; } return false; }
    if ((G.seasonOf ? G.seasonOf(t) : G.date().season) !== 3 && G.rare(0.16)) G.callMeeting(t, { kind: 'sit', how: 'sit', label: 'Sitting down, and not working', at: 66, to: 318 });
    return false;
  }
  /* The day is over, and they are still sitting there. Does somebody come out? */
  function sat(t, m) {
    var r = t.rule, all = adults(t), n = m.who.length, h = r && person(r.head), v, b, yes; if (!h || !ALONE[r.kind] || n < 3) return;
    v = G.idealsOf(h); yes = 0.08 + n / Math.max(1, all.length) * 0.75 + (h.trait.kind - 0.5) * 0.6 - (r.kind === 'strong' ? 0.24 : 0) + G.clamp(v.peace / 400, -0.2, 0.2) + (r.refused || 0) * 0.13;
    if (G.chance(yes) && (b = best(t))) { begin(t, b.k, 'sit', { n: n }); return; }
    r.refused = (r.refused || 0) + 1; r.trust = Math.max(0, r.trust - 3);
    G.log('rule', fill(G.pick(['{x} people in {town} sat by the fire all day and did not work. {name} looked out of the window, and let them sit.', 'In {town} the hammers were quiet today. {x} people sat there and waited for {name} to say something. {name} said that supper would be late, then.', '{x} people in {town} sat down and asked {name} to listen. {name} listened for as long as it takes to close a door.']), { x: G.cap(count(n)), town: t.name, name: h.name }), { who: [h.id].concat(m.who.slice(0, 3)) });
    if (G.revolt && r.refused > 1) G.revolt(t);
  }
  /* Now and then somebody who thinks that strength is right does not wait to be asked. */
  function seize(t) {
    var r = t.rule, all, p; if (r.kind === 'strong' || G.since(r.since) < 2 || !(r.trust < 40 || (G.threatened && G.S.wars && G.threatened(t) && r.trust < 56)) || !G.rare(0.022)) return false;
    all = adults(t);
    p = all.filter(function (q) { var v = G.idealsOf(q); return G.age(q) >= 20 && G.age(q) < 60 && q.id !== r.head && v.peace < -42 && v.free < -10 && q.trait.hardy > 0.5 && all.filter(function (o) { return o !== q && (o.side && o.side === q.side || (o.bond[q.id] || 0) > 38) && G.idealsOf(o).peace < 0; }).length >= 3; }).sort(function (a, b) { return G.idealsOf(a).peace - G.idealsOf(b).peace; })[0];
    if (!p) return false; begin(t, 'strong', 'force', { by: p }); G.note(p, 'feeling', 'ui_scroll', 'Nobody else was doing anything about it.', '', null); return true;
  }

  /* ================================================================ elections */
  function withSide(p) { var s = G.sideOf(p); return s ? p.name + ' of ' + s.name : p.name; }
  function election(t) {
    var S = G.S, all = adults(t), list = trusted(t).filter(function (p) { return G.age(p) < 78 && !p.at; }), r = t.rule, was = person(r.head), run = [], n = {}, a, b, words, first = !r.last, w, s;
    if (!r || r.kind !== 'votes') return; if (all.length < 5 || list.length < 2) { r.next = G.inYears(1); return; }
    G.sidesIn(t).map(function (s) { return [G.membersOf(s, t).length, G.headOfSide(s, t)]; }).filter(function (q) { return q[0] > 2 && q[1]; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, 3).forEach(function (q) { if (run.indexOf(q[1]) < 0) run.push(q[1]); });
    (S.causes || []).forEach(function (c) { var o = c.over === undefined && c.k === 'lead' && c.town === t.id && person(c.to); if (o && o.town === t.id && !o.at && o.stands && run.indexOf(o) < 0) { run.unshift(o); if (run.length > 3) run.pop(); } });       // somebody whom others want to see there
    if (was && was.town === t.id && !was.at && G.age(was) < 76 && run.indexOf(was) < 0) run.push(was);
    if ((r.terms || 1) >= (G.law('terms', t) ? 2 : 3)) run = run.filter(function (p) { return p !== was; });
    list.slice(0, 7).sort(function () { return G.rnd() - 0.5; }).forEach(function (p) { if (run.length < 3 && run.indexOf(p) < 0) run.push(p); }); if (run.length < 2) { r.next = G.inYears(1); return; }
    run.forEach(function (p) { n[p.id] = 0; });
    all.forEach(function (v) {                                                 // for whoever is close to them, thinks like them, or has not done badly so far
      var top = -1e9, pick = null;
      run.forEach(function (p) {
        var s = v === p ? 60 : (v.bond[p.id] || 0) * 0.7 + (G.related(v, p) ? 16 : 0) + alike(v, p) * 34 + (v.side && p.side ? (v.side === p.side ? 34 : opposed(v.side, p.side) ? -34 : 0) : 0) + trust(p, all) * 0.3 + G.rnd() * 28 + (p === was ? (r.trust - 52) * 0.7 : 0) + ((S.causes || []).some(function (c) { return c.over === undefined && c.k === 'lead' && c.to === p.id && c.with.indexOf(v.id) >= 0; }) ? 40 : 0); if (s > top) { top = s; pick = p; }
      }); n[pick.id]++;
    });
    run.sort(function (x, y) { return n[y.id] - n[x.id]; }); a = run[0]; b = run[1]; s = G.sideOf(a);
    r.terms = a === was ? (r.terms || 1) + 1 : 1; r.head = a.id; r.seats = run.map(function (p) { return p.id; }); r.next = G.inYears(4); r.last = { tick: S.tick, votes: run.map(function (p) { var s = G.sideOf(p); return [p.id, p.name, n[p.id], s ? s.id : null]; }) };
    words = first ? '{a} won the first election {town} ever held, with {x} pebbles against {y}.' : a === was ? '{town} voted, and {a} stays: {x} pebbles, and {y} for {b}.' : n[a.id] - n[b.id] <= 1 ? 'They counted the jars in {town} twice. {a} beat {b} by a single pebble.' : was ? '{town} voted. {a} takes over from {c}, with {x} pebbles against {y} for {b}.' : '{a} was elected in {town}, with {x} pebbles against {y} for {b}.';
    if (n[a.id] === n[b.id]) words = 'It was a tie in {town}, so {a} and {b} drew straws. {a} has the longer one.';
    w = s && P().want ? P().want(s, t) : null; r.last.vow = w ? w.words : null; r.side = s ? s.id : null; r.promise = w ? w.key : null; if (w) t.lawAt = undefined; if (s) s.won++;
    G.sidesIn(t).forEach(function (q) { if (q !== s && run.some(function (p) { return p.side === q.id; })) q.lost++; });
    G.log('rule', fill(words, { a: withSide(a), b: withSide(b), c: was && was.name, town: t.name, x: n[a.id], y: n[b.id] }) + (w ? ' ' + a.name + ' had promised ' + w.words + '.' : ''), { who: [a.id, b.id], big: first || !!s });
    all.forEach(function (p) { p.need.joy = Math.min(100, p.need.joy + (s && p.side === s.id ? 12 : 5)); }); r.trust = Math.min(100, (r.trust || 55) + 8); G.emit('rule', { town: t, how: 'vote' });
  }

  /* ================================================================ who sits there */
  /* Whoever is gone, moved away or lost everybody's trust makes room. */
  function keepSeats(t) {
    var S = G.S, r = t.rule, h, list, gone, long, fresh, was, next, b, f;
    if (r.was !== r.head) { r.was = r.head; r.headSince = S.tick; }
    r.seats = r.seats.filter(function (id) { var p = person(id); return p && p.town === t.id && !p.guest; });
    if (r.kind === 'circle') { r.head = null; if (G.date().days % 5 === t.id % 5) G.callMeeting(t, { kind: 'circle', how: 'sit', label: 'Sitting in the circle', at: C.DUSK - 70, to: C.DUSK + 40 }); return; }
    h = person(r.head); gone = !h || h.town !== t.id || h.guest;
    if (r.kind === 'votes') {
      if (gone) r.head = null; if (!gone && G.cal() < r.next) return; if ((S.meets || []).some(function (m) { return m.town === t.id && m.kind === 'count'; })) return;
      S.meets = (S.meets || []).filter(function (m) { return m.town !== t.id; }); if (!G.callMeeting(t, { kind: 'count', how: 'count', label: 'Dropping a pebble in a jar', at: 90, to: 330 })) return; return;
    }
    if (r.kind === 'keepers') {
      f = faithIn(t, 0.34); if (!f || f.id !== r.faith) { b = best(t); if (b) { begin(t, b.k, 'talk'); return; } }
      if (gone || r.seats.length < 2 || G.cal() >= r.next) { r.next = G.inYears(3); r.seats = seatsFor(t, 'keepers'); if (gone && r.seats.length) { r.head = r.seats[0]; if (person(r.head) && f) G.log('rule', person(r.head).name + ' keeps ' + f.name + ' in ' + low(t.name) + ' now, and with it everything else.', { who: [r.head] }); } } return;
    }
    if (r.kind === 'crafts') {
      if (!gone && r.seats.length >= 3 && G.cal() < r.next) return; r.next = G.inYears(2); r.seats = seatsFor(t, 'crafts'); if (r.seats.length < 3) { b = best(t); if (b) { begin(t, b.k, 'talk'); return; } }
      if (r.seats.indexOf(r.head) < 0) { list = trusted(t).filter(function (p) { return r.seats.indexOf(p.id) >= 0; }); if (list[0]) { r.head = list[0].id; if (gone) G.log('rule', list[0].name + ' speaks for the trades of ' + low(t.name) + ' now.', { who: [r.head] }); } } return;
    }
    long = r.kind !== 'elders' && r.kind !== 'house' && r.kind !== 'strong' && r.head && G.law('terms', t) && G.since(r.headSince) > 8;
    if (long && !gone) {
      list = trusted(t).filter(function (p) { return p !== h && !p.at; }); if (!list.length) return; r.head = list[0].id; r.next = G.inYears(2); if (r.kind === 'council' && r.seats.indexOf(r.head) < 0) r.seats[Math.max(0, r.seats.indexOf(h.id))] = r.head;
      G.log('rule', h.name + ' has decided things in ' + low(t.name) + ' for eight years, and by law that is enough. ' + list[0].name + ' carries it now.', { who: [list[0].id, h.id] }); G.emit('rule', { town: t }); return;
    }
    if ((r.kind === 'elders' && r.seats.length < 2) || (r.kind === 'council' && r.seats.length < 3)) { was = r.seats.slice(); r.seats = seatsFor(t, r.kind); fresh = r.seats.filter(function (id) { return was.indexOf(id) < 0; }).map(person)[0]; if (fresh && r.kind === 'council') G.log('rule', fresh.name + ' has a chair on the council of ' + low(t.name) + ' now.', { who: [fresh.id] }); }
    if (!gone && (r.kind !== 'leader' || G.cal() < r.next)) return;
    list = trusted(t).filter(function (p) { return !p.at; }); if (!list.length) return; r.next = G.inYears(2);
    if (r.kind === 'elders') { r.head = r.seats[0] || list[0].id; return; }
    if (!gone && list.indexOf(h) < 3) return;                                 // still among the most trusted
    was = h || G.person(r.head) || {};
    if (gone && (r.kind === 'leader' || r.kind === 'strong' || r.kind === 'house')) {      // somebody who had the last word is gone: the moment when things change
      next = heir(was, t); b = best(t);
      if (r.kind === 'house') { next = next || grown(t).filter(function (p) { return !p.at && !p.guest && G.age(p) < 66 && r.house && G.related(p, was); })[0]; if (next) { r.head = next.id; r.trust = Math.max(46, r.trust - 4); G.log('rule', next.name + ' decides in ' + low(t.name) + ' now. ' + G.pick(['It is what the family has always done.', was.name ? was.name + ' would have done it differently. Everybody says that every time.' : 'Nobody asked.']), { who: [next.id] }); G.emit('rule', { town: t }); return; } if (b) { begin(t, b.k, 'gone', { old: was.name }); return; } }
      if (next && G.chance(G.clamp(0.42 + score(t, 'house') * 0.7, 0.08, 0.85))) { begin(t, 'house', 'heir', { by: next, old: was.name }); if (t.rule.house) t.rule.house = { id: was.id || next.id, name: 'the house of ' + (was.name || next.name) }; return; }
      if (b && (r.kind === 'strong' || b.s > score(t, r.kind) + 0.1)) { begin(t, b.k, 'gone', { old: was.name }); return; }
    }
    r.head = list[0].id;
    G.log('rule', gone ? list[0].name + (r.kind === 'council' ? ' speaks for the council of ' : ' leads ') + low(t.name) + ' now. Nobody had to say it.' : 'People in ' + low(t.name) + ' stopped asking ' + h.name + ' and started asking ' + list[0].name + '. ' + h.name + ' was the first to notice.', { who: [list[0].id] }); G.emit('rule', { town: t });
  }

  /* ================================================================ once a day, at dawn: js/49-laws.js calls this for every town */
  G.decidingDaily = function (t) {
    var r = t.rule, b;
    if (!r) { if (pop(t) >= 8 && G.eraOf(t).id >= 1 && G.chance(0.09) && (b = best(t, 0.5))) begin(t, b.k, 'first'); return; }
    mood(t); keepSeats(t); r = t.rule; if (t.under || G.since(r.since) < 2.5) return;
    if (unhappy(t) || seize(t)) return; r = t.rule;
    if (pop(t) > RULE[r.kind].room + 2 && G.rare(0.05)) { b = best(t); if (b && RULE[b.k].room > RULE[r.kind].room) { begin(t, b.k, 'grow'); return; } }
    if (r.kind !== 'strong' && G.since(r.since) > 5 && G.rare(0.05)) {         // slowly, people begin to think differently, or simply know more
      b = best(t); if (b && b.s > score(t, r.kind) + 0.22 + Math.min(0.2, r.trust / 500)) begin(t, b.k, b.k === 'keepers' ? 'faith' : pop(t) > RULE[r.kind].room - 4 ? 'grow' : 'talk');
    }
  };
  function headOf(t) { return (t.rule && person(t.rule.head)) || trusted(t)[0] || null; }
  G.politics = {
    fill: fill, count: count, grown: grown, adults: adults, pop: pop, trusted: trusted, alike: alike, headOf: headOf, begin: begin, best: best, title: title, ALONE: ALONE,
    met: function (t, m) { if (!t || !t.rule) return; if (m.kind === 'count') election(t); else if (m.kind === 'sit') sat(t, m); }
  };
})();
