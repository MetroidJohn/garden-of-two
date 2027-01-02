/* Garden of Two — people talking, and what every thought comes down to.

   The words live in js/46-talk-*.js. This file decides what two people have to say to each other right now, fills in the names
   and things, and lets the talk have consequences: whoever is asked for reeds goes to fetch reeds, a shared worry weighs
   on both, good news cheers, belief and doubt travel.

   It also keeps the thoughts log: every bubble over a head, in plain words, with what came of it. */
G.TALK = {};
(function () {
  'use strict';
  var C = G.C;
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function named(id) { return low(G.nameOf(id)).replace(/^the /, ''); }
  function known(id) { return !!G.S.known[id]; }

  /* How far their language has come: 0 the first days, 5 today. Children speak a step simpler. */
  G.speech = function (p, q) {
    var lv = [0, 1, 2, 2, 3, 3, 4, 4, 5][G.era().id];
    if (lv === 0 && Object.keys(G.S.known).length > 3) lv = 1;
    if (lv > 1 && (G.age(p) < 10 || (q && G.age(q) < 10))) lv--;
    return lv;
  };

  var WHERE = { GRASS: 'out on the grass', MEADOW: 'in the meadow', WOODS: 'in the woods', SAND: 'by the lake', GRAVEL: 'up in the hills', SHALLOW: 'by the water', GARDEN: 'in the garden', DRY: 'out on the steppe', ICE: 'far in the cold', JUNGLE: 'in the jungle', SEA: 'by the sea' };
  function whereIs(item, p) {
    var n = G.nearestNode(item, p.x, p.y, {}), k;
    if (item === 'meat' || item === 'hide' || item === 'bone') return 'in the woods';
    if (!n) return 'somewhere out there';
    for (k in G.T) if (G.T[k] === G.tileAt(n.x, n.y)) return WHERE[k] || 'out there';
    return 'out there';
  }

  /* What is there to talk about? Each candidate: [how pressing, topic, slots, what the talk changes]. */
  function subjects(p, q) {
    var S = G.S, out = [], pr = null, i, e, a = G.age(p), b = G.age(q), d = G.date(), late = d.t >= C.DUSK, f;
    function put(w, topic, slots, after) { if (topic === 'needs' ? G.TALK.needs : G.TALK[topic]) out.push([w * (0.4 + G.rnd()), topic, slots || {}, after]); }
    function lines(topic, want) { return topic; }
    S.projects.forEach(function (x) { if (x.by === p.id && (!pr || x.first)) pr = x; });
    if (G.idolTalk && (f = G.idolTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                       // the figure they are standing next to: children ask

    if (a > 4 && a < 12 && b > 56 && G.goalAsk && (f = G.goalAsk(p, q))) put(f.w, f.topic, f.slots, f.after);          // did you get what you wanted?
    if (a < 12 && b < 12) { put(9, 'kids'); put(3, season(d)); return out; }
    if (a < 12) { put(9, 'kid_adult'); put(2, 'kids'); return out; }

    if (pr && pr.first) {
      var short = missingPart(pr), told = (pr.told = pr.told || []);
      if (told.indexOf(q.id) < 0) put(13, 'idea', { thing: named(pr.what), athing: G.an(pr.what) }, function () { told.push(q.id); if (told.length > 12) told.shift(); G.bother(q, G.item(pr.what).want, 5); });
      if (short && b >= 12) put(12, 'help', { thing: named(pr.what), athing: G.an(pr.what), part: low(G.nameOf(short, 2)), place: whereIs(short, p) }, function () { q.promise = { item: short, goal: pr.what, until: S.tick + C.DAY }; note(q, 'word', short, 'Promised ' + p.name + ' to help find ' + low(G.nameOf(short, 2)) + ' for ' + G.the(pr.what) + '.', '', pr.what); });
    }
    if (G.gearTalk && (f = G.gearTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                       // who has the axe, and for how long: js/43-gear.js
    if (G.tradeTalk && (f = G.tradeTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                     // what one wants from the other, and what it is worth
    if (G.stuck(p)) put(11, 'stuck', {}, function () { G.bother(q, G.stuck(p) ? G.stuck(p).want : 'craft', 12); });
    if (p.thank === q.id) put(16, 'thanks', {}, function () { p.thank = null; G.bond(p, q, 5); });
    /* news of the last few days that q was not part of */
    for (i = S.log.length - 1; i >= 0 && i > S.log.length - 14; i--) {
      e = S.log[i];
      if (S.tick - e.t > C.DAY * 2.5) break;
      if (e.who.indexOf(q.id) >= 0 || (e.heard && e.heard.indexOf(q.id) >= 0)) continue;
      var who = e.who.length ? G.person(e.who[0]) : null, hear = hearing(e, q);
      if (!who) continue;
      if (e.kind === 'new' && e.what && G.item(e.what)) put(7, 'news_new', { name: who.id === p.id ? 'I' : who.name, thing: named(e.what), athing: G.an(e.what) }, hear);
      if (e.kind === 'birth') put(9, 'news_birth', { baby: who.name, name: G.person(who.mom) ? G.person(who.mom).name : p.name }, hear);
      if (e.kind === 'death') put(10, 'news_death', { dead: who.name }, function () { hear(); p.need.joy = Math.min(100, p.need.joy + 5); G.bother(q, 'love', 6); });
      if (e.kind === 'arrive' && who.id !== p.id) put(8, 'news_arrive', { name: who.name }, hear);
    }
    if (q.from === 'traveler' && S.tick - q.arrived < C.DAY * 6) put(9, 'welcome', {}, function () { G.bond(p, q, 6); });
    if (p.dream && p.dream.state === 'dreamt' && S.tick - (p.dream.woke || 0) < C.DAY * 1.5 && !p.dream.told) put(12, 'dream', { dream: p.dream.saw }, function () { if (p.dream) p.dream.told = true; if (G.wonder) G.wonder(q, 'dream', 6); });
    if (G.faithTalk && (f = G.faithTalk(p, q))) put(6, f.topic, f.slots, f.after);
    if (G.idealTalk && (f = G.idealTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                    // what they think is right
    if (G.grudgeTalk && (f = G.grudgeTalk(p, q))) put(f.w, f.topic, f.slots, f.after);
    if (G.digTalk && (f = G.digTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                         // how far it is to the next stone, and what it is like below
    if (G.causeTalk && (f = G.causeTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                     // something somebody cannot stop thinking about
    if (G.goalTalk && (f = G.goalTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                       // what somebody lives for
    if (G.diploTalk && (f = G.diploTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                    // treaties, borders, the guest from the other town: js/50-diplomacy.js
    if (G.scarceTalk && (f = G.scarceTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                  // what has become rare, and who has it
    if (G.fieldTalk && (f = G.fieldTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                    // somebody was met on the way: js/49-meeting.js
    /* who decides, what was decided, how it stands with the others, and what travelers saw */
    var home = G.townOf && G.townOf(p), r = home && home.rule, head = r && G.byId(S.people, r.head), t0, l0;
    if (head && head !== p && head !== q && G.chance(0.3)) put(5, r.kind === 'votes' && r.last && S.tick - r.last.tick < C.DAY * 6 ? 'vote' : 'rule', { name: head.name });
    if (r && head && head !== p && head !== q && r.last && r.last.vow && G.since(r.last.tick) < 1.5 && G.chance(0.4)) put(6, 'promise', { name: head.name });
    if (r && r.laws.length && (l0 = r.laws[r.laws.length - 1]) && S.tick - l0.tick < C.DAY * 8) put(6, 'law', { law: G.lawOf(l0).name.charAt(0).toLowerCase() + G.lawOf(l0).name.slice(1) });
    if (S.towns.length > 1 && G.chance(0.35)) { t0 = G.pick(S.towns.filter(function (t) { return t !== home; })); l0 = S.ties && S.ties[Math.min(t0.id, home.id) + '|' + Math.max(t0.id, home.id)]; put(5, l0 && l0.row ? 'row' : 'town', { town: t0.name.replace(/^The /, 'the ') }); }
    /* a war is on everybody's mind, and for a while afterward, too */
    if (S.wars && S.towns.length > 1) {
      var tie = G.warOf(home), old = S.wars[S.wars.length - 1], foe = tie ? G.town(tie.a === home.id ? tie.b : tie.a) : old && (old.a === home.id || old.b === home.id) && G.since(old.until) < 1.5 ? G.town(old.a === home.id ? old.b : old.a) : null;
      if (foe && foe !== home) { foe = { town: foe.name.replace(/^The /, 'the ') }; put(tie ? 9 : 7, tie ? 'war' : 'peace', foe); if (p.fought && b >= 14) put(tie ? 10 : 6, 'fought', foe); }
    }
    if (G.woeTalk && (f = G.woeTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                         // the day the ground moved, bigger every time
    if (p.tale && p.tale.text && S.tick - p.tale.tick < C.DAY * 6) put(11, 'tale', { tale: p.tale.text }, function () { G.bother(q, 'travel', 8); G.bother(q, 'wonder', 4); });
    if (G.moralTalk && (f = G.moralTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                    // right and wrong, and what somebody has on their mind
    var both = G.bothers(p)[0];
    if (both && both.level > 26) put(4 + both.level / 11, 'needs', { want: both.want }, function () { G.bother(q, both.want, 7); p.need.joy = Math.min(100, p.need.joy + 4); });
    if (G.workTalk && (f = G.workTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                      // something they want to build
    if ((p.preg || q.preg) && (p.mate === q.id)) put(8, 'child_expected');
    if (p.mate === q.id) put(6, 'pair'); else if (G.couldPair(p, q)) put(9, 'sweet', {}, function () { G.bond(p, q, 2); });
    if (G.craftTalk && (f = G.craftTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                    // what only one of them can make
    if (a - b > 10 && b < 24) { var skill = lastMade(p); if (skill) put(7, 'teach', skill, function () { teach(p, q); }); }
    if (a > 52) { var old = oldThing(p); if (old) put(7, 'story', old, function () { G.bother(q, 'learn', 4); if (q.skill) q.skill.study = Math.min(100, (q.skill.study || 0) + 0.6 * Math.max(0.05, G.share())); }); }
    if (S.sky.kind === 'rain') put(4, 'rain');
    if (G.airTalk) G.airTalk(p).forEach(function (x) { put(x[0], x[1]); });                             // storms, fog, the heat, the line
    if (late) put(4, 'night');
    if (G.natureTalk && (f = G.natureTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                   // bees, and what has come up by itself
    if (G.herdTalk && (f = G.herdTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                       // a dog, a goat on the roof, a horse that has been born
    if (G.skyTalk && (f = G.skyTalk(p, q))) put(f.w, f.topic, f.slots, f.after);                         // what was up there last night
    put(3.4, season(d));
    return out;
  }
  function season(d) { return G.seasonTopic ? G.seasonTopic() : ['spring', 'summer', 'autumn', 'winter'][d.season]; }
  function hearing(e, q) { return function () { e.heard = e.heard || []; if (e.heard.length < 30) e.heard.push(q.id); q.need.joy = Math.min(100, q.need.joy + (e.kind === 'death' ? 0 : 6)); }; }
  function missingPart(pr) {
    var it = G.item(pr.what), key, id;
    for (key in it.uses) if ((pr.have[key] || 0) < it.uses[key]) { id = G.either(key).filter(function (x) { return G.RAW[x]; })[0]; if (id && id !== 'ash' && id !== 'wool' && id !== 'milk') return id; }
    return null;
  }
  function lastMade(p) {
    var can = function (k) { return G.canMake ? G.canMake(p, k) : known(k); }, own = p.made.filter(can), id = G.pick(own.length ? own : Object.keys(G.S.known).slice(-25).filter(can)), it = id && G.item(id), part;          // nobody shows what they cannot do
    if (!it || !it.with.length) return null;
    part = Object.keys(it.uses)[0];
    return { thing: named(id), part: low(G.nameOf(G.either(part)[0], 2)), tool: named(it.with[0]) };
  }
  function teach(p, q) { var k, best = null; for (k in p.skill) if (!best || p.skill[k] > p.skill[best]) best = k; if (best) q.skill[best] = Math.min(100, (q.skill[best] || 0) + (Math.max(0, p.skill[best] - (q.skill[best] || 0)) * 0.06 + 0.5) * Math.max(0.05, G.share())); }
  function oldThing(p) {
    var S = G.S, old = function (id) { return (G.firstOf && G.firstOf(id)) || S.known[id]; }, list = Object.keys(S.known).filter(function (id) { var ago = G.since(old(id).tick); return ago > 14 && G.age(p) - ago > 12; }), id = list.length ? G.pick(list) : null;
    return id && G.item(id) ? { thing: named(id), name: old(id).byName } : null;
  }

  /* Pick a subject and the words for it. Returns {topic, lines: [text, ...], after}. */
  G.converse = function (p, q) {
    var list = subjects(p, q), lv = G.speech(p, q), i, c, pool, words, slots;
    list.sort(function (a, b) { return b[0] - a[0]; });
    for (i = 0; i < list.length; i++) {
      c = list[i];
      pool = c[1] === 'needs' ? (G.TALK.needs[c[2].want] || [])[lv] : G.TALK[c[1]][lv];
      if (!pool || !pool.length) continue;
      words = fresh(pool, c[1] + lv + (c[2].want || ''));
      slots = Object.assign({ me: p.name, you: q.name }, c[2]);
      return { topic: c[1], want: c[2].want, lines: words.map(function (s) { return fill(s, slots); }), after: c[3], slots: slots };
    }
    return { topic: 'chat', lines: [], after: null, slots: {} };
  };
  /* Not the same words again soon. */
  function fresh(pool, key) {
    var S = G.S, said = S.said = S.said || {}, last = said[key] === undefined ? -1 : said[key], i = Math.floor(G.rnd() * pool.length);
    if (pool.length > 1 && i === last) i = (i + 1) % pool.length;
    said[key] = i;
    return pool[i];
  }
  function fill(s, slots) {
    s = s.replace(/\{(\w+)\}/g, function (m, k) { return slots[k] === undefined ? '' : slots[k]; }).replace(/\s+([.,?])/g, '$1').replace(/\s+/g, ' ').trim();
    s = s.replace(/\bI (makes|has|was|is|did|does)\b/g, function (m, v) { return 'I ' + { makes: 'make', has: 'have', was: 'was', is: 'am', did: 'did', does: 'do' }[v]; });
    return s.charAt(0).toUpperCase() + s.slice(1).replace(/([.?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });          // a sentence may begin with a word that was filled in
  }
  G.keepTalk = function (p, q, talk) {
    var S = G.S;
    if (!talk.lines.length) return;
    S.talks.push({ t: S.tick, topic: talk.topic, a: p.id, b: q.id, names: [p.name, q.name], lines: talk.lines.map(function (s, i) { return [i % 2 ? q.id : p.id, s]; }) });
    if (S.talks.length > 40) S.talks.shift();
  };

  /* ---- the thoughts log ---- */
  function note(p, kind, icon, text, then, what) {
    var S = G.S, e = { t: S.tick, who: p.id, name: p.name, kind: kind, icon: icon, text: text, then: then || '', what: what || null };
    S.thoughts.push(e); if (S.thoughts.length > 400) S.thoughts.splice(0, 40);
    G.emit('thought', e);
    return e;
  }
  G.note = note;
  /* Add what came of a thought to the entry that began it. */
  G.noteThen = function (what, text) {
    var S = G.S, i, e;
    for (i = S.thoughts.length - 1; i >= 0; i--) { e = S.thoughts[i]; if (e.what === what && (e.kind === 'idea' || e.kind === 'dream')) { e.then = (e.then ? e.then + ' ' : '') + text; G.emit('thought', e); return; } }
  };
  function he(p) { return p.sex === 'f' ? 'she' : 'he'; }
  var MEANS = {
    carry: 'tired of too many trips with full arms', food: 'thinking about food', warmth: 'cold and tired of it', rest: 'worn out from bad sleep', gather: 'fed up with how slowly the gathering goes', craft: 'annoyed at having no right tool', joy: 'bored', health: 'worried about someone falling ill',
    learn: 'puzzling over something nobody can answer', store: 'cross about food going bad', travel: 'nursing sore feet', love: 'missing someone', wonder: 'wondering about the big questions', safe: 'afraid of the next time'
  };
  var SAID = {
    carry: 'Told {q} how tired {he} is of all the carrying.', food: 'Talked with {q} about food, and only about food.', warmth: 'Told {q} how cold {he} gets.', rest: 'Told {q} about another bad night.', gather: 'Grumbled to {q} that gathering takes forever.',
    craft: 'Grumbled to {q} about not having the right tool.', joy: 'Told {q} how bored {he} is.', health: 'Told {q} that {he} worries about somebody falling ill.', learn: 'Asked {q} something that nobody can answer.', store: 'Grumbled to {q} that the food goes bad.',
    travel: 'Complained to {q} about sore feet.', love: 'Told {q} how much {he} misses someone.', wonder: 'Asked {q} what it is all for.'
  };
  var ABOUT = {
    cause: 'Tried to win {q} over: {goal}.', side: 'Told {q} about {side}.', mood: 'Grumbled to {q} about {name}.', grudge: 'Told {q} about the trouble with {name}.', insult: 'Had words with {q}. Not good ones.', sorry: 'Made up with {q}.', feud: 'Talked with {q} about the trouble with {side}.', idol: 'Stood in front of {idol} with {q}.', promise: 'Talked with {q} about what {name} had promised.',
    heaven_comet: 'Talked with {q} about {sign}.', heaven_eclipse: 'Told {q} where {he} was when the sun went out.', heaven_redmoon: 'Talked with {q} about the red moon.', heaven_shower: 'Told {q} how many stars fell.', heaven_lights: 'Talked with {q} about the lights.', sign: 'Showed {q} {sign}.',
    life: 'Told {q} what it should all be for: {goal}.', life_yes: 'Asked {q} whether it had worked out, and it had: {goal}.', life_no: 'Asked {q} whether it had worked out. It had not, and that was all right: {goal}.',
    rule: 'Talked with {q} about {name}.', vote: 'Talked with {q} about the election.', law: 'Told {q} about the new law: {law}.', town: 'Talked with {q} about {town}.', row: 'Grumbled with {q} about {town}.', tale: 'Told {q} about {tale}.', war: 'Talked with {q} about the war with {town}.', fought: 'Told {q} a little about the fighting.', peace: 'Talked with {q} about how quiet it is now.',
    idea: 'Told {q} about {thing}.', help: 'Asked {q} for help with {thing}.', stuck: 'Admitted to {q} that nothing is working.', thanks: 'Thanked {q}.', news_new: 'Told {q} about {thing}.', news_birth: 'Told {q} that {baby} was born.', news_death: 'Remembered {dead} together with {q}.', news_arrive: 'Told {q} about {name}, who has come to stay.',
    dream: 'Told {q} about a dream of {dream}.', sweet: 'Likes {q}, and it shows.', pair: 'Chatted with {q} about nothing much, the good kind of nothing.', teach: 'Showed {q} how to make {thing}.', story: 'Told {q} about the days before {thing}.', kids: 'Played with {q}.', kid_adult: 'Asked {q} a question.', welcome: 'Made {q} feel at home.',
    how: 'Asked {q} how they make {thing} here, and got a long answer.', hush: 'Asked {q} how they make {thing} here, and got a friendly smile.',
    child_expected: 'Talked with {q} about the child that is coming.', faith: 'Told {q} what {he} believes.', doubt: 'Told {q} about {his} doubts.', rite: 'Talked with {q} about the gathering.', rain: 'Talked with {q} about the rain.', night: 'Sat with {q} in the dark, talking.', meal: 'Shared a meal with {q}.', work: 'Talked with {q} over the work.'
  };
  Object.assign(ABOUT, { bees: 'Talked with {q} about the bees.', nobees: 'Asked {q} where all the bees have gone.', swarm: 'Told {q} about the swarm.', stung: 'Showed {q} a swollen hand, and told the whole story.', sprout: 'Told {q} about something that has come up by itself.', treefall: 'Talked with {q} about the old tree that fell.', wild_near: 'Talked with {q} about what lives out there.', wild_hurt: 'Showed {q} the marks of the teeth.', wild_tell: 'Told {q} what to do when something growls.', wild_won: 'Told {q} how they got it, twice.' });
  G.noteTalk = function (p, q, talk) {
    var t = talk.topic === 'needs' ? SAID[talk.want] : /^yes_/.test(talk.topic) ? 'Thinks the same as {q}: {ideal}.' : /^no_/.test(talk.topic) ? 'Could not agree with {q}, and still says: {ideal}.' : ABOUT[talk.topic];
    if (!t || !talk.lines.length || (['spring', 'summer', 'autumn', 'winter'].indexOf(talk.topic) >= 0)) return;
    t = t.replace('{q}', q.name).replace(/\{he\}/g, he(p)).replace('{his}', p.sex === 'f' ? 'her' : 'his').replace(/\{(\w+)\}/g, function (m, k) { return k === 'thing' && talk.slots.athing ? talk.slots.athing : talk.slots[k] || ''; });
    note(p, 'word', 'ui_talk', t, '', null);
  };
  /* An idea: what wore on them, and what they thought of. */
  G.noteIdea = function (p, pr, want) {
    var b = { carry: 'Too many trips with full arms', food: 'Not enough good food', warmth: 'Cold and tired of it', rest: 'One bad night too many', gather: 'The gathering is too slow', craft: 'No right tool for the work', joy: 'A long, dull evening', health: 'Worry about falling ill', learn: 'A question that would not go away', store: 'Food gone bad again', safe: 'Fear of the next time', travel: 'Aching feet', love: 'Missing someone', wonder: 'A big question at night' }[want] || 'Something would not let go';
    if (p.dream && p.dream.became && G.S.tick - (p.dream.woke || 0) < 300) b = 'A dream of ' + p.dream.saw;
    note(p, 'idea', pr.what, b + ', so ' + he(p) + ' thought of ' + G.an(pr.what) + (pr.toward ? ', as a first step toward ' + G.an(pr.toward) : '') + '.', '', pr.what);
  };
  var LAST = {};                                       // the plain feelings: at most one of a kind per person per day
  G.on('loaded', function () { LAST = {}; });
  G.noteFeeling = function (p, key, icon, text) {
    var k = p.id + key;
    if (G.S.tick - (LAST[k] || -9999) < C.DAY) return;
    LAST[k] = G.S.tick; note(p, 'feeling', icon, text, '', null);
  };
  G.meaning = MEANS;
})();
