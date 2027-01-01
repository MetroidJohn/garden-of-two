/* Garden of Two — causes: what somebody cannot stop thinking about, and what becomes of it when they begin to talk.

   A note from outside comes as a dream. Most dreams are about things. Some are about people: attack that town, make peace with them, you should lead, there ought
   to be a law. Nobody has to obey a dream. A gentle person who dreams of a war washes it off in the morning. But if it falls on the right ground, it becomes a
   cause: they talk to one after another, stand on a stump, and win some over or none. When enough of them stand behind it, it goes before the town, and the town
   decides the way it always does (js/49-deciding.js). Then it is a war, a pact, a law, a new leader, or an evening when somebody walks home alone.

   S.causes: [{id, k, by: person id, byName, town, to: town, person or law id | null, toName, text: the note, since, zeal: 0..100, with: [person ids], tried, asked: tick, over: tick, how: 'won' | 'lost' | 'let go' | 'gone'}]
   k: war, peace, friend, join, free, lead, topple, law, unlaw */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, P = G.politics;
  var KINDS = {};                                                            // more things to be won over for: js/50-diplomacy.js
  G.causeKind = function (k, o) { KINDS[k] = o; ICON[k] = o.icon; SAW[k] = o.saw; NOT[k] = o.not; };
  function person(id) { return G.byId(G.S.people, id); }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? '' : o[k]; }).replace(/(^|[.!?\u201d] )the /g, '$1The '); }
  function him(p) { return p.sex === 'f' ? 'her' : 'him'; }
  function list() { return (G.S.causes = G.S.causes || []); }
  function active(c) { return c.over === undefined; }
  G.causeOf = function (p) { return list().filter(function (c) { return active(c) && c.by === p.id; })[0] || null; };
  G._.causesIn = function (t) { return list().filter(function (c) { return active(c) && c.town === t.id; }); };

  /* ================================================================ understanding a note */
  function plain(s) { return ' ' + String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  /* A name in a note, even if a letter is wrong. */
  function near(a, b) { var i, j, d = [], n; if (Math.abs(a.length - b.length) > 1 || a.length < 5) return a === b; for (i = 0; i <= a.length; i++) { d[i] = [i]; for (j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } n = d[a.length][b.length]; return n <= 1; }
  function names(w, name) { var n = plain(name).trim().replace(/^the /, ''), l = w.trim().split(' '), k = n.split(' ').length, i; if (!n) return false; if (w.indexOf(' ' + n + ' ') >= 0 || w.indexOf(' ' + n + 's ') >= 0) return true; for (i = 0; i + k <= l.length; i++) if (near(l.slice(i, i + k).join(' '), n)) return true; return false; }
  var WAR = / (attack|attacks|fight|fighting|war|raid|conquer|invade|invasion|battle|destroy|crush|defeat|march (on|against)|revenge|take over (the )?(town|city|nation|country)|strike) /, PEACE = / (peace|peaceful|truce|forgive|apologi[sz]e|make up|say sorry|stop (the )?(war|fight|fighting)|no (more )?(war|fight|fighting)|end the war|talk to them) /;
  var FRIEND = / (friend|friends|befriend|friendship|ally|allies|alliance|coalition|pact|treaty|trade with|help) /, JOIN = / (join|unite|united|union|merge|one (country|nation|people)|same country) /, FREE = / (independent|independence|break (away|free)|rebel|rebellion|secede|rise up|free (us|yourselves|our town|your town)|leave the (country|nation|kingdom|empire)|own country) /;
  var LEAD = / (lead|leader|chief|king|queen|ruler|rule|president|mayor|boss|captain|in charge|take charge|take over|take power|be elected|run for) /, DOWN = / (overthrow|get rid of|depose|remove|replace|kick out|throw out|vote out|topple|dethrone|bring down|end the rule) /, UNLAW = / (abolish|end the law|no more law|against the law|get rid of the law|undo the law|strike the law|repeal) /, OUGHT = / (law|laws|rule that|forbid|forbidden|ban|allow|allowed|must|should|shall|nobody|no one|everybody|everyone|every) /;
  var LAWS = {
    share: 'share food|sharing food|feed the|nobody goes hungry|nobody hungry|no one hungry|feed every', trees: 'replant|plant a tree|plant trees|protect the forest|save the trees|cut trees|cutting trees', quiet: 'quiet|noise|silence at night', water: 'clean water|keep the water|dirty water', old: 'old people|the old|elderly|elders rest|retire|retirement', day: 'day off|rest day|day of rest|weekend|sunday|holiday',
    guests: 'guests|visitors|hospitality', measure: 'measure|weights|weighing|fair trade', school: 'school|schools|education|children learn|learn to read|teach the children|teach children', spring: 'hunting|hunt', word: 'speak|free speech|speech|a voice|have a say', books: 'copy the books|copy books|copies of', healers: 'doctors|healers|heal everyone|help the sick|health care|healthcare',
    smoke: 'smoke|pollution|dirty air|clean air', lights: 'lights off|lights out|turn off the lights|see the stars', last: 'avoid war|never go to war|no war', promise: 'keep promises|keep their promises|keep your word|contracts', trades: 'a trade|learn a job|a job|a craft', own: 'property|private|own what|keep what|stealing|theft|thieves|robbers|steal from', basket: 'save the stones|save stones|save the stone|save the rocks|waste stone|save the ore',  common: 'share everything|belongs to everyone|belongs to everybody|belong to everybody|belong to everyone|everything is shared|in common|communal',
    tenth: 'tax|taxes|tithe|reserve|save food', open: 'strangers welcome|welcome strangers|welcome everyone|welcome everybody|open borders|open the gates|open the door|let strangers in|immigrants|newcomers', shut: 'close the gates|no strangers|keep strangers out|keep people out|closed borders|close the border|close the borders', watch: 'night watch|guard|guards|keep watch', market: 'market',
    many: 'more children|more babies|big families|large families|have children|have babies', few: 'fewer children|small families|less children|two children|one child', belief: 'freedom of religion|believe what|any faith|any religion|every religion|religious freedom', terms: 'term limits|step down|leaders change|new leader every', holy: 'everybody prays|everyone prays|must pray|must worship|attend', arms: 'army|soldiers|train|training|militia|learn to fight|weapons', secret: 'secret|secrets|tell nobody how|keep what we know'
  };
  function lawIn(w) { var id, best = null, top = 0; for (id in LAWS) if (G.LAW[id]) LAWS[id].split('|').forEach(function (k) { if (w.indexOf(' ' + k + ' ') >= 0 && k.length > top) { top = k.length; best = id; } }); for (id in G.LAW) if (w.indexOf(plain(G.LAW[id].name)) >= 0) best = id; return best; }
  /* The town they mean: one that is named, one of a country that is named, or, if it only says "the neighbors", the one that fits. */
  function townIn(w, t, k) {
    var S = G.S, others = S.towns.filter(function (o) { return o !== t; }), hit = others.filter(function (o) { return names(w, o.name); })[0], r; if (hit) return hit;
    r = (S.realms || []).filter(function (q) { return q.ended === undefined && names(w, q.name) && q.towns.indexOf(t.id) < 0; })[0];
    if (r) return others.filter(function (o) { return r.towns.indexOf(o.id) >= 0; }).sort(function (a, b) { return far(t, a) - far(t, b); })[0] || null;
    if (!others.length || !(/ (them|they|others|other|neighbou?rs?|neighbou?ring|town|towns|village|villages|city|cities|nation|nations|country|countries|kingdom|enemy|enemies|foe|rivals?|somebody|someone) /.test(w) || k === 'war' || k === 'peace')) return null;
    return others.sort(function (a, b) { return bad(t, b, k) - bad(t, a, k); })[0];
  }
  function far(a, b) { var q = G.P; return !q || a.cx === undefined ? 0 : Math.abs(q.dx((a.cx || 0) * q.CW, (b.cx || 0) * q.CW)) + Math.abs(((a.cy || 0) - (b.cy || 0)) * q.CH); }
  function bad(t, o, k) { var tie = G.tie(t, o), s = 60 - tie.warmth + (tie.row ? 30 : 0) + (tie.war ? 60 : 0) - far(t, o) / 200; return k === 'war' || k === 'peace' ? s : -s; }
  /* {k, to, toName} | null: is this note about people? */
  G.readCause = function (text, p) {
    var w = plain(text), t = G.townOf(p), S = G.S, r = t.rule, head = r && person(r.head), o, q, id;
    if (/ (dream|sleep) /.test(w) && w.length < 20) return null;
    q = S.people.filter(function (x) { return x !== p && x.town === p.town && G.age(x) >= 16 && w.indexOf(' ' + plain(x.name).trim() + ' ') >= 0; })[0] || null;
    if (PEACE.test(w) && !(WAR.test(w) && / no | never | not /.test(w) === false && / then | until | win /.test(w))) { o = townIn(w, t, 'peace'); return o ? { k: 'peace', to: o.id, toName: low(o.name) } : null; }
    if (UNLAW.test(w) && (id = lawIn(w)) && r && G.law(id, t)) return { k: 'unlaw', to: id, toName: P.lawName({ id: id }) };
    if (DOWN.test(w) && r && (q || head || / (leader|king|queen|chief|ruler|council|elders|keeper) /.test(w))) { if (!q || (head && q === head) || r.seats.indexOf(q.id) >= 0) return { k: 'topple', to: (q || head || {}).id || null, toName: (q || head) ? (q || head).name : low(G.RULE[r.kind].name) }; }
    if (FREE.test(w) && (t.realm || t.under)) return { k: 'free', to: null, toName: low(t.name) };
    if ((WAR.test(w) || (/ (take over|take|occupy|capture) /.test(w) && townNamed(w, t))) && !(q && !townNamed(w, t))) { o = / (law|laws|ban|forbid|outlaw|against war) /.test(w) ? null : townIn(w, t, 'war') || (G.townMeant && G.townMeant(text, p)); if (!o && / (law|laws|ban|forbid|outlaw|against war) /.test(w)) { o = townIn(w, t, 'peace'); return o ? { k: 'peace', to: o.id, toName: low(o.name) } : null; } return o ? { k: 'war', to: o.id, toName: low(o.name) } : null; }
    if ((JOIN.test(w) || / (create|make|found|form|start|build) (a |an |our |your |one )?(own |new |big |great )?(country|nation|kingdom|empire) /.test(w)) && (o = townIn(w, t, 'join') || (S.towns.length > 1 ? townIn(' friend' + w, t, 'friend') : null)) && (townNamed(w, t) || / (towns|everybody|everyone|all|country|nation|kingdom|empire|together) /.test(w))) return { k: 'join', to: o.id, toName: low(o.name) };
    if (FRIEND.test(w) && (o = townIn(w, t, 'friend'))) return { k: 'friend', to: o.id, toName: low(o.name) };
    if (OUGHT.test(w) && (id = lawIn(w)) && !G.law(id, t) && / (law|laws|rule|forbid|ban|must|nobody|no one|everybody|everyone|every) /.test(w)) return { k: 'law', to: id, toName: P.lawName({ id: id }) };
    if (r && / (no more|stop|save|protect|never|dont|end) /.test(w) && (id = lawIn(w)) && !G.law(id, t)) return { k: 'law', to: id, toName: P.lawName({ id: id }) };
    if (r && / (make|write|pass|create|need|want|new|another|more|some) (a |an |some |more )?(new |good |better |fair |other )*(law|laws|rule|rules) /.test(w)) {                       // any law: the one that is closest to their heart
      id = Object.keys(G.LAW).filter(function (k) { var l = G.LAW[k]; return !G.law(k, t) && (l.needs || []).every(function (n) { return G.S.known[n]; }) && !(l.not || []).some(function (n) { return G.law(n, t); }) && P.open(k, t); }).sort(function (a, b) { return G.like(G.idealsOf(p), G.spiritOf({ id: b })) - G.like(G.idealsOf(p), G.spiritOf({ id: a })); })[0];
      if (id) return { k: 'law', to: id, toName: P.lawName({ id: id }) };
    }
    if (LEAD.test(w) && !/ (law|traffic) /.test(w)) return { k: 'lead', to: (q || p).id, toName: (q || p).name };
    return null;
  };
  function townNamed(w, t) { return G.S.towns.some(function (o) { return o !== t && names(w, o.name); }) || (G.S.realms || []).some(function (r) { return names(w, r.name); }); }

  /* What a cause stands for, as ideals, and what it is called in the middle of a sentence. */
  function spirit(c) {
    var q, v, o = {}, k; if (c.k === 'law' || c.k === 'unlaw') { v = G.spiritOf({ id: c.to }); for (k in v) o[k] = c.k === 'law' ? v[k] : -v[k]; return o; }
    if (c.k === 'lead') { q = person(c.to); v = q ? G.idealsOf(q) : {}; for (k in v) o[k] = v[k] / 100; return o; }
    return { war: { peace: -1 }, peace: { peace: 1 }, friend: { open: 0.7, peace: 0.4 }, join: { open: 0.7, own: -0.3 }, free: { free: 0.7, open: -0.3 }, topple: { free: 0.8 } }[c.k] || (KINDS[c.k] && KINDS[c.k].spirit) || {};
  }
  function goal(c) { return KINDS[c.k] ? KINDS[c.k].words(c) : { war: 'a war with ' + c.toName, peace: 'peace with ' + c.toName, friend: 'friendship with ' + c.toName, join: 'one country with ' + c.toName, free: 'a town that decides for itself', lead: c.to === c.by ? 'leading this town' : c.toName + ' as the one who leads', topple: 'a town without ' + c.toName + ' in charge', law: 'a law: ' + c.toName, unlaw: 'the end of a law: ' + c.toName }[c.k]; }
  G.causeGoal = goal;
  var ICON = { war: 'ui_war', peace: 'ui_peace', friend: 'ui_heart', join: 'ui_heart', free: 'sd_free1', lead: 'rule_leader', topple: 'ui_fist', law: 'ui_scroll', unlaw: 'ui_scroll' };
  G.causeIcon = function (c) { return ICON[c.k]; };

  /* ================================================================ the morning after */
  var SAW = {
    war: ['a red sky over {x} and a great many feet', 'standing on the wall of {x}, and nobody cheering yet', 'a drum that would not stop until they were at the gates of {x}'], peace: ['the road to {x}, with a table standing in the middle of it', 'a white cloth on a stick, and somebody from {x} walking toward it'], friend: ['somebody from {x} at the door with a loaf still warm', 'two fires, one here and one in {x}, answering each other'],
    join: ['a map without the line between here and {x}'], free: ['a gate that opened from the inside'], lead: ['a chair that had been standing empty for a long time, and fitted', 'everybody looking the same way, and it was this way'], topple: ['an empty chair, and nobody sad about it'], law: ['a stone with words on it, and everybody nodding while they read'], unlaw: ['a stone with words on it, face down in the grass']
  };
  G.causeSaw = function (c) { return fill(G.pick(SAW[c.k]), { x: c.toName }); };
  var NOT = {
    war: ['Dreamed of a war with {x}, and washed it off in the morning with cold water.', 'Woke up with clenched hands, and did not know whom they were meant for. Did not want to know, either.', 'Dreamed of marching on {x}. Has a cousin there, or could have.'],
    other: ['Had a dream about {goal}. By breakfast it had shrunk to nothing.', 'Dreamed of {goal}, and laughed out loud on waking.', 'Dreamed of {goal}. It is a nice thought for somebody else.']
  };
  /* Does it take root? A dream is no order: it depends on who they are, and on how often it comes back. */
  G.takeToHeart = function (p, r, text) {
    var S = G.S, t = G.townOf(p), v = G.idealsOf(p), old = G.causeOf(p), c, yes, m = p.trait, sway = G._.sway ? G._.sway(p) : 0; if (!r || G.age(p) < 14) return null;
    if (old && old.k === r.k && old.to === r.to) { old.zeal = Math.min(100, old.zeal + 32); old.text = text; G.note(p, 'dream', ICON[old.k], fill(G.pick(['The same dream again. It must mean something.', 'Dreamed of {goal} once more, and got up before the others.']), { goal: goal(old) }), '', null); return old; }
    c = { id: G.id(), k: r.k, by: p.id, byName: p.name, town: t.id, to: r.to, toName: r.toName, text: text, since: S.tick, zeal: 52 + Math.round(sway * 30 + m.hardy * 16 + m.curious * 8 + G.rnd() * (sway > 0.4 ? 8 : 14)), with: [], tried: 0, asked: S.tick }; if (r.item) c.item = r.item;
    yes = 0.66 + sway * 0.75 + G.like(v, spirit(c)) * 0.4 + (r.k === 'war' ? (0.5 - m.kind) * 0.7 + (m.hardy - 0.5) * 0.4 - (p.fought ? 0.12 : 0) : r.k === 'lead' && r.to === p.id ? (m.hardy + m.playful - 1) * 0.3 : r.k === 'topple' ? (50 - G.approves(p, t)) / 90 : r.k === 'peace' ? 0.15 : 0) + (p.dreamt && p.dreamt.k === r.k && p.dreamt.to === r.to ? 0.3 * p.dreamt.n : 0);
    p.dreamt = p.dreamt && p.dreamt.k === r.k && p.dreamt.to === r.to ? { k: r.k, to: r.to, n: p.dreamt.n + 1 } : { k: r.k, to: r.to, n: 1 };
    if (r.k === 'war' && S.noWar) { G.note(p, 'dream', 'ui_war', 'Dreamed of a war with ' + c.toName + '. But there are no wars in this world, and in the morning nobody would have known how to begin one.', '', null); return null; }
    if (!G.chance(G.clamp(yes, 0.08, 0.94 + sway * 0.06))) { G.note(p, 'dream', ICON[r.k], fill(G.pick(NOT[r.k] || NOT.other), { x: c.toName, goal: goal(c) }), '', null); return null; }
    if (old) end(old, 'let go');
    list().push(c); if (S.causes.length > 60) S.causes = S.causes.filter(function (q, i) { return active(q) || i > S.causes.length - 40; });
    G.log('cause', fill(G.pick(['{p} woke up and could think of nothing else: {goal}.', '{p} was quiet all morning. Around noon it came out: {goal}. That is what it should be.', 'Something has got into {p}\u2019s head and will not leave: {goal}.']), { p: p.name, goal: goal(c) }), { who: [p.id] }); G.emit('cause', { cause: c, what: 'begins' });
    return c;
  };

  /* ================================================================ winning people over */
  function wins(c, q, p, more) {                                              // does q come along? Their second network answers, and whoever has a sister over there hears it differently
    var t = G.town(c.town), o, tie, s; if (c.with.indexOf(q.id) >= 0 || q.id === c.by || q.id === c.to || G.age(q) < 16 || q.town !== c.town) return false;
    s = G.standsBehind(q, { it: spirit(c), by: p }) - 0.56 + (more || 0) + c.zeal / 900 + p.trait.playful * 0.08;
    if (c.k === 'war' || c.k === 'peace') { o = G.byId(G.S.towns, c.to); if (!o) return false; tie = G.tie(t, o); s += (c.k === 'war' ? 1 : -1) * ((50 - tie.warmth) / 260 + (tie.row ? 0.09 : 0) + (tie.war ? 0.05 : 0)); if (c.k === 'war' && q.kids.concat([q.mom, q.dad, q.mate]).some(function (id) { var k = id && person(id); return k && k.town === o.id; })) s -= 0.4; }
    if (c.k === 'topple') s += (46 - G.approves(q, t)) / 130; if (c.k === 'lead') s += ((q.bond[c.to] || 0) - 30) / 260 + (52 - G.approves(q, t)) / 260;
    if (!G.chance(G.clamp(0.5 + s * 1.5, 0.02, 0.9) * (0.25 + 0.75 * Math.min(1, G.share() * 3)))) return false;
    c.with.push(q.id); c.zeal = Math.min(100, c.zeal + 3); if (G.chance(0.5)) G.noteFeeling(q, 'cause', ICON[c.k], fill(G.pick(['Thinks {p} has a point: {goal}.', 'Has begun to say it, too: {goal}. It sounds better every time.', 'Told {p}: if it comes to it, count me in.']), { p: p.name, goal: goal(c) })); return true;
  }
  function mine(p) { var l = list(), i; for (i = 0; i < l.length; i++) if (active(l[i]) && l[i].town === p.town && (l[i].by === p.id || l[i].with.indexOf(p.id) >= 0)) return l[i]; return null; }
  /* js/45-talk.js asks what these two have to say to each other. */
  G.causeTalk = function (p, q) {
    var c, own; if (!G.S.causes || !G.S.causes.length || G.age(p) < 16 || G.age(q) < 14) return null; c = mine(p); if (!c || c.with.indexOf(q.id) >= 0 || q.id === c.by) return null; own = c.by === p.id;
    if (!G.chance(own ? 0.35 + c.zeal / 200 : 0.25)) return null;
    return { topic: 'cause', w: own ? 14 : 8, slots: { goal: goal(c) }, after: function () { if (!active(c)) return; if (!wins(c, q, p, own ? 0 : -0.04) && own) c.zeal = Math.max(0, c.zeal - 1.6 * Math.max(0.15, G.share())); } };
  };
  /* Somebody who stood in front of the others and spoke about it: js/49-ideals.js, G.atMeeting. */
  G.heardCause = function (p, m) { var c = G.byId(list(), m.cause), by = person(m.by); if (c && by && active(c)) wins(c, p, by, 0.05); };

  /* Word gets around, also on all the days between two that are lived: whoever stands behind it speaks to friends, and they to theirs. */
  function word(c, p, t) {
    var n = (0.42 + c.with.length * 0.15) * (0.5 + c.zeal / 100) * G.share(), folk = P.adults(t), from, q; if (c.with.length > folk.length * 0.7) return;
    for (; n > 0; n--) { if (!G.chance(Math.min(1, n))) continue; from = c.with.length && G.chance(0.5) ? person(G.pick(c.with)) || p : p; q = folk.filter(function (x) { return x !== from && x.id !== c.by && c.with.indexOf(x.id) < 0; }).sort(function (a, b) { return (b.bond[from.id] || 0) + G.rnd() * 60 - (a.bond[from.id] || 0) - G.rnd() * 60; })[0]; if (q && !wins(c, q, from, -0.02)) c.zeal = Math.max(0, c.zeal - 0.5); }
  }

  /* ================================================================ before the town */
  function enough(c) { return Math.max(3, Math.ceil(P.adults(G.town(c.town)).length * (c.k === 'lead' || c.k === 'topple' ? 0.36 : 0.26))); }
  G._.causeNeeds = enough;
  function end(c, how) { if (!active(c)) return; c.over = G.S.tick; c.how = how; G.emit('cause', { cause: c, what: how }); }
  function say(c, text, big) { G.log('cause', fill(text, { p: c.byName, x: c.toName, town: low(G.town(c.town).name), goal: goal(c), Goal: G.cap(goal(c)), n: G.cap(P.count(c.with.length)), m: P.count(c.with.length) }), { who: [c.by].concat(c.with.slice(0, 3)), big: big }); }
  /* It comes before whoever decides. True if something has come of it. */
  function put(c) {
    var S = G.S, t = G.town(c.town), p = person(c.by), r = t.rule, o, tie, v, law; c.asked = S.tick; c.tried++; if (KINDS[c.k]) return KINDS[c.k].put(c, t, p);
    if (c.k === 'war') {
      o = G.byId(S.towns, c.to); if (!o || S.noWar) { end(c, 'let go'); return false; } tie = G.tie(t, o); if (tie.war) { end(c, 'won'); return true; }
      if (G.sameSide && G.sameSide(t, o)) { say(c, '{n} people in {town} want to fight {x}. It was pointed out to them that they belong to the same country.'); c.zeal -= 30; return false; }
      v = G.callWar ? G.callWar(t, o, tie, c) : 'no';
      if (v === 'war') { end(c, 'won'); return true; }
      if (v === 'far') { say(c, '{p} asked who knew the way to {x}. Nobody did, and one cannot fight a place that one cannot find.'); c.zeal -= 18; return false; }
      c.zeal -= 24; return false;
    }
    if (c.k === 'peace' || c.k === 'friend' || c.k === 'join') {
      o = G.byId(S.towns, c.to); if (!o) { end(c, 'let go'); return false; } tie = G.tie(t, o); p.heart = { k: 'peace', until: S.tick + DAY * 14 };
      if (tie.war || tie.row) { if (G.sendEnvoy(t, o, { k: tie.war ? 'truce' : 'row' })) { say(c, '{n} people stood behind {p} when {p} said it again: {goal}. The next morning somebody was on the road to {x}.', true); if (tie.row) tie.row.heat = Math.max(20, tie.row.heat - 12); if (tie.war) tie.war.sent = S.tick; } if (c.tried > 2 || !tie.war) end(c, 'won'); return true; }
      P.warm(tie, 9); v = c.k === 'join' && G.askUnion ? G.askUnion(t, o, c) : null;
      if (v) { end(c, 'won'); return true; }
      law = ['trade', 'road', 'help'].filter(function (id) { return !tie.pacts.some(function (q) { return q.id === id; }); })[0];
      if (law && G.sendEnvoy(t, o, { k: 'pact', id: law })) say(c, '{p} did not stop until somebody went: {town} has sent people to {x}, with a cake and an offer.', true); else say(c, 'In {town} they drink to {x} now, because of {p}.'); end(c, 'won'); return true;
    }
    if (c.k === 'free') { v = G.askLeave ? G.askLeave(t, c) : false; if (v) end(c, 'won'); else c.zeal -= 20; return !!v; }
    if (!r) { say(c, '{p} wanted to bring it before whoever decides in {town}, and then noticed that nobody does.'); c.zeal -= 8; return false; }
    if (c.k === 'law' || c.k === 'unlaw') {
      law = c.k === 'law' ? { id: c.to } : r.laws.filter(function (l) { return l.id === c.to; })[0]; if (!law || (c.k === 'law' && G.law(c.to, t))) { end(c, 'won'); return true; }
      v = P.put(t, p, law, c.k === 'law' ? 1 : -1, G.LAW[c.to].want, null, c.with);
      if (!v.ok) { say(c, '{p} brought it before {town}: {goal}. ' + v.how + 'Not this time.'); c.zeal -= 20; return false; }
      if (c.k === 'law') P.enact(t, law, p); else P.strike(t, law); say(c, '{p} had dreamed of it once, and {m} others had come to dream of it, too. ' + v.how + (c.k === 'law' ? 'It is a law in {town} now: {x}.' : 'It is not a law in {town} anymore: {x}.'), true);
      G.emit('law', { town: t, law: G.LAW[c.to], by: p, gone: c.k === 'unlaw' }); end(c, 'won'); return true;
    }
    o = person(c.to);
    if (c.k === 'lead') {
      if (!o || o.town !== t.id) { end(c, 'let go'); return false; } if (r.head === o.id) { end(c, 'won'); return true; }
      if (r.kind === 'votes') { r.next = G.cal(); o.stands = S.tick; say(c, '{n} people in {town} want {x} to stand for election. There will be a vote.'); c.zeal -= 10; if (c.tried > 2) end(c, 'lost'); return true; }
      if (G.chance(0.25 + c.with.length / Math.max(1, P.adults(t).length) * 0.9 + (50 - r.trust) / 120)) { P.begin(t, 'leader', 'talk', { by: o }); end(c, 'won'); return true; }
      say(c, '{n} people in {town} said that it should be {x}. The others looked into their cups.'); c.zeal -= 22; return false;
    }
    if (c.k === 'topple') {
      if (r.head !== c.to && c.to !== null && r.seats.indexOf(c.to) < 0) { end(c, 'won'); return true; } r.trust = Math.max(4, r.trust - 14); if (r.low === undefined) r.low = Math.round(G.cal() - DAY * C.YEAR);
      if (r.kind === 'votes') { r.next = G.cal(); say(c, 'Nobody in {town} wants to wait for the next election. {p} has seen to that.'); end(c, 'won'); return true; }
      G.callMeeting(t, { kind: 'sit', how: 'sit', label: 'Sitting down, and not working', at: 66, to: 318 }); say(c, '{p} and {m} others will not lift a hand in {town} as long as {x} decides.'); c.zeal -= 14; return true;
    }
    return false;
  }

  /* ================================================================ once a day, at dawn */
  G.causesDaily = function () {
    var S = G.S, f = Math.max(0.05, G.share()); if (!S.causes || !S.causes.length) return;
    S.causes.filter(active).forEach(function (c) {
      var p = person(c.by), t = G.byId(S.towns, c.town), next, age = G.since(c.since); if (!t) { end(c, 'gone'); return; }
      c.with = c.with.filter(function (id) { var q = person(id); return q && q.town === c.town; });
      if (!p) {                                                               // whoever began it is gone. Sometimes somebody picks it up
        next = c.with.map(person).filter(function (q) { return q && !q.at; }).sort(function (a, b) { return b.trait.hardy - a.trait.hardy; })[0];
        if (next && c.with.length > 2 && G.chance(0.6)) { say(c, c.byName + ' is gone, but ' + next.name + ' has not forgotten what it was about: {goal}.'); c.by = next.id; c.byName = next.name; c.with = c.with.filter(function (id) { return id !== next.id; }); c.zeal = Math.max(45, c.zeal - 10); } else end(c, 'gone'); return;
      }
      if (p.at || p.guest || p.town !== c.town) return;
      c.zeal = G.clamp(c.zeal - (1.1 + p.trait.kind * (c.k === 'war' ? 1.6 : 0.2)) * f + (c.with.length > 3 ? 0.5 * f : 0), 0, 100);
      if (c.zeal < 10) { if (c.with.length > 1 || c.tried) say(c, G.pick(['{p} does not talk about {goal} anymore. Nobody asks.', 'It has gone quiet around {p}. {Goal}: that was last year.'])); else G.noteFeeling(p, 'cause', ICON[c.k], 'Has not thought about it for a while: ' + goal(c) + '.'); end(c, c.tried ? 'lost' : 'let go'); return; }
      word(c, p, t);
      if (c.with.length < enough(c) && c.with.length && !p.sick && G.chance(0.05 + c.zeal / 1400)) G.callMeeting(t, { kind: 'speech', how: 'sit', by: p.id, side: null, cause: c.id, label: 'Saying it out loud', at: C.DUSK - 90, to: C.DUSK + 30 });
      if (c.with.length >= enough(c) && age > 0.08 && (G.since(c.asked) > 0.55 || !c.tried) && G.rare(0.35)) put(c);
      else if (c.k === 'war' && c.tried && c.zeal > 62 && c.with.length >= 3 && !S.noWar && G.rare(0.05) && G.callWar && G.callWar(t, G.byId(S.towns, c.to), G.tie(t, G.town(c.to)), c, true) === 'war') end(c, 'won');         // without asking anybody
    });
  };
  G._causes = { put: put, end: end, say: say, spirit: spirit };              // for js/50-diplomacy.js
  /* For the card of whoever dreamed it. */
  G.causeWords = function (p) {
    var c = G.causeOf(p), n, m, l; if (!c) { l = list().filter(function (q) { return q.by === p.id && q.over !== undefined && G.S.tick - q.over < DAY * 40; }).pop(); return l ? { icon: ICON[l.k], text: G.cap(goal(l)) + ': ' + { won: 'it has come to that.', lost: 'the others did not want it.', 'let go': 'the thought has faded.', gone: 'nobody talks about it anymore.' }[l.how] } : null; }
    n = c.with.length; m = enough(c); return { icon: ICON[c.k], cause: c, text: 'Cannot stop thinking about it: ' + goal(c) + '. ' + (n >= m ? G.cap(P.count(n)) + ' others think so, too. It will come before the town.' : n ? G.cap(P.count(n)) + (n === 1 ? ' other thinks' : ' others think') + ' so, too. It would take about ' + P.count(m) + '.' : 'So far nobody else does.') + (c.tried ? ' ' + (c.tried === 1 ? 'The town has said no once.' : 'The town has said no ' + P.count(c.tried) + ' times.') : ''), n: n, of: m, zeal: c.zeal };
  };
})();
