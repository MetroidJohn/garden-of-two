/* Garden of Two — what is larger than a town. One day somebody on the road is asked where they are from, and answers with a name that stands on no gate. Towns become
   one country because one has grown out of the other, because they have agreed on it, or because one has taken the other. A country helps and trades, and its seat makes
   laws for all of it, and it is not loved equally everywhere. Whoever has had enough of it asks to leave, and then it depends on who is asked. Between countries there are
   promises to stand together, heads who meet halfway and eat something terrible, and now and then friends who come to a war that is not theirs.

   S.realms  [{id, name, seat: town id, towns: [ids], since, how: 'grown' | 'treaty' | 'won', color: index into G.REALM_INK, flag, by, byName, was: [ids of those who left], story: [{t, text}], ended, why}]
   S.blocs   [{id, name, towns: [ids], who: [the seat or lone town that speaks for each side], since, against: town id | null, why: {k: 'fear' | 'answer' | 'faith' | 'ideal' | 'war', id, words}, story, ended}]
   town.realm; town.belong: {since, how, mood: 0..100, low: since when it is bad, on the calendar, forced: [{id, name, n, tick}], asked, helped, alone, chair, asking, refused}, for every town but the seat
   town.apart: tick when it last left a country      town.rank, town.flag
   tie.war.with, and later wars[i].with: {id of a town at war: [{town, how: 'band' | 'food' | 'sorry' | 'home', why, since}]}: who stood by whom
   tie.stood, tie.broke: {by: town id, tick, war}: who came when it was needed, and who did not
   What the seat may do depends on who decides there (js/49-deciding.js): one who has the last word takes, a council asks. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, K = G.politics, fill = K.fill, count = K.count;
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function names(l) { return G.list(l.map(function (t) { return low(t.name); })); }
  function knows(t, id) { return G.knows ? !!G.knows(t, id) : !!G.S.known[id]; }
  function pop(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.guest; }).length; }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function seasonAt(t) { return inTown(t, function () { return G.date().season; }); }                     // it need not be winter everywhere at once
  function crewOf(t) { return t.crew.map(person).filter(Boolean); }
  function namesOf(l) { return l.length > 4 ? G.list(l.slice(0, 3).map(function (p) { return p.name; })) + ' and ' + count(l.length - 3) + ' more' : G.list(l.map(function (p) { return p.name; })); }
  function tieOf(a, b) { return a && b && a !== b ? (G.S.ties || {})[Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id)] || null : null; }
  function fade(tick, years) { return tick === undefined || tick === null ? 0 : Math.max(0, 1 - G.since(tick) / years); }
  function years(cal) { return (G.cal() - cal) / DAY / C.YEAR; }
  function away(a, b) { var P = G.P; return P.dist((a.cx || 0) * P.CW + a.camp.x, (a.cy || 0) * P.CH + a.camp.y, (b.cx || 0) * P.CW + b.camp.x, (b.cy || 0) * P.CH + b.camp.y); }
  /* One of several ways to say something, and not the same one as the last time. */
  function one(key, l) { var S = G.S, m = S.saidLast || (S.saidLast = {}), i = Math.floor(G.rnd() * l.length); if (l.length > 1 && m[key] === i) i = (i + 1) % l.length; m[key] = i; return l[i]; }
  function live(o) { return !!o && o.ended === undefined; }
  function realms() { return (G.S.realms || []).filter(live); }
  function blocs() { return (G.S.blocs || []).filter(live); }

  G.realmOf = function (t) { var r = t && t.realm ? G.byId(G.S.realms || [], t.realm) : null; return live(r) ? r : null; };
  G.blocsOf = function (t) { return blocs().filter(function (b) { return b.towns.indexOf(t.id) >= 0; }); };
  G.sameSide = function (a, b) { return G.oneCountry(a, b) || !!bound(a, b); };                          // one country, or one coalition
  G.oneCountry = function (a, b) { return !!(a && b && a !== b && a.realm && a.realm === b.realm && G.realmOf(a)); };
  function townsOf(r) { return r.towns.map(town).filter(Boolean); }
  function speaker(t) { var r = G.realmOf(t); return r ? town(r.seat) || t : t; }                       // who has to be asked: the seat, or the town itself
  function whole(t) { var r = G.realmOf(t); return r ? townsOf(r) : [t]; }                                // whoever stands or falls with it
  function called(t) { var r = G.realmOf(t); return r ? r.name : low(t.name); }
  function bound(a, b) { return blocs().filter(function (q) { return q.towns.indexOf(a.id) >= 0 && q.towns.indexOf(b.id) >= 0; })[0] || null; }
  /* Towns that would stand by this one: the same country, the same coalition, or somebody who has signed that they will help. Good friends first. */
  G.allies = function (t) {
    return G.S.towns.filter(function (o) { var q = tieOf(o, t); return o !== t && !(q && (q.war || q.closed)) && (G.oneCountry(o, t) || !!bound(o, t) || (!!q && K.has(q, 'help'))); })
      .sort(function (a, b) { return ((tieOf(b, t) || {}).warmth || 0) - ((tieOf(a, t) || {}).warmth || 0); });
  };
  /* How long until the next traders leave: js/48-voyage.js. */
  G.nearer = function (a, b) { return G.oneCountry(a, b) ? 0.6 : bound(a, b) ? 0.8 : 1; };
  /* Everything that happens to a country or a coalition is said once in the chronicle and kept in its own story. */
  function tell(kind, o, text, who, big) { text = G.cap(text.trim()); G.log(kind, text, { who: (who || []).filter(Boolean), big: !!big }); if (o) keep(o, text); }
  function keep(o, text) { o.story.push({ t: G.S.tick, text: text }); if (o.story.length > 12) o.story.splice(1, 1); }
  function idOf(p) { return p ? p.id : null; }
  function sideNames(l) { return G.list(l.map(called).filter(function (n, i, all) { return all.indexOf(n) === i; })); }

  /* ================================================================ camp, village, town, city
     By people, by what stands there for everybody, where one of every kind counts and a school weighs more than a shed, and a little by age. */
  var RANKS = ['camp', 'village', 'town', 'city'], NEED = [[0, 0, 0], [5, 2, 0], [12, 10, 5], [22, 17, 14]];
  var SHED = { pen: 1, kiln: 1, loom: 1, potters_wheel: 1, drying_rack: 1, granary: 1, smelter: 1, fish_trap: 1, water_channel: 1, watchtower: 1, sailboat: 1, oven: 1, forge: 1, well: 1, standing_stones: 1 };
  var PLAIN = { field: 1, campfire: 1, memorial: 1, painted_rock: 1, palisade: 1, cannon: 1, canoe: 1, car: 1, airplane: 1, balloon: 1, rocket: 1 };
  function things(t) { var seen = {}; return G.S.builds.filter(function (b) { var it = b.town === t.id && !b.doomed && !PLAIN[b.k] && !seen[b.k] && G.INV[b.k]; return it && it.kind === 'place' && (seen[b.k] = true); }).map(function (b) { return G.INV[b.k]; }); }
  function rankNow(t) {
    var n = pop(t), s = things(t).reduce(function (m, it) { return m + (it.w * it.h > 4 ? 1.5 : 1); }, 0), was = RANKS.indexOf(t.rank), i;
    for (i = 3; i > 0; i--) if ((n >= NEED[i][0] && s >= NEED[i][1] && G.since(t.founded) >= NEED[i][2]) || (i <= was && n >= NEED[i][0] * 0.6)) return RANKS[i];      // a bad winter does not make a village out of it again
    return 'camp';
  }
  G.placeRank = function (t) { return t.rank || rankNow(t); };
  var RISEN = {
    town: ['{t} has {x}, {y} and {n} people, and they do not know each other by their cough anymore. It is a town now.', 'Two people passed each other in {t} this morning without a word, because each took the other for a guest. Neither was. It is a town now.',
      'Somebody asked the way in {t} today, and lives there. It is a town now.', 'Nobody decided it. Somebody in {t} only said, I am going into town, and did not have to go anywhere. They have {x} there, and {y}, and it is a town now.'],
    city: ['{t} is a city now. It has {x}, {y} and {n} people, and among them a child who has never seen where the bread grows.', 'At night {t} can be seen from three hills away. Nobody says village anymore, and nobody says town. It is a city.',
      'In {t} somebody got lost today, at noon, on the way home. It is a city now.', '{p} wanted to count the chimneys of {t}, lost count, and began again from the other end. It is a city now.']
  };
  function ranks() {
    G.S.towns.forEach(function (t) {
      var was = t.rank, now = rankNow(t), i = RANKS.indexOf(now), l, p; t.rank = now;
      if (was === undefined && G.since(t.founded) > 1) { t.told = i; return; }                             // an older world: everybody there has long known it
      if (i <= (t.told || 1)) return; t.told = i;
      l = things(t).sort(function (a, b) { return (SHED[a.id] || 0) - (SHED[b.id] || 0) || b.w * b.h + b.era - a.w * a.h - a.era; }).slice(0, 4); l = G.shuffle(l); p = G.pick(K.adults(t)); if (l.length < 2 || !p) return;      // what they are proud of
      G.log('town', fill(one('rank' + i, RISEN[now]), { t: low(t.name), n: pop(t), x: G.an(l[0].id), y: G.an(l[1].id), p: p.name }), { who: [], big: i === 3 });
    });
  }

  /* ================================================================ flags
     inks: the field, a second one, sometimes a third. A country has its own, a town outside of one flies its own as soon as somebody there can weave. */
  var INK = [['n', 'm', 'l'], ['s', 'r', 'q'], ['i', 'h', 'g'], ['x', 'v', 'u'], ['A', 'z', 'y'], ['H', 'F', 'D'], ['C', 'q', 'p'], ['d', 'c', 'b'], ['o', 'n', 'm'], ['2', '4', '5'],
    ['v', 'u', 't'], ['j', 'i', 'h'], ['B', 'C', 'q'], ['E', 'e', 'd'], ['w', '2', '3'], ['O', 'o', 'n'], ['X', 'x', 'v'], ['S', 's', 'r'], ['h', 'g', 'f'], ['u', 't', 'b'], ['z', 'y', 'k'], ['m', 'l', 'k'], ['F', 'D', 'f'], ['q', 'p', 'a']];
  /* What the middle one of the three looks like, for choosing colors that can be told apart: this file has no eyes. */
  var LOOKS = [[42, 93, 168], [229, 84, 78], [76, 154, 75], [247, 181, 56], [125, 70, 154], [37, 153, 143], [181, 47, 72], [153, 100, 63], [63, 151, 212], [90, 95, 117], [226, 122, 38], [140, 198, 83], [244, 127, 166], [234, 196, 134], [181, 184, 194], [134, 208, 236], [253, 227, 122], [245, 142, 116], [39, 105, 74], [168, 74, 26], [71, 37, 96], [31, 47, 102], [20, 96, 106], [110, 26, 59]];
  var BESIDE = { m: 'wxs', r: 'wXl', h: 'wxy', v: 'plf', z: 'wxH', F: 'wXp', q: 'Evw', c: 'XjO', n: 'wpl', 4: 'wvC', u: 'wyl', i: 'wgl', C: 'wyp', e: 'bqg', 2: 'qmk', o: 'wlq', x: 'tmq', s: 'wpl', g: 'xwv', t: 'Exw', y: 'xBw', l: 'xos', D: 'XHs', p: 'xSw' };
  function apart(i, j) { var a = LOOKS[i], b = LOOKS[j]; return i === j ? 0 : Math.sqrt(Math.pow(a[0] - b[0], 2) * 0.9 + Math.pow(a[1] - b[1], 2) * 1.6 + Math.pow(a[2] - b[2], 2) * 0.6); }
  /* A color for a land around x, y on the planet: none that looks like the one of a neighbor. Far away the same one may turn up again, once there are more lands than colors. */
  G.inkFor = function (x, y, luck, skip) {
    var S = G.S, P = G.P, near = [], best = 0, top = -1e9, k, i, s, c; S.towns.forEach(function (t) { var r = G.realmOf(t), d; if (skip && skip(t, r)) return; c = r ? r.color : t.hue; if (!(c >= 0) || !LOOKS[c]) return; d = P ? P.dist(x, y, (t.cx || 0) * P.CW + t.camp.x, (t.cy || 0) * P.CH + t.camp.y) : 0; near.push([c, d]); });
    for (k = 0; k < INK.length; k++) { s = G.hash(luck, k, 17) * 16 - (k > 9 ? 6 : 0) - (k > 17 ? 10 : 0); for (i = 0; i < near.length; i++) { c = apart(k, near[i][0]); s -= (near[i][1] < 900 ? Math.max(0, 125 - c) * (near[i][1] < 500 ? 1.6 : 1) : 0) + (c < 1 ? 50 : 0) * Math.exp(-near[i][1] / 5000); } if (s > top) { top = s; best = k; } } return best;
  };
  G.REALM_INK = INK;                                                          // [light, middle, dark] for every color a country can have
  G.flagOf = function (t) { var r = G.realmOf(t); return (r ? r.flag : t && t.flag) || null; };
  function signs(t) {
    var m = mind(t), out = G.spiritRanked(t, 6).slice(0, 3).map(function (q) { return 'sd_' + q.k + (q.dir > 0 ? 1 : 2); }); if (m.faith) out.splice(1, 0, m.faith.symbol); if (m.kind) out.push('rule_' + m.kind); return out.length ? out : ['sd_earth1'];
  }
  function flagFor(t, r, sign) {
    var S = G.S, all = S.towns.filter(function (o) { return o !== t && o.flag; }).map(function (o) { return o.flag; }).concat(realms().filter(function (q) { return q !== r && q.flag; }).map(function (q) { return q.flag; })), l = signs(t), i, k, base, second, third, s;
    function luck(n) { return G.hash(t.id, n, r ? r.id : 7); }
    function taken(f) { return all.some(f); }
    k = r ? r.color : Math.floor(luck(1) * INK.length); if (!r && !(t.hue >= 0)) for (i = 0; i < INK.length && taken(function (f) { return f.inks[0] === INK[k][1]; }); i++) k = (k + 3) % INK.length;
    if (!r && t.hue >= 0) k = t.hue;                                           // the color its land has on the map: js/49-lands.js
    base = INK[k][1]; s = BESIDE[base]; second = s[Math.floor(luck(2) * s.length)]; third = luck(3) < 0.4 ? 'vrwiC'.replace(base, '').replace(second, '')[Math.floor(luck(4) * 3)] : null;
    if (!sign) { i = Math.floor(luck(5) * 1.6); sign = l.slice(i).concat(l).filter(function (q) { return !taken(function (f) { return f.sign === q; }); })[0] || l[0]; }
    k = Math.floor(luck(6) * 8); for (i = 0; i < 8 && taken(function (f) { return f.cut === k; }); i++) k = (k + 1) % 8;
    return { inks: third ? [base, second, third] : [base, second], cut: k, sign: sign };
  }
  function flags() { G.S.towns.forEach(function (t) { if (!t.flag && knows(t, 'cloth') && pop(t) > 3) t.flag = flagFor(t, null, null); }); }

  /* ================================================================ what it is called
     After its towns, the land, whoever began it, what they believe, how they decide, what they hold to be right, or the day itself. */
  var STEM = { 'The Garden': 'Garden', Gullhaven: 'Gull', Saltmeadow: 'Salt', Longshore: 'Shore', 'Driftwood Bay': 'Driftwood', Seaholly: 'Holly', Foamlight: 'Foam', Hazelbank: 'Hazel', Owlwood: 'Owl', Mossgate: 'Moss', Oakhollow: 'Oak', Fernhill: 'Fern', Reedwater: 'Reed',
    Otterbend: 'Otter', Willowford: 'Willow', Heronsmere: 'Heron', Stillwater: 'Water', Greenhollow: 'Hollow', Figgrove: 'Fig', Sunfall: 'Sun', Amberfield: 'Amber', 'Lizard Rock': 'Lizard', Highgrass: 'Grass', Larkfield: 'Lark', Windhollow: 'Wind', Farlight: 'Light', Goldmead: 'Gold',
    Newhearth: 'Hearth', Stonyford: 'Stone', Clayhill: 'Clay', Graywall: 'Wall', Ramsden: 'Ram', Flintmoor: 'Flint' };
  var NUMBER = ['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'], BESIDES = { sea: 'the Country by ', mountains: 'the Country under ', forest: 'the Edge of ', jungle: 'the Edge of ', plain: 'the Country beside ', steppe: 'the Country beside ', desert: 'the Country before ' };
  var UNDER = { tree: 'the Land under the Tree', star: 'the Land under the Star', moon: 'the Land under the Moon', sun: 'the Land of the Morning', river: 'the Land along the River', flame: 'the Land around the Fire', hand: 'the Land of the Open Hands', dream: 'the Land of the Same Dream', grain: 'the Land of the Ripe Grain', bird: 'the Land of the Returning Birds' };
  var BYRULE = { elders: 'the Country of Old Voices', circle: 'the Wide Circle', keepers: 'the Listening Country', crafts: 'the Country of Many Hands', council: 'the Square Table', votes: 'the Country of Pebbles' };
  var BYIDEAL = { own: ['the Country of Good Fences', 'the Country of the Long Table'], open: ['the Open Country', 'the Country of Warm Kitchens'], new: ['the Country of Tomorrow', 'the Old Country'], peace: ['the Quiet Country', 'the Country of Strong Doors'], free: ['the Loose Lands', 'the Country of Straight Roads'],
    earth: ['the Country of Tall Grass', 'the Country of Chimneys'], sky: ['the High Country', 'the Level Ground'] };
  function stem(t) { return STEM[t.name] || t.name.replace(/^The /, ''); }
  function callIt(seat, others, how) {
    var S = G.S, m = mind(seat), h = K.headOf(seat), i = G.spiritRanked(seat, 14)[0], l, out = [], n = others.length + 1, by, r, total = 0;
    function add(w, name, sign) { if (!S.realms.some(function (q) { return q.name === name; }) && !S.towns.some(function (t) { return low(t.name) === name; })) { out.push([w, name, sign || null]); total += w; } }
    add(2.4, 'the Land of ' + stem(seat) + ' and ' + stem(others[0])); add(1, 'the ' + stem(seat) + ' Lands');
    add(how === 'treaty' ? 1.8 : 1, 'the ' + (NUMBER[n] || 'Many') + ' ' + G.pick(['Chimneys', 'Wells', 'Gates', 'Hearths', 'Kettles', 'Roofs']));
    l = (S.lands || []).filter(function (q) { return BESIDES[q.kind] && G.P.dist(q.x, q.y, (seat.cx || 0) * G.P.CW + seat.camp.x, (seat.cy || 0) * G.P.CH + seat.camp.y) < 1300; }); if (l.length) { l = G.pick(l); add(2, BESIDES[l.kind] + low(l.name)); }
    by = (seat.founders || []).map(G.person).filter(Boolean).slice(0, seat === S.towns[0] ? 2 : 1).map(function (p) { return p.name; }); if (by.length) add(how === 'grown' ? 1.8 : 0.5, 'the Children of ' + G.list(by));
    if (h && K.ALONE[m.kind] && m.kind !== 'keepers') add(2.6, h.name + '\u2019s Country', 'rule_' + m.kind);
    if (m.faith && others.some(function (t) { return mind(t).faith === m.faith; })) { add(2.4, 'the Country of ' + low(m.faith.name), m.faith.symbol); l = UNDER[String(m.faith.symbol).replace('sy_', '')]; if (l) add(1.8, l, m.faith.symbol); }
    if (BYRULE[m.kind]) add(1.1, BYRULE[m.kind], 'rule_' + m.kind); if (i) add(1.3, BYIDEAL[i.k][i.dir > 0 ? 0 : 1], 'sd_' + i.k + (i.dir > 0 ? 1 : 2));
    if (how === 'treaty') add(1.8, G.pick(['the Handshake', 'the Same Bread', 'the Joined Roads', 'the Second Table'])); if (how === 'won') { add(2.4, 'Greater ' + seat.name.replace(/^The /, '')); add(1.6, stem(seat) === 'Garden' ? 'the Garden and Beyond' : seat.name + ' and Beyond'); }
    r = G.rnd() * total; for (i = 0; i < out.length - 1 && (r -= out[i][0]) > 0; ) i++;
    return { name: out[i][1], sign: out[i][2] };
  }

  /* ================================================================ how two towns go together
     What people there hold to be right, what they believe, how things are decided and which laws they have, -1..1. */
  var minds = null; G.on('patched', function () { minds = null; });                                                         // what a town thinks, kept at hand for the length of one morning
  function mind(t) { var m = minds && minds[t.id]; if (!m) { m = { v: G.spirit(t), faith: K.follows(t), kind: t.rule ? t.rule.kind : null }; if (minds) minds[t.id] = m; } return m; }
  function kindred(a, b) {
    var x = mind(a), y = mind(b), s = 0, p = 0, q = 0, k, n;
    for (k in x.v) { s += x.v[k] * y.v[k]; p += x.v[k] * x.v[k]; q += y.v[k] * y.v[k]; } p = Math.sqrt(p); q = Math.sqrt(q);
    n = p && q ? s / (p * q) * Math.min(1, Math.sqrt(p * q) / 34) * 0.7 : 0;
    if (x.faith && y.faith) n += x.faith === y.faith ? 0.26 : G.law('belief', a) || G.law('belief', b) ? 0 : -0.12;
    if (x.kind && y.kind) n += x.kind === y.kind ? 0.1 : !K.ALONE[x.kind] !== !K.ALONE[y.kind] ? -0.1 : 0;
    return G.clamp(n + K.sameLaws(a, b) * 1.4, -1, 1);
  }
  /* Those who are alike drift together, and the others apart. A country is a habit as well. */
  function drift() {
    var S = G.S, slow = Math.max(0.15, G.share()), k, q, a, b, n;
    for (k in S.ties) { q = S.ties[k]; a = town(q.a); b = town(q.b); if (!a || !b || a === b || q.war || q.closed) continue; n = (kindred(a, b) * 0.15 + (G.oneCountry(a, b) ? 0.1 : bound(a, b) ? 0.06 : 0)) * slow; if (G.chance(Math.abs(n) / 0.4)) K.warm(q, n > 0 ? 0.4 : -0.4); }
  }

  /* ================================================================ a question is put to whoever decides in a town
     says(p): above 0 is a yes. {ok, yes, no, kind, head} */
  function ask(t, says) {
    var r = t.rule, k = r ? r.kind : 'none', h = K.headOf(t), who, yes = 0, no = 0;
    who = k === 'votes' || k === 'circle' ? K.adults(t) : (K.ALONE[k] && k !== 'keepers') || !r ? [h] : r.seats.map(person).filter(function (p) { return p && p.town === t.id && !p.guest; }); if (!who.length) who = [h];
    who.forEach(function (p) { if (p) { if (says(p) > 0) yes++; else no++; } });
    return { ok: yes + no > 0 && (k === 'elders' ? no <= (yes + no) / 3 : k === 'circle' ? no <= (yes + no) * 0.3 : yes > no), yes: yes, no: no, kind: k, head: h };
  }
  var SAID = {
    none: [['In {t} they asked each other, and it did not take long.', 'There are few enough people in {t} to ask all of them over one supper. They said yes.'], ['In {t} they asked each other, and nobody really wanted to.', 'In {t} they talked about it over one supper, and by the time the bowls were empty it was a no.']],
    elders: [['The elders of {t} nodded, one after the other.', 'The elders of {t} slept on it twice, and then said yes.'], ['The elders of {t} said that this could wait until they were dead.', 'In {t} the elders shook their heads, slowly, so that nobody would feel hurried.']],
    circle: [['In {t} they sat in the circle until nobody had anything left to say against it.', 'It went around the circle in {t} three times and came back as a yes.'], ['In the circle of {t} {y} of them could not live with it, and that was enough.', 'It went around the circle in {t} and got stuck.']],
    leader: [['{name} thought about it for a day, and then for another one, and said yes for {t}.', 'In {t} they looked at {name}, and {name} nodded.'], ['{name} of {t} said no, and then said it again, more kindly.', '{name} listened to the end and said that {t} would rather not.']],
    keepers: [['In {t} they waited for a sign, and two birds sat down on the same roof.', 'Those who keep the faith in {t} asked the sky. It cleared up, and that was the answer.'], ['In {t} they waited for a sign. A dog barked, and they took that for a no.', 'Those who keep the faith in {t} asked the sky, and it said nothing at all, for a week.']],
    council: [['The council of {t} counted hands: {x} for it, {y} against.', 'In {t} {x} hands went up in the council, and {y} stayed on the table.'], ['The council of {t} counted hands: {x} for it, {y} against.', 'The council of {t} thanked everybody for the question. There were {x} for it and {y} against, and that was not enough.']],
    crafts: [['The trades of {t} counted hands: {x} for it, {y} against. Then they went back to work.'], ['The trades of {t} counted hands: {x} for it, {y} against. It does not look well made, they said.']],
    votes: [['In {t} everybody put a pebble in a jar: {x} for it, {y} against.', 'They voted in {t}: {x} pebbles for it, {y} against.'], ['In {t} everybody put a pebble in a jar: {x} for it, {y} against.', 'They voted in {t}. {y} pebbles said no, {x} said yes, and one jar had a button in it.']]
  };
  SAID.house = SAID.leader; SAID.strong = [['{name} said yes for {t}. Nobody had been asked, so nobody had to agree.', '{name} said that {t} would do it, and that was that.'], ['{name} said no for {t}, and did not sit down to say it.', '{name} laughed. That was the answer of {t}.']];
  function said(t, v) { var k = SAID[v.kind] ? v.kind : 'none', n = v.head ? v.head.name : 'Somebody'; if (v.yes + v.no < 2 && k !== 'strong' && k !== 'none') k = 'leader'; return fill(one('said' + k + (v.ok ? 1 : 0), SAID[k][v.ok ? 0 : 1]), { t: low(t.name), name: n, x: v.yes || 'none', y: v.no || 'none' }); }

  /* What it means to become one country, as ideals. Whoever likes a long table and a clear word is for it sooner than somebody who likes a door of their own. */
  var TOGETHER = { open: 0.5, own: -0.5, free: -0.6, peace: 0.4, new: 0.1 };
  function draws(p, t, o, more) {
    if (G.stuffPull) more = (more || 0) + G.stuffPull(t, o);                     // the one has what the other needs
    var q = G.tie(t, o);
    return G.standsBehind(p, { it: TOGETHER, want: 'store', by: K.headOf(o) }) - 0.49 + (q.warmth - 62) / 150 + kindred(t, o) * 0.24 + (more || 0) + G.range(-0.12, 0.12);
  }

  /* ================================================================ countries: how they begin, who belongs to them, how they end */
  function enter(r, t, how, mood) {
    var old = G.realmOf(t); if (old === r) return; if (old) out(old, t);
    r.towns.push(t.id); t.realm = r.id; t.belong = t.id === r.seat ? null : { since: G.S.tick, how: how, mood: mood, forced: [] }; t.apart = undefined; if (t.under && r.towns.indexOf(t.under.to) >= 0) t.under = null;
    G.emit('realm', { realm: r, what: 'joined', town: t });
  }
  /* A town does not belong to it anymore. What is left may need another seat, or be nothing at all. */
  function out(r, t) {
    r.towns = r.towns.filter(function (id) { return id !== t.id; }); r.was = r.was || []; if (r.was.indexOf(t.id) < 0) r.was.push(t.id); t.realm = null; t.belong = null; t.apart = G.S.tick;
    G.emit('realm', { realm: r, what: 'left', town: t });
    if (r.towns.length < 2) { end(r, 'one'); return; }
    if (r.seat === t.id) { sit(r, best(r)); tell('realm', r, fill(one('seatgone', SEATGONE), { r: r.name, a: low(t.name), b: low(town(r.seat).name) }), []); }
  }
  function best(r) { return townsOf(r).sort(function (a, b) { return pop(b) - pop(a); })[0]; }
  function sit(r, t) { var old = town(r.seat); r.seat = t.id; r.sat = G.S.tick; t.belong = null; if (old && old !== t && old.realm === r.id) old.belong = { since: G.S.tick, how: 'seat', mood: 47, forced: [] }; }
  function found(seat, others, how) {
    var S = G.S, h = K.headOf(seat), used = realms().map(function (q) { return q.color; }), c = callIt(seat, others, how), i = Math.floor(G.hash(seat.id, 3, S.seed) * INK.length), r;
    i = S.towns.length > 6 && G.P ? G.inkFor((seat.cx || 0) * G.P.CW + seat.camp.x, (seat.cy || 0) * G.P.CH + seat.camp.y, seat.id + S.seed % 997, function (t) { return t === seat || others.indexOf(t) >= 0; }) : i % 10; while (S.towns.length <= 6 && used.indexOf(i) >= 0 && used.length < 10) i = (i + 1) % 10;
    r = { id: G.id(), name: c.name, seat: seat.id, towns: [], since: S.tick, how: how, color: i, flag: null, by: idOf(h), byName: h ? h.name : '', was: [], story: [] }; r.flag = flagFor(seat, r, c.sign); S.realms.push(r);
    [seat].concat(others).forEach(function (t) { var old = G.realmOf(t); if (old) out(old, t); r.towns.push(t.id); t.realm = r.id; t.belong = t === seat ? null : { since: S.tick, how: how, mood: how === 'won' ? 33 : how === 'treaty' ? 66 : 61, forced: [] }; t.apart = undefined; if (t.under && t.under.to === seat.id) t.under = null; });
    if (S.realms.length > 24) { i = S.realms.filter(function (q) { return !live(q); })[0]; if (i) S.realms.splice(S.realms.indexOf(i), 1); }
    S.realmNext = G.inYears(G.range(2, 5)); return r;
  }
  var ENDED = {
    one: ['{r} does not exist anymore. {a} has kept the flag, and uses it for special occasions.', 'Nobody ended {r}. One day {a} noticed that it was the only one still saying it.', '{a} is all that is left of {r}, and a country with one door is a house. They have stopped calling it a country.'],
    apart: ['One evening nobody could say what {r} was for. {list} looked at each other, shook hands, and went home, each to its own.', '{r} has come apart. There was no fight about it. It was like a coat that everybody had pulled at for years.', '{list} have divided up the pots, the maps and the debts of {r}. It took one afternoon. The songs they all keep.'],
    head: ['{n} had held {r} together with both hands. Now {n} does not decide anything anymore, and it turned out that there was nothing else holding it. {list} each go their own way.', 'When {n} was gone from the chair, {list} waited a while for somebody to say that they still belong together. Nobody did. {r} is over.', '{r} was mostly {n}. {list} have noticed, and gone home.']
  }, SEATGONE = ['{r} has lost its seat. Things are decided in {b} now, at a smaller table.', 'Whoever is still in {r} meets in {b} from now on. Somebody had to take the list of names out of {a} at night.', '{r} goes on without {a}. {b} has the longest table of those who are left, so that is where they sit.'];
  function end(r, why, name) {
    var l = townsOf(r), v = { r: r.name, a: l[0] ? low(l[0].name) : 'nobody', list: names(l), n: name || '' };
    l.forEach(function (t) { t.realm = null; t.belong = null; t.apart = G.S.tick; if (r.was.indexOf(t.id) < 0) r.was.push(t.id); }); r.towns = []; r.ended = G.S.tick; r.why = why;
    if (ENDED[why]) tell('realm', r, fill(one('ended' + why, ENDED[why]), v), [], true);
    Object.keys(G.S.ties).forEach(function (k) { var q = G.S.ties[k]; if (!q.row || !q.row.n || q.row.n.realm !== r.id) return; if (q.war) K.war.peace(q, 'free', null); else { q.row = null; q.closed = false; } });       // there is nothing left that anybody could want to leave
    G.emit('realm', { realm: r, what: 'ended', town: l[0] || null });
  }

  /* ---- grown: a town and the towns that have come out of it ---- */
  var GROWN = ['Somebody from {b} was asked on the road where home was. {b}, came the answer, and after a while: and {a}, really. It needed a word of its own. {list} are {r} now.',
    'Half of {b} still has a bed in {a}. {n} said that this is not two towns, it is one with a very long street. They call the street {r}.',
    '{n} drew a line around {list} with a stick, in the dust, and asked what to write inside. They talked about it until it was dark. It says {r}.',
    'For years {b} had been a little smoke on the horizon of {a}, and everybody waved at it. Nobody ever decided that they belong together. Somebody only wrote it down: {r}.'];
  var STAYS = ['{t} belongs to {r}, like the town its people came from. Nobody there had thought of anything else.', 'On the second evening somebody in {t} asked whether this was still {r}. They looked around. It was.', '{t} had the colors of {r} before it had a roof to hang them from.', 'The first thing they unpacked in {t} was a pot, and the second was the flag of {r}.'],
    TOLD = ['{n} let {t} know that it belongs to {r}. They had just found a dry place for the firewood there, and said they would think about it. Nobody had asked them to think.', 'A list came from {s} to {t}, with everything on it that belongs to {r}. {t} was on it, between a bridge and a mill.', '{t} was not asked whether it belongs to {r}. {n} of {s} said that one does not ask an arm, either.'],
    ALONE = ['{t} is not part of {r}. Nobody walks for that many days, they said there, only to be told from {s} where the well goes.', 'In {t} they talked about whether they still belong to {r}. The answer was that they still have cousins there, and that this is something else.', '{t} wrote home to {s} that all of them had arrived, that the water was good, and that from now on they would decide things themselves.'];
  function free(t) { return !t.realm && !t.under && (t.apart === undefined || G.since(t.apart) > 4) && pop(t) >= 5; }
  /* Whoever left in anger does not come back under the same roof, until somebody has said that they are sorry. */
  function bitter(a, b) { var l = a.left && a.left.from === b.id ? a.left : b.left && b.left.from === a.id ? b.left : null, q = tieOf(a, b); return !!l && !(q && q.sorry); }
  G.on('peace', function (e) { if (e && e.was === 'left' && e.tie) e.tie.sorry = G.S.tick; });
  function growth() {
    var S = G.S, l;
    /* A town that is only some days old: does it still belong where its people came from? */
    S.towns.forEach(function (t) {
      var home = town(t.from), r = home && G.realmOf(home), seat, h, folk, s, k, v; if (t.asked || !home || S.tick - t.founded < DAY * 0.6 || t.realm) return; t.asked = true;
      if (!r || G.since(t.founded) > 2 || bitter(t, home)) return;
      seat = town(r.seat); h = K.headOf(seat); k = seat.rule && seat.rule.kind; folk = K.adults(t); s = folk.length ? folk.reduce(function (m, p) { return m + G.like(G.idealsOf(p), TOGETHER); }, 0) / folk.length : 0;
      s = 0.4 + s * 1.3 + (k === 'strong' ? 0.3 : K.ALONE[k] ? 0.1 : 0) + (home.belong ? (home.belong.mood - 52) / 110 : 0.06) - Math.min(0.2, away(t, seat) / 6500) - (r.towns.length - 1) * 0.14 * (1.5 - zeal() * 0.6); v = { t: low(t.name), r: r.name, s: low(seat.name), n: h ? h.name : 'Somebody' };
      if (G.chance(G.clamp(s, 0.08, 0.88))) { enter(r, t, 'grown', 62); tell('realm', r, fill(one('stays', STAYS), v), []); }
      else if (k === 'strong' && G.chance(0.7)) { enter(r, t, 'grown', 34); tell('realm', r, fill(one('told', TOLD), v), [idOf(h)]); }
      else { t.apart = S.tick; tell('realm', null, fill(one('alone', ALONE), v), []); }
    });
    if (!ripe()) return;
    l = S.towns.filter(function (m) { return free(m) && m.rule && pop(m) >= 8; }); if (!l.length) return;
    l.some(function (m) {
      var kids = S.towns.filter(function (t) { var q = tieOf(t, m); return t.from === m.id && free(t) && !bitter(t, m) && G.since(t.founded) > 1.5 && q && !q.closed && !q.war && !q.no && q.warmth > 55; }), yes, r, h, v; if (!kids.length || !G.rare((0.034 + kids.length * 0.014) * zeal())) return false;
      kids = kids.sort(function (x, y) { return away(x, m) - away(y, m); }).slice(0, G.chance(0.4) ? 2 : 1);      // a country begins small
      h = K.headOf(m); yes = kids.filter(function (t) { return ask(t, function (p) { return draws(p, t, m, 0.05); }).ok; });
      kids.forEach(function (t) { if (yes.indexOf(t) < 0) tieOf(t, m).no = G.inYears(7); }); if (!yes.length) { refused(m, kids[0], null); S.realmNext = G.inYears(1.5); return true; }
      r = found(m, yes, 'grown'); v = { a: low(m.name), b: low(yes[0].name), list: names([m].concat(yes)), r: r.name, n: h ? h.name : 'Somebody' };
      tell('realm', r, fill(one('grown', GROWN), v), [idOf(h)], true); feelings(r); G.emit('realm', { realm: r, what: 'born', town: m }); return true;
    });
  }
  /* With two towns there is only here and there. It takes a third one for anybody to say we, and some years. */
  function ripe() { var S = G.S; return S.towns.length > 2 && G.cal() >= (S.realmNext || 0) && G.since(S.towns.slice().sort(function (a, b) { return a.founded - b.founded; })[2].founded) > 2; }
  /* Some worlds are quicker to draw a line around things than others, 0.45..1.7. */
  function zeal() { return 0.45 + 1.25 * G.hash(G.S.seed, 7, 99); }

  /* ---- agreed on ---- */
  var TREATY = ['{x} of {a} and {y} of {b} had walked over to each other so often that it was simpler to become one country. It is called {r}.', 'For years nobody had counted twice between {a} and {b}, and nobody had asked anything at the gate. Now there is a name for it: {r}.',
    '{x} and {y} signed for {a} and {b} on an upturned basket, because no table was large enough for everybody who wanted to watch. That is how {r} begins.', '{a} and {b} have become one country, {r}. Both sides had practiced a speech. {x} forgot the middle of it, and {y} helped.'];
  var JOINS = ['{t} has joined {r}. {y} signed it, read it once more, and asked for the pen back to add a comma.', '{t} is part of {r} now. There was a feast, and afterward everything looked the same, only with more cousins.',
    '{y} walked from {t} to {s} and said: we would like to. {x} said: we had hoped so. That was the whole meeting. {t} belongs to {r} now.', 'There are {n} towns in {r} now. {t} is the newest one, and has the chair by the door.'];
  var MERGE = ['{r} and {q} are one country now. For a week they argued about the name, and then they drew straws. It is {r}.', 'The heads of {r} and {q} found out over supper that they had been writing the same laws for years. There is only {r} now. {q} gets to keep its songs.', '{q} has put its map next to the one of {r}, and rubbed out the line in between. All of it is {r} now.'];
  var REFUSE = ['{a} asked {b} whether they should be one country. {b} asked for a day to think about it, and then for another one, and then it was a no.', '{b} does not want to be one country with {a}. It said so politely, and sent a cake, so that nobody would take it the wrong way.', '\u201cWe like you,\u201d they said in {b} to the people of {a}. \u201cWe like you from here.\u201d There will be no country of {a} and {b} for now.', '{a} would like to share a flag with {b}. {b} would like to share a fence.'];
  function refused(a, b, v) { var h = K.headOf(b); tell('realm', null, fill(one('refuse', REFUSE), { a: called(a), b: low(b.name) }) + (v ? ' ' + said(b, v) : ''), [idOf(h)]); }
  /* Two sides that have gone well together for a long time, or that would rather not stand alone. Somebody sets out to ask. */
  function treaties() {
    var S = G.S, list = [], i, j, a, b, q, ra, rb, w, old, v, trip, all, lone; if (!ripe() || S.trips.some(function (t) { return t.word && t.word.k === 'join'; })) return;
    all = sides().map(function (t) { return [dread(t), t]; }); lone = realms().length === 1 ? 0.48 : realms().length ? 0.36 : 0.08;          // once there is one, those who are on their own begin to look at each other
    for (i = 0; i < S.towns.length; i++) for (j = i + 1; j < S.towns.length; j++) {
      a = S.towns[i]; b = S.towns[j]; ra = G.realmOf(a); rb = G.realmOf(b); q = tieOf(a, b); if (!q || q.war || q.closed || q.row || (ra && ra === rb) || a.under || b.under || G.cal() < (q.no || 0) || bitter(a, b)) continue;
      if ((ra && ra.seat !== a.id) || (rb && rb.seat !== b.id) || (!ra && !free(a)) || (!rb && !free(b)) || !a.rule || !b.rule || (ra && rb && ra.towns.length + rb.towns.length > 5)) continue;
      old = q.pacts.length ? G.since(q.pacts[0].tick) : 0; if (q.warmth < 53 || (!q.met && !old && a.from !== b.from)) continue;                    // one has to have met
      if ((ra || rb) && (ra ? b : a).apart !== undefined && (ra || rb).was.indexOf((ra ? b : a).id) >= 0 && G.since((ra ? b : a).apart) < 12) continue;      // nobody comes back that soon
      w = G.clamp((q.warmth - 60) / 40, -0.3, 0.5) + kindred(a, b) + Math.min(0.35, q.pacts.length * 0.1 + old / 90) + (a.from === b.id || b.from === a.id || (a.from && a.from === b.from) ? 0.14 : 0) + (all.some(function (x) { return x[1] !== a && x[1] !== b && x[0] > 28; }) ? 0.18 : 0)
        + (ra || rb ? 0 : lone) - (ra && rb ? 0.8 : 0) - (ra || rb ? ((ra || rb).towns.length - 1.3) * 0.4 * (1.5 - zeal() * 0.6) : 0) - away(a, b) / 4200; if (w > 0.12) list.push([w, a, b, q]);
    }
    if (!list.length) return; list.sort(function (x, y) { return y[0] - x[0]; }); list = list[G.chance(0.7) ? 0 : Math.floor(G.rnd() * list.length)]; if (!G.rare(Math.min(0.15, 0.11 * list[0]) * zeal())) return;
    a = list[1]; b = list[2]; if (G.realmOf(a) && !G.realmOf(b) || (!G.realmOf(a) === !G.realmOf(b) && pop(a) > pop(b) && G.chance(0.7))) { w = a; a = b; b = w; }      // the smaller one asks
    v = ask(a, function (p) { return draws(p, a, b, 0); }); if (!v.ok) { list[3].no = G.inYears(5); S.realmNext = G.inYears(1); return; }
    trip = G.sendEnvoy(a, b, { k: 'join', x: v.yes, y: v.no }); S.realmNext = G.inYears(trip ? 1.2 : 0.4); if (trip) trip.title = namesOf(crewOf(trip)) + ' with a question';
  }
  function union(a, b, who) {
    var ra = G.realmOf(a), rb = G.realmOf(b), q = G.tie(a, b), v, x = K.headOf(a), y = K.headOf(b), r, l, m; if (q.war || q.closed || (ra && ra === rb) || a.under || b.under) return;
    if (rb && rb.seat !== b.id) b = town(rb.seat);
    v = ask(b, function (p) { return draws(p, b, a, 0.03 + (mind(b).kind === 'strong' ? 0.3 : 0) - (rb && ra ? 0.05 : 0)); }); if (!v.ok) { q.no = G.inYears(5); G.S.realmNext = G.inYears(1); refused(a, b, v); K.warm(q, -3); return; }
    if (ra && rb) {
      if (ra.towns.length > rb.towns.length) { r = ra; ra = rb; rb = r; } l = townsOf(ra); ra.into = rb.id; m = ra.name; end(ra, 'merged'); l.forEach(function (t) { t.apart = undefined; enter(rb, t, 'treaty', 58); });
      tell('realm', rb, fill(one('merge', MERGE), { r: rb.name, q: m }) + ' ' + said(b, v), [idOf(x), idOf(y)], true);
    } else if (ra || rb) {
      r = ra || rb; m = ra ? b : a; if (G.houseJoins && !G.houseJoins(r, m)) { q.no = G.inYears(5); G.S.realmNext = G.inYears(1); K.warm(q, -2); return; } enter(r, m, 'treaty', 66);
      tell('realm', r, fill(one('joins', JOINS), { t: low(m.name), r: r.name, s: low(town(r.seat).name), n: count(r.towns.length), y: (ra ? y : x) ? (ra ? y : x).name : 'Somebody', x: (ra ? x : y) ? (ra ? x : y).name : 'Somebody' }) + ' ' + said(b, v), [idOf(x), idOf(y), idOf(who)], true);
    } else {
      l = pop(a) > pop(b) * 1.1 || (pop(a) >= pop(b) && a.founded < b.founded) ? [a, b] : [b, a]; r = found(l[0], [l[1]], 'treaty');
      tell('realm', r, fill(one('treaty', TREATY), { a: low(a.name), b: low(b.name), x: x ? x.name : 'Somebody', y: y ? y.name : 'somebody', r: r.name }) + ' ' + said(b, v), [idOf(x), idOf(y)], true); G.emit('realm', { realm: r, what: 'born', town: l[0] });
    }
    G.S.realmNext = G.inYears(G.range(2, 5)); K.warm(q, 9); feelings(r || rb);
  }
  /* What it feels like to belong to something new. */
  var NEWLY = ['Is from {r} now. Was only from {t} yesterday. It feels about the same.', 'Said the new name out loud a few times, to get used to it: {r}.', 'Looked at the new flag for a long time. The colors are nice, and that is a beginning.', 'Wonders whether the people in {s} know that {t} exists. They must. It is written down now.'];
  function feelings(r) { if (!r) return; townsOf(r).forEach(function (t) { var p = t.id !== r.seat && G.chance(0.7) ? G.pick(K.adults(t)) : null; if (p) G.noteFeeling(p, 'realm', r.flag.sign, fill(one('newly', NEWLY), { r: r.name, t: low(t.name), s: low(town(r.seat).name) })); }); }

  /* ---- taken: a beaten town that another one has decided for long enough ---- */
  var WON = ['{b} has sent carts to {a} for {y}. One morning {n} said that the cart may stay at home, because it is all one country now: {r}. In {b} not everybody came to the window.', 'Nobody in {b} had asked for it. {a} had begun to put {b} on the same list as its own streets, and now the list has a name: {r}.', '{a} has stopped saying that it decides for {b}, and says we. They have heard it in {b}. {r} begins with a long silence on one side.'];
  var NOCARTS = ['No cart went from {t} to {a} this year, and nobody asked where it was. {t} is a part of {r} like any other now, or so they say in {a}.', '{a} has written off what {t} still owed. In {r} nobody carries carts to anybody anymore.', 'In {t} they had the cart loaded when somebody came from {a} and said that it was enough. {t} belongs to {r} now without paying for it.'];
  function taken() {
    G.S.towns.forEach(function (t) {
      var u = t.under, o = u && town(u.to), r, h, q; if (!o || G.since(u.since) < 3) return; q = G.tie(t, o);
      if (t.realm) { if (G.oneCountry(t, o) && !q.war && !q.row && G.since(u.since) > 4 && G.rare(0.04)) { t.under = null; r = G.realmOf(t); if (t.belong) t.belong.mood = Math.min(100, t.belong.mood + 12); tell('realm', r, fill(one('nocarts', NOCARTS), { t: low(t.name), a: low(o.name), r: r.name }), []); } return; } if (q.war || q.row || !G.rare(0.035 + (K.ALONE[mind(o).kind] ? 0.02 : 0) - (u.sour > 60 ? 0.015 : 0))) return;
      h = K.headOf(o); r = G.realmOf(o); if (r) enter(r, t, 'won', 33); else { r = found(o, [t], 'won'); G.emit('realm', { realm: r, what: 'born', town: o }); }
      tell('realm', r, fill(one('won', WON), { a: low(o.name), b: low(t.name), n: h ? h.name : 'Somebody', r: r.name, y: K.war.span(u.since, G.S.tick) }), [idOf(h)], true); feelings(r);
    });
  }

  /* Where whoever is strongest decides, a smaller neighbor may hear one day that it belongs to them. Some do not dare to say no. Others do, and then there is a quarrel about it. */
  var CLAIMS = ['{n} of {a} said that {b} belongs to {r}. In {b} they looked at the spears on the wall over there, and said nothing. That was taken for a yes.', '{n} sent somebody to {b} with a flag and a hammer. By the time {b} had finished talking about it, the flag was up. It belongs to {r} now.', 'In {b} they were asked whether they would like to belong to {r}. {n} had come along to hear the answer, with eleven friends. It was a yes.'];
  function claims() {
    var S = G.S; if (!ripe()) return;
    sides().forEach(function (x) {
      var h = K.headOf(x), l, t, r, q, v; if (mind(x).kind !== 'strong' || !h || fade(x.claimed, 6) > 0 || !G.rare(0.022) || G.cal() < (S.realmNext || 0)) return;
      l = S.towns.filter(function (o) { var e = tieOf(o, x); return o !== x && !o.realm && !o.under && pop(o) >= 4 && pop(o) < pop(x) * 0.95 && e && !e.war && !e.closed && !e.row && !bound(o, x) && !K.has(e, 'help') && away(o, x) < 1300; }).sort(function (a, b) { return away(a, x) - away(b, x); }); t = l[0]; if (!t) return;
      x.claimed = S.tick; S.realmNext = G.inYears(G.range(2, 4)); q = G.tie(t, x);
      v = ask(t, function (p) { return (pop(x) / Math.max(1, pop(t)) - 1.5) * 0.3 + (0.5 - p.trait.hardy) * 0.5 - G.idealsOf(p).free / 160 + G.idealsOf(p).peace / 260 - G.allies(t).length * 0.22 + G.range(-0.2, 0.2); });
      if (!v.ok) { K.warm(q, -8); K.quarrel(q, 'belong', { a: low(x.name), b: low(t.name) }, 0.5); return; }
      r = G.realmOf(x); if (r) enter(r, t, 'won', 34); else { r = found(x, [t], 'won'); G.emit('realm', { realm: r, what: 'born', town: x }); } tell('realm', r, fill(one('claims', CLAIMS), { a: low(x.name), b: low(t.name), n: h.name, r: r.name }), [h.id], true); feelings(r);
    });
  }

  /* ================================================================ how it feels to belong
     A town that is not the seat thinks about it. {n: 0..100, why: [[how much, in words]]} */
  function feel(t, r) {
    var b = t.belong, seat = town(r.seat), q = G.tie(t, seat), k = mind(seat).kind, why = [], s = 42, near = kindred(t, seat), v = mind(t).v, d = away(t, seat), old = G.since(b.since), hungry;
    function add(n, words) { s += n; if (Math.abs(n) >= 3) why.push([Math.round(n), words]); }
    add(near * 25, near > 0 ? 'They think alike there and here' : 'They think differently in ' + low(seat.name)); add((q.warmth - 74) * 0.3, q.warmth > 74 ? 'They like the people in ' + low(seat.name) : 'They are not fond of the people in ' + low(seat.name));
    if (q.row) add(q.closed ? -13 : -6, 'They are quarreling with ' + low(seat.name));
    add(-Math.min(14, Math.max(0, d - 380) / 75), G.cap(low(seat.name)) + ' is far away'); add(-(v.free * 0.24 + v.own * 0.08), v.free + v.own > 0 ? 'People here like to decide for themselves' : 'People here like a clear word');
    add((G.hash(t.id, 19, 5) - 0.5) * 17, G.hash(t.id, 19, 5) > 0.5 ? 'People here have always liked company' : 'People here have never liked to be told anything');              // some places are like that
    if (k) add(k === 'strong' ? -14 : k === 'house' ? -6 : k === 'leader' ? -3 : k === 'keepers' ? (mind(t).faith && mind(t).faith.id === seat.rule.faith ? 6 : -8) : 4, K.ALONE[k] ? 'Nobody in ' + low(seat.name) + ' asks them anything' : 'They are asked now and then');
    b.forced.forEach(function (l) { add(-(5 + l.n * 9) * fade(l.tick, 9), 'A law nobody here wanted: ' + l.name); });
    if (b.asked) add(6 * fade(b.asked, 6), 'They were asked'); if (b.chair) add(9 * fade(b.chair, 12), 'They have a chair at the table'); if (b.helped) add(13 * fade(b.helped, 8), 'Somebody came when it was needed'); if (b.alone) add(-16 * fade(b.alone, 10), 'Nobody came when it was needed');
    if (b.how === 'won') add(-17 * fade(b.since, 24), 'Nobody has forgotten how it began'); if (b.how === 'seat') add(-9 * fade(b.since, 12), 'It was decided here once'); if (b.sent) add(-7 * fade(b.sent, 5), 'They were sent to a war that was not theirs');
    if (r.towns.length > 2) add(-(r.towns.length - 2) * 2.6, 'There are many towns in it, and each is heard a little less'); if (pop(t) > pop(seat) * 1.25) add(-7, 'There are more people here than in ' + low(seat.name));
    add(old < 8 ? old * 0.6 : Math.max(-10, 4.8 - (old - 8) * 0.55), old < 15 ? 'They are used to it' : 'Hardly anybody remembers why they joined');              // a country is a habit, and habits wear out
    hungry = inTown(t, function () { return G.comfort(); }).food < 38; if (hungry) add(-7, 'They are hungry');
    if (G.houseFeel) G.houseFeel(t, r).forEach(function (q) { add(q[0], q[1]); });      // a chair at the table, or a chain on the door: js/50-diplomacy.js
    return { n: G.clamp(s, 0, 100), why: why.sort(function (x, y) { return Math.abs(y[0]) - Math.abs(x[0]); }) };
  }
  /* For the card of a town: {realm, seat, mood, word, why: [words]}, or null outside of a country. */
  G.belongs = function (t) {
    var r = G.realmOf(t), b = t.belong, m = b ? b.mood : 70; if (!r) return null;
    return { realm: r, seat: r.seat === t.id, mood: m, word: r.seat === t.id ? 'The seat of ' + r.name : m > 74 ? 'Proud to belong to ' + r.name : m > 57 ? 'Glad to belong to ' + r.name : m > 43 ? 'Belongs to ' + r.name + ', and does not think about it much' : m > 30 ? 'Belongs to ' + r.name + ', with a sigh' : 'Would rather decide for itself', why: b ? feel(t, r).why.slice(0, 4).map(function (q) { return q[1]; }) : [] };
  };
  function moods(r) {
    var rate = 1 - Math.pow(0.66, G.today().passed / C.YEAR);
    townsOf(r).forEach(function (t) {
      var b = t.belong; if (!b || t.id === r.seat) return; b.mood = Math.round((b.mood + (feel(t, r).n - b.mood) * rate) * 1000) / 1000;
      if (b.mood < 40) { if (b.low === undefined) b.low = Math.round(G.cal()); } else if (b.mood > 46) delete b.low;
      b.forced = b.forced.filter(function (l) { return G.since(l.tick) < 12 && t.rule && t.rule.laws.some(function (q) { return q.id === l.id; }); });
    });
  }

  /* ================================================================ one law for all of it
     What has worked in the seat could work everywhere. One who has the last word there does not ask. A council does, and whoever would rather not may say so. */
  var ONELAW = ['{n} has a law in {s} and thinks that all of {r} should have it: {law}. {n} did not ask.', 'From now on a law of {s} holds in all of {r}: {law}. Somebody read it out in every town, and then went on to the next one rather quickly.', '{s} has sent a law to every town of {r}: {law}. Who had asked for it was not written there.'],
    MINDS = ['In {list} they read it twice, and did not hang it up.', 'Nobody clapped in {list}.', '{list} would have liked to be asked.', 'In {list} somebody has already begun to count how often {s} asks before it decides something.'], EASY = ['Nobody minded. Most of them had done it that way for years.', 'It was not much trouble. Nearly everybody had thought it was a law already.', 'They shrugged, and kept to it.'],
    ATABLE = ['The towns of {r} sat around one table in {s} and talked about one question. Should this hold for all of them: {law}?', '{s} asked the towns of {r} whether they would like to have one of its laws: {law}.', '{n} asked around in {r} whether this should hold for everybody: {law}.'];
  function holds(l, t) { return l.own ? !!G.custom(l.own, t, l.x) : G.law(l.id, t); }
  function give(t, l, h, r) {
    var law = !l.own && G.LAW[l.id], not = (law && law.not) || [], made; t.rule.laws.slice().forEach(function (q) { if (not.indexOf(q.id) >= 0) K.strike(t, q); });
    made = K.enact(t, l, h || { id: null, name: r.name }); made.realm = r.id; G.emit('law', { town: t, law: G.lawOf(made), by: h, own: false });
  }
  function lawForAll(r) {
    var seat = town(r.seat), h = K.headOf(seat), k = mind(seat).kind, v = mind(seat).v, l, law, others, yes = [], no = [], sour = [], text, o; if (G.houseLaw && G.houseLaw(r)) return; if (!seat.rule || !G.rare(K.ALONE[k] ? 0.03 : 0.018) || G.since(r.lawAt === undefined ? r.since : r.lawAt) < 3) return;
    others = townsOf(r).filter(function (t) { return t !== seat && t.rule && t.rule.laws.length < 17; });
    l = seat.rule.laws.filter(function (q) { return q.own !== 'remember' && q.own !== 'names' && !q.realm && others.some(function (t) { return !holds(q, t); }); }).map(function (q) { return [G.like(v, G.spiritOf(q)) + G.rnd() * 0.5, q]; }).sort(function (a, b) { return b[0] - a[0]; })[0]; if (!l) return;
    law = l[1]; r.lawAt = G.S.tick; o = { n: h ? h.name : 'Somebody', s: low(seat.name), r: r.name, law: K.lawName(law) };
    others.forEach(function (t) {
      var like = G.like(mind(t).v, G.spiritOf(law)), clash = (((!law.own && G.LAW[law.id]) || {}).not || []).some(function (q) { return G.law(q, t); }); if (holds(law, t)) return; if (clash) like -= 0.3;
      if (K.ALONE[k]) { give(t, law, h, r); if (like < -0.03) { sour.push(t); if (t.belong) t.belong.forced.push({ id: law.id, name: K.lawName(law), n: Math.round(Math.min(1, -like * 2.5) * 100) / 100, tick: G.S.tick }); } }
      else { if (t.belong) t.belong.asked = G.S.tick; if (like + G.range(-0.08, 0.08) > -0.03) { give(t, law, h, r); yes.push(t); } else no.push(t); }
    });
    text = K.ALONE[k] ? fill(one('onelaw', ONELAW), o) + ' ' + fill(one(sour.length ? 'minds' : 'easy', sour.length ? MINDS : EASY), Object.assign({ list: names(sour) }, o))
      : fill(one('table', ATABLE), o) + ' ' + (!no.length ? G.pick(['Everybody said yes, and then there was soup.', 'All of them were for it. That had never happened before.', 'Nobody had anything against it.']) : !yes.length ? G.pick(['Nobody else wanted it. {s} keeps its law, and the others keep their peace.', 'It stays a law in {s} only. They parted as friends, more or less.', 'In {list} they shook their heads, and that was fine as well.'])
        : G.pick(['The people of {yes} took it home with them. {list} would rather not, and that was fine as well.', '{yes} said yes, and {list} said maybe later. Nobody had to raise a voice.', 'It holds in {yes} as well now. In {list} they will wait and see.'])).replace(/\{yes\}/g, names(yes)).replace(/\{list\}/g, names(no)).replace(/\{s\}/g, o.s);
    tell('realm', r, fill(text, {}), [idOf(h)]);
  }

  /* ================================================================ the seat moves */
  var MOVES = ['{r} is decided in {b} now. {a} is still older, and mentions it.', 'More roads of {r} end in {b} than in {a} by now, so they carried the long table over there. It did not fit through the door.', '{a} had the seat of {r}, and {b} had the people. Now {b} has both, and {a} has more sleep.'],
    GRABS = ['{n} of {b} said that from now on {r} is decided wherever {n} is sitting. In {a} they looked at each other, and then at how large {b} has become.', '{n} of {b} did not ask {a} for the seat of {r}. One morning the letters simply came from {b}.', 'Nobody carried the long table from {a} to {b}. {n} had a new one made, and said that {r} is decided there now.'];
  function seats(r) {
    var seat = town(r.seat), p = pop(seat), l, t, h, bold; if (p < 4) { t = best(r); if (t !== seat) { sit(r, t); tell('realm', r, fill(one('moves', MOVES), { r: r.name, a: low(seat.name), b: low(t.name) }), []); } return; }
    l = townsOf(r).filter(function (q) { return q !== seat && q.rule && pop(q) >= 13 && (pop(q) > p * 1.5 || (mind(q).kind === 'strong' && pop(q) > p)); }).sort(function (a, b) { return pop(b) - pop(a); }); t = l[0]; if (!t || G.since(r.sat === undefined ? r.since : r.sat) < 6) return; bold = mind(t).kind === 'strong';
    if (!G.rare(bold ? 0.03 : 0.018) || (!bold && G.houseMoves && !G.houseMoves(r, t))) return; h = K.headOf(t); sit(r, t); tell('realm', r, fill(one(bold ? 'grabs' : 'moves', bold ? GRABS : MOVES), { r: r.name, a: low(seat.name), b: low(t.name), n: h ? h.name : 'Somebody' }), [idOf(h)], true);
  }

  /* ================================================================ having had enough of it */
  var WORD = ['{p} said it at supper in {t}, and put down the spoon first: why do they decide in {s} what we do here?', 'In {t} {p} asked the others when somebody from {s} had last come by without wanting something. They thought about it for a long time.', '{p} of {t} had drawn a map of {r}. {t} was at the very edge of it, half under the frame.', 'It was {p} who said the word in {t}. The others had only been thinking it, some of them for years.'];
  var GOES = ['{q} went to {s} to ask whether {t} may leave {r}.', '{t} will ask to leave {r}. {q} took the letter. It had taken four evenings, and it is one sentence long.', '{q} set out for {s} to say that {t} would like to decide for itself again.'], HUSH = ['They talked until the lamps were out. {t} stays in {r} for now, and {p} washed the dishes rather loudly.', 'Most of them would still rather belong to something. {t} stays in {r}, for now.', 'Somebody said that it could be worse. {p} asked how. But {t} stays in {r}, for now.'];
  var FAREWELL = ['{t} does not belong to {r} anymore. They shook hands in the middle of the road, and then neither side knew who should let go first.', '{n} read the letter from {t} standing up, sat down, and signed it. {t} decides for itself from now on. They still owe each other a wheelbarrow.', '{t} leaves {r}. {n} brought them their own old flag, folded, and washed. There was a dance, and it was not a sad one.', '\u201cThen go,\u201d said {n} to the people of {t}, \u201cand come for supper.\u201d {t} is not a part of {r} anymore. They do come for supper.'];
  var JAR = ['{s} said: let them count it for themselves. In {t} they counted {px} for leaving {r}, and {y} for staying. So {t} goes, and nobody had to shout.', 'They voted in {t} on whether to stay in {r}: {y} for staying, {x} for going. {s} had promised to accept it, and did, after a pause.', '{px} for going, {y} for staying. {t} leaves {r}. Somebody from {s} had come to watch the counting, and helped to put the jars away.'],
    JARNOT = ['{t} voted on whether to leave {r}: {x} for going, {y} for staying. It stays. Some of those who had wanted to go looked relieved.', 'In {t} they counted {px} for leaving {r}, and {y} for staying. {p} counted them again, alone, and then went home.', '{t} stays in {r}, by {py} to {x}. {s} sent a barrel of something, and nobody knew whether to be offended.'];
  var OFFER = ['{n} asked the people of {t} what it would take. It was one law: {law}. It does not hold in {t} anymore, and {t} stays in {r}.', 'In {s} they took back a law for {t}: {law}. {t} had packed already, and unpacked again. It stays in {r}.', '\u201cIs that all?\u201d asked {n}. It was one law: {law}. {t} is rid of it, and stays in {r}.'],
    CHAIR = ['{n} asked {t} what it would take to stay. A chair at the table, it turned out. {t} has one now, and stays in {r}.', '{t} stays in {r}. From now on somebody from {t} sits in {s} whenever something is decided, and is allowed to sigh out loud.', 'Nobody in {s} had known how it was to live at the edge of {r}. {n} walked over to {t} and stayed for a week. After that nobody spoke of leaving.'];
  var REFUSES = ['{t} wants to leave {r}. {s} says that a country is not a coat that one simply takes off.', '{t} wants to decide for itself again. {n} of {s} says that {r} ends where {n} says that it ends.', '{t} has asked to leave {r}, and {s} has said no. In {t} they have stopped asking, and started packing.'];
  function voice(t) { return K.adults(t).filter(function (p) { return G.age(p) >= 17; }).map(function (p) { return [G.idealsOf(p).free + p.trait.hardy * 26 + G.rnd() * 30, p]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (q) { return q[1]; })[0] || null; }
  function restless(r) {
    townsOf(r).forEach(function (t) {
      var b = t.belong, seat = town(r.seat), q, p, v, trip, o; if (!b || t === seat || t.under) return; q = G.tie(t, seat); if (q.war || (q.row && q.row.id === 'free')) return;
      if (b.asking !== undefined) {                                            // whoever was to go could not. They try again, and in the end it is said by letter
        if (G.S.trips.some(function (x) { return x.word && x.word.k === 'leave' && x.home === t.id; })) return; if (G.since(b.asking) > 1.2) { parting(t, seat); return; } if (G.chance(0.3)) G.sendEnvoy(t, seat, { k: 'leave', realm: r.id }); return;
      }
      if (b.low === undefined || years(b.low) < 1.6 || G.cal() < (b.no || 0) || !G.rare(0.075)) return; p = voice(t); if (!p) return; o = { p: p.name, t: low(t.name), s: low(seat.name), r: r.name };
      v = ask(t, function (x) { return (44 - b.mood) / 45 + G.idealsOf(x).free / 240 + (x === p ? 1 : 0) + G.range(-0.25, 0.25); });
      if (!v.ok) { b.no = G.inYears(4); b.mood = Math.min(100, b.mood + 5); tell('realm', r, fill(one('word', WORD) + ' ' + one('hush', HUSH), o), [p.id]); return; }
      b.asking = G.S.tick; trip = G.sendEnvoy(t, seat, { k: 'leave', realm: r.id }); if (trip) trip.title = namesOf(crewOf(trip)) + ' with a short letter'; o.q = trip ? namesOf(crewOf(trip)) : p.name;
      tell('realm', r, fill(one('word', WORD) + ' ' + one('goes', GOES), o), [p.id].concat(trip ? trip.crew : []));
    });
  }
  /* The question has arrived in the seat, and now it depends on who hears it. */
  function parting(t, seat) {
    var r = G.realmOf(t), b = t.belong, h = K.headOf(seat), k = mind(seat).kind, alone = !!K.ALONE[k], v, hold, o, q = G.tie(t, seat), l, x = 0, y = 0, p; if (!r || !b || r.seat !== seat.id || q.war) return; delete b.asking;
    v = alone && h ? G.idealsOf(h) : mind(seat).v; o = { t: low(t.name), s: low(seat.name), r: r.name, n: h ? h.name : 'Somebody', p: (p = voice(t)) ? p.name : 'Somebody' };
    hold = (k === 'strong' ? 0.46 : alone ? 0.17 : 0) - v.peace / 170 - v.free / 300 + (b.how === 'won' ? 0.12 : 0) + (pop(t) > pop(seat) * 0.9 ? 0.12 : 0) + (G.hearts(seat, 'war') ? 0.4 : 0) - (G.hearts(seat, 'peace') ? 0.4 : 0) - K.kind(seat) * 0.5 + 0.28 + G.range(-0.22, 0.22);
    if (G.hasRight && G.hasRight(r, 'leave')) hold = -1;                        // it is written down that whoever wants to go may go
    if (hold > 0.3) {
      if (q.row) q.row = null; q.row = { id: 'free', text: G.cap(fill(one('refuses', REFUSES), o)), heat: 71 + (k === 'strong' ? 8 : 0), deep: 0.66, since: G.S.tick, n: { a: o.t, b: o.s, from: t.id, realm: r.id } }; q.closed = true; q.asked = 0; b.refused = G.S.tick; K.warm(q, -13);
      G.log('row', q.row.text, { who: [idOf(h)].filter(Boolean), big: true }); keep(r, q.row.text); G.emit('row', { tie: q }); return;
    }
    l = b.forced.filter(function (f) { return t.rule && t.rule.laws.some(function (z) { return z.id === f.id; }); }).sort(function (a, c) { return c.n - a.n; })[0];
    if ((!alone || k === 'leader') && G.chance(0.42)) {
      K.adults(t).forEach(function (z) { if ((47 - b.mood) / 48 + G.idealsOf(z).free / 250 - (h ? (z.bond[h.id] || 0) / 300 : 0) + G.range(-0.4, 0.4) > 0) x++; else y++; }); o.x = x || 'none'; o.y = y || 'none'; o.px = x === 1 ? '1 pebble' : (x || 'no') + ' pebbles'; o.py = y === 1 ? '1 pebble' : y + ' pebbles';
      if (x <= y) { b.mood = Math.max(b.mood + 14, 50); delete b.low; b.no = G.inYears(6); b.asked = G.S.tick; tell('realm', r, fill(one('jarnot', JARNOT), o), [idOf(p)], true); return; } leaves(r, t, fill(one('jar', JAR), o), [idOf(p)]); return;
    }
    if (G.chance(l ? 0.5 : 0.28)) {
      if (l) { o.law = l.name; t.rule.laws.slice().forEach(function (z) { if (z.id === l.id) K.strike(t, z); }); b.forced = b.forced.filter(function (z) { return z !== l; }); } else b.chair = G.S.tick;
      b.mood = Math.max(b.mood + 14, 51); delete b.low; b.no = G.inYears(6); tell('realm', r, fill(one(l ? 'offer' : 'chair', l ? OFFER : CHAIR), o), [idOf(h)], true); return;
    }
    leaves(r, t, fill(one('farewell', FAREWELL), o), [idOf(h)]);
  }
  /* It goes, and sometimes not alone: whoever has been just as tired of it, and likes the one who leaves better than the one who stays, may go along. */
  var WITH = ['{list} went at the same time. They call themselves {n} now.', 'It did not go alone. {list} have had the same thought for years, and a name for it: {n}.', 'On the way home from {s} they met the people of {b}, who were on their way there with the same letter. {n} is what became of it.'];
  function leaves(r, t, text, who) {
    var seat = town(r.seat), q = G.tie(t, seat), l = townsOf(r).filter(function (o) { var e = tieOf(o, t), f = tieOf(o, seat); return o !== t && o.belong && o.belong.mood < 47 && e && !e.closed && !e.row && e.warmth > 58 && (!f || e.warmth > f.warmth - 14) && o.rule && t.rule; }).slice(0, 2), h, m;
    tell('realm', r, text, who, true); out(r, t); G.S.realmNext = Math.max(G.S.realmNext || 0, G.inYears(1.5)); K.warm(q, 6); if (!K.has(q, 'road') && !q.row) K.sign(q, 'road');
    if (!l.length || !G.chance(0.6)) return; h = K.headOf(t); l.forEach(function (o) { if (o.realm) out(r, o); }); m = found(t, l, 'treaty');
    tell('realm', m, fill(one('with', WITH), { list: names([t].concat(l)), b: low(l[0].name), n: m.name, s: low(seat.name) }), [idOf(h)], true); G.emit('realm', { realm: m, what: 'born', town: t });
  }
  /* If it was settled by talking, it is settled that way: the town goes. js/49-laws.js has said so already. */
  G.on('peace', function (e) {
    var q = e && e.tie, r; if (!q || e.was !== 'free' || q.war) return;
    [town(q.a), town(q.b)].forEach(function (t) { r = t && G.realmOf(t); if (!r || !t.belong || t.belong.refused === undefined || r.towns.indexOf(t.id === q.a ? q.b : q.a) < 0) return; tell('realm', r, fill(one('gone', GONE), { t: low(t.name), r: r.name }), []); out(r, t); parties(); });
  });
  var GONE = ['{t} is not a part of {r} anymore.', '{t} has taken down the flag of {r}, and folded it the way one folds something that belongs to somebody else.', 'The map of {r} has a new edge now, and {t} is on the other side of it.'];
  /* A country can come apart: when the one who held it together is gone, or when too many have had enough at the same time. */
  G.on('rule', function (e) {
    var t = e && e.town, r = t && G.realmOf(t), old = r && r.ruled; if (!r || r.seat !== t.id) return; r.ruled = t.rule ? t.rule.kind : null; if (old !== 'strong' || r.ruled === 'strong' || e.how === 'vote') return;
    townsOf(r).forEach(function (o) { if (o.belong) o.belong.mood = Math.max(0, o.belong.mood - 8); }); if (G.chance(0.45)) { end(r, 'head', r.headName || r.byName || 'The old one'); parties(); }
  });
  function crumbles(r) { var l = townsOf(r).filter(function (t) { return t.belong; }), low2 = l.filter(function (t) { return t.belong.low !== undefined; }); if (l.length > 1 && low2.length >= Math.max(2, l.length * 0.6) && !K.ALONE[mind(town(r.seat)).kind] && !G.warsNow().some(function (q) { return r.towns.indexOf(q.a) >= 0 || r.towns.indexOf(q.b) >= 0; }) && G.rare(0.03)) { end(r, 'apart'); return true; } return false; }
  /* Two towns of one country are not on speaking terms: the seat sends somebody who sits down between them. */
  var BETWEEN = ['{n} came over from {s} and sat between {a} and {b} until both were tired of it.', '{s} said that nobody in {r} has to like each other, but that somebody has to mend the road.', 'In {r} one does not shout across a fence for years. {n} said so in {a}, and then once more in {b}.'];
  function calms(r) {
    var S = G.S, seat = town(r.seat), h = K.headOf(seat), k, q, a, b;
    for (k in S.ties) { q = S.ties[k]; a = town(q.a); b = town(q.b); if (!q.row || !q.closed || q.war || q.row.id === 'free' || !a || !b || a === seat || b === seat || a.realm !== r.id || b.realm !== r.id || !G.rare(0.2)) continue; K.settled(q, fill(one('between', BETWEEN), { n: h ? h.name : 'Somebody', s: low(seat.name), a: low(a.name), b: low(b.name), r: r.name })); }
  }

  /* ================================================================ promises to stand together
     Smaller, sharper and shorter than the league (js/49-laws.js). Every side of it is a country, or a town of its own. */
  var ROPES = ['Ropes', 'Lanterns', 'Umbrellas', 'Ladders', 'Doors', 'Buckets'], THINGS = ['the Umbrella', 'the Long Ladder', 'the Spare Key', 'Bread and Salt', 'the Good Fence', 'the Double Knot', 'the Shared Roof', 'the Long Bench'], SEASON = ['Spring', 'Summer', 'Autumn', 'Winter'];
  function nameBloc(l, why, foe) {
    var S = G.S, out = [], total = 0, i, r, x = K.headOf(l[0]), y = K.headOf(l[1]), f = why.k === 'faith' && G.byId(S.faiths, why.id);
    function add(w, name) { if (!S.blocs.some(function (b) { return b.name === name; })) { out.push([w, name]); total += w; } }
    add(1.6, 'the Promise of ' + l[0].name.replace(/^The /, 'the ')); add(1.2, 'the ' + SEASON[seasonAt(l[0])] + ' Promise'); add(1.4, 'the ' + (NUMBER[l.length] || 'Many') + ' ' + G.pick(ROPES)); add(2, G.pick(THINGS)); if (x && y && x !== y) add(1.1, x.name + ' and ' + y.name + '\u2019s Handshake');
    if (f) { add(2.4, 'the Friends of ' + low(f.name)); } if (why.k === 'ideal') add(2, 'the ' + { own: ['Careful Hands', 'Full Bowls'], open: ['Unlocked Doors', 'Drawn Curtains'], new: ['Rolled-up Sleeves', 'Grandmothers'], peace: ['Empty Hands', 'Folded Arms'], free: ['Loose Shoelaces', 'Straight Backs'], earth: ['Tall Trees\u2019 Neighbors', 'Good Nails'], sky: ['Raised Heads', 'Level Heads'] }[why.key][why.dir > 0 ? 0 : 1]);
    if (foe) { add(1.8, 'Everybody but ' + low(foe.name)); add(1.4, 'the Careful Neighbors'); } if (why.k === 'war') add(2.2, 'the Friends of ' + low(l[0].name));
    if (why.names) why.names.forEach(function (n) { add(2.4, n); });
    r = G.rnd() * total; for (i = 0; i < out.length - 1 && (r -= out[i][0]) > 0; ) i++; return out[i][1];
  }
  var PLEDGE = {
    fear: ['{list} have promised each other to stand together, and call it {b}. Nobody said against whom. Everybody looked toward {foe}.', '{foe} has become very large. {list} sat down together with the curtains drawn, and when they got up, there was {b}.', '{x} drew {foe} in the sand, and then all the others around it. It was a short meeting. {list} call it {b}.'],
    answer: ['{foe} has friends now, so {list} thought they had better have some as well. They call it {b}. Everybody hopes that it will never be needed, and both sides say so in the same words.', 'Where there is one promise, there is soon another. {list} stand together from now on, in case {foe} and its friends mean it. It is called {b}.', '{list} have counted who would be standing on the other side, with {foe}, and then who would be standing on theirs. The count is called {b}.'],
    faith: ['{list} look up at the same thing in the evening. Now they have promised to look after each other as well. {b}, they call it.', 'Those who follow {f} live in more than one town. {list} have given each other their word: whoever is in trouble because of it will not be alone. It is called {b}.', '{x} said that whoever sings the same songs should also carry the same buckets. {list} agreed. They are {b} now.'],
    ideal: ['{list} hold the same thing to be right: {text}. Whoever gets into trouble over it will not be alone with it, they say. It is called {b}.', '{text}, they say in {list}. It is good to know who else says it. They call themselves {b}, and have promised to come when it matters.', 'It began with {x} finding out that they say the same thing elsewhere: {text}. {list} stand together from now on, as {b}.'],
    war: ['{list} have given each other their word: whoever comes for one of them will meet all of them. People call it {b}.', 'It was written on the back of a list of who can carry what. {list} stand together until this is over. Somebody called it {b}, and it stuck.', 'Nobody in {list} had time to look for good words. We are coming, they wrote, and that is all there is to {b}.']
  };
  var BROKEN = {
    over: ['{b} is over. What it had been afraid of has not come, or has become smaller, or was never as large as it looked at night.', '{b} met one last time. There was nothing on the list, so they ate, and went home. {list} do not need it anymore.', 'Nobody in {list} looks toward {foe} anymore when a dog barks. {b} is over.'],
    peace: ['The war is over, and so is {b}. {list} have put the paper in a drawer, and the drawer is not locked.', '{list} came together once more, after everything. {b} had been meant for a bad time, they said, and the bad time is over.', '{b} is over. They had promised to stand together, and they had. {list} waved for a long time.'],
    quarrel: ['{x} and {y} are not on speaking terms, so {b} is over as well. It is hard to stand together like that.', 'They had promised to stand together. {x} and {y} cannot even sit together at the moment. {b} is over.', 'Somebody asked who would come if {x} needed help. {y} looked out of the window. That was the end of {b}.'],
    broken: ['{x} had promised, and did not come. That was the end of {b}. Nobody shouted. They only stopped keeping a chair free.', '{b} did not survive the first evening on which it was needed. {x} stayed at home, and everybody has heard about it.', 'A promise is easy to carry until somebody has to lift something. {x} did not come, and {b} is over.'],
    apart: ['{x} sees things differently these days. Nobody is angry about it. {b} simply does not fit anymore, and they have let it go.', 'It had been about something that {x} does not say anymore. {b} ended with a handshake and a slightly awkward supper.', 'People change, and so do towns. {x} has, and {b} is over.'],
    faded: ['Somebody asked what {b} was for, and it was quiet for so long that they all went home.', '{b} has not met for years. Nobody ended it. The key to the room is lost.', 'The children in {list} asked about {b}. It was explained to them, and halfway through everybody noticed that it was over.'],
    one: ['{b} is over, for a good reason. {list} are one country now, and do not have to promise each other anything.', '{list} do not need {b} anymore. They belong together now, and that is more than a promise and less exciting.', 'They took down the sign of {b}. {list} are one country now, and whoever lives in one house does not hang a promise on the door.']
  };
  function parties() {                                                        // who belongs to it, now that countries have changed. Whoever speaks for a side is its seat
    blocs().forEach(function (b) {
      var who = []; b.who.map(town).filter(Boolean).forEach(function (t) { var s = speaker(t); if (who.indexOf(s) < 0) who.push(s); }); b.who = who.map(idOf); b.towns = who.reduce(function (l, t) { return l.concat(whole(t).map(idOf)); }, []); if (who.length < 2) dissolve(b, 'one', whole(who[0] || G.S.towns[0]));
    });
  }
  function dissolve(b, why, l, x, y) {
    var all = l || b.who.map(town).filter(Boolean), foe = town(b.against); if (!live(b)) return; b.was = b.towns.slice(); b.towns = []; b.who = []; b.ended = G.S.tick; b.end = why; if (why === 'over' && !foe) why = 'faded';
    tell('bloc', b, fill(one('broken' + why, BROKEN[why]), { b: b.name, list: why === 'one' ? names(all.slice(0, 5)) : sideNames(all), foe: foe ? called(foe) : 'anybody', x: x ? low(x.name) : '', y: y ? low(y.name) : '' }), [], b.was.length > 2); G.emit('bloc', { bloc: b, what: 'ended' });
  }
  /* l: the seats and lone towns that promise it to each other, the one who asked first. */
  function pledge(l, why, foe) {
    var S = G.S, b, x = K.headOf(l[0]), f = why.k === 'faith' && G.byId(S.faiths, why.id), i = why.k === 'ideal' && G.IDEALS[why.key][why.dir > 0 ? 0 : 1];
    why.words = why.k === 'fear' ? 'because ' + called(foe) + ' has become so strong' : why.k === 'answer' ? 'because the others have promised each other the same' : why.k === 'faith' ? 'because they all follow ' + low(f.name) : why.k === 'ideal' ? 'because they hold the same thing to be right: ' + lower(i.text) : 'because of a war that had just begun';
    b = { id: G.id(), name: nameBloc(l, why, foe), towns: [], who: l.map(idOf), since: S.tick, against: foe ? foe.id : null, why: why, by: idOf(x), story: [] }; S.blocs.push(b); if (S.blocs.length > 24) S.blocs = S.blocs.filter(function (q, n) { return live(q) || n > 5; });
    l.forEach(function (t, n) { l.slice(n + 1).forEach(function (o) { K.warm(G.tie(t, o), 5); }); }); parties(); S.blocNext = G.inYears(G.range(3, 7));
    tell('bloc', b, fill(one('pledge' + why.k, PLEDGE[why.k]), { list: sideNames(l), b: b.name, foe: foe ? called(foe) : '', x: x ? x.name : 'Somebody', f: f ? low(f.name) : '', text: i ? lower(i.text) : '' }), [idOf(x)], true); G.emit('bloc', { bloc: b, what: 'born' }); return b;
  }
  /* How much the others have to be afraid of a town, or of the country it belongs to: wars it has won or begun, towns it has taken, how many people it has, and who decides there. */
  function dread(t) {
    var S = G.S, r = G.realmOf(t), mine = r ? r.towns : [t.id], seat = speaker(t), n = S.people.filter(function (p) { return mine.indexOf(p.town) >= 0; }).length, s = 0;
    S.wars.forEach(function (w) { var f = fade(w.until, 14); if (w.won && mine.indexOf(w.won) >= 0) s += 28 * f; if (mine.indexOf(w.by) >= 0) s += 12 * f; }); G.warsNow().forEach(function (q) { if (mine.indexOf(q.war.by) >= 0) s += 14; }); s += 16 * fade(seat.claimed, 9);
    S.towns.forEach(function (o) { if (o.under && mine.indexOf(o.under.to) >= 0) s += 18; if (o.belong && r && o.realm === r.id) s += (o.belong.how === 'won' ? 15 : 7) * fade(o.belong.since, 12); });
    return s + Math.max(0, n / Math.max(1, S.people.length) - 0.34) * 105 + (mind(seat).kind === 'strong' ? 17 : K.ALONE[mind(seat).kind] ? 3 : 0) - mind(seat).v.peace * 0.4 + (G.law('arms', seat) ? 5 : 0);
  }
  function sides() { var out = []; G.S.towns.forEach(function (t) { var s = speaker(t); if (out.indexOf(s) < 0 && !t.under && pop(s) >= 5) out.push(s); }); return out; }
  function good(a, b, n) { var q = tieOf(a, b); return !!q && !q.closed && !q.war && !q.row && q.warmth > n && !(q.broke && G.since(q.broke.tick) < 12); }
  function promises() {
    var S = G.S, all, i, j, k, x, l, q, f, b, m;
    blocs().forEach(function (b) {                                            // does it still make sense?
      var w = b.who.map(town), foe = town(b.against), old = G.since(b.since), i, j, q, f, war = G.warsNow().some(function (t) { return b.towns.indexOf(t.a) >= 0 || b.towns.indexOf(t.b) >= 0; });
      for (i = 0; i < b.towns.length; i++) for (j = i + 1; j < b.towns.length; j++) { q = tieOf(town(b.towns[i]), town(b.towns[j])); if (q && (q.war || q.closed) && !G.oneCountry(town(q.a), town(q.b)) && (q.war || G.rare(0.16))) { dissolve(b, 'quarrel', null, town(q.a), town(q.b)); return; } }
      if (war) return; if (b.why.k === 'war') { q = S.wars.filter(function (x) { return x.id === b.why.id; })[0]; if ((!q || G.since(q.until) > 0.8) && G.rare(0.07)) dissolve(b, 'peace'); return; }
      if ((b.why.k === 'fear' || b.why.k === 'answer') && old > 2 && (!foe || dread(foe) < (b.why.k === 'answer' ? 16 : 24)) && G.rare(0.05)) { dissolve(b, 'over'); return; }
      if (b.why.k === 'faith' && old > 3) { f = G.byId(S.faiths, b.why.id); q = w.filter(function (t) { return mind(t).faith !== f; })[0]; if (q && G.rare(0.03)) { dissolve(b, 'apart', null, q); return; } }
      if (b.why.k === 'ideal' && old > 3) { q = w.filter(function (t) { return mind(t).v[b.why.key] * b.why.dir < 3; })[0]; if (q && G.rare(0.04)) { dissolve(b, 'apart', null, q); return; } }
      if (old > 9 && G.rare(0.012)) dissolve(b, 'faded');
    });
    if (S.towns.length < 3 || G.cal() < (S.blocNext || 0)) return; all = sides(); if (all.length < 3) return;
    if (G.rare(0.05)) {                                                       // somebody has become too strong
      x = all.map(function (t) { return [dread(t), t]; }).sort(function (a, b) { return b[0] - a[0]; })[0]; if (x[0] > 40 && !blocs().some(function (b) { return b.against && speaker(town(b.against) || x[1]) === x[1]; })) {
        l = all.filter(function (t) { q = tieOf(t, x[1]); return t !== x[1] && !bound(t, x[1]) && x[0] + (52 - (q ? q.warmth : 52)) * 0.6 - (q && K.has(q, 'help') ? 12 : 0) > 40; });
        for (i = 0; i < l.length; i++) for (j = i + 1; j < l.length; j++) if (good(l[i], l[j], 45) && !bound(l[i], l[j])) { k = l.filter(function (t) { return t !== l[i] && t !== l[j] && good(t, l[i], 45) && good(t, l[j], 45); }); pledge([l[i], l[j]].concat(k.slice(0, 2)), { k: 'fear', id: x[1].id }, x[1]); return; }
      }
    }
    b = blocs().filter(function (q) { return q.why.k === 'fear' && G.since(q.since) > 0.7; })[0]; x = b && town(b.against); x = x && speaker(x);
    if (b && !G.blocsOf(x).length && G.rare(0.022)) { l = all.filter(function (t) { return t !== x && b.who.indexOf(t.id) < 0 && good(t, x, 54); }); if (l.length) { pledge([x].concat(l.slice(0, 2)), { k: 'answer', id: b.id }, town(b.who[0])); return; } }
    if (!G.rare(0.011 * (0.6 + zeal() * 0.5))) return;                         // or they simply have something in common
    for (l = [], i = 0; i < all.length; i++) for (j = i + 1; j < all.length; j++) {
      x = all[i]; k = all[j]; if (!good(x, k, 58) || bound(x, k)) continue; f = mind(x).faith; if (f && mind(k).faith === f) l.push([tieOf(x, k).warmth / 100 + 0.3, x, k, { k: 'faith', id: f.id }]);
      m = G.spiritRanked(x, 15).filter(function (q) { return mind(k).v[q.k] * q.dir > 13; })[0]; if (m) l.push([tieOf(x, k).warmth / 100 + m.n / 100, x, k, { k: 'ideal', id: null, key: m.k, dir: m.dir }]);
    }
    if (!l.length) return; l.sort(function (a, b) { return b[0] - a[0]; }); x = l[0];
    k = all.filter(function (t) { return t !== x[1] && t !== x[2] && good(t, x[1], 54) && good(t, x[2], 54) && (x[3].k === 'faith' ? mind(t).faith && mind(t).faith.id === x[3].id : mind(t).v[x[3].key] * x[3].dir > 12); });
    if (all.length - k.length > 2 && ask(x[2], function (p) { return draws(p, x[2], x[1], 0.12); }).ok) pledge([x[1], x[2]].concat(k.slice(0, 2)), x[3], null); else S.blocNext = G.inYears(1.5);
  }

  /* ================================================================ a war that is not theirs
     Whoever is attacked asks everybody who has ever promised anything, and whoever attacks asks its own country and those who have promised to stand together. They send people,
     or bread, or an excuse. A band that comes to help is a trip like any war band (js/48-voyage.js): word {k: 'guard'} to stand beside those at home, or {k: 'war', side: the town
     they march with, with: the trip of the others}, and then they wait for each other and go in together (js/49-war.js). */
  function warTie(id) { return G.warsNow().filter(function (q) { return q.war.id === id; })[0] || null; }
  function helpers(w, id) { return ((w.with || {})[id]) || []; }
  function mainOf(w, c) { var k, l; for (k in w.with) { l = w.with[k].filter(function (q) { return q.town === c.id && (q.how === 'band' || q.how === 'food'); })[0]; if (l) return { id: +k, q: l }; } return null; }
  /* What a town has to do with a war that is going on, or null: {tie, war, main: the town it is about on this side, foe, how: 'main' | 'band' | 'food'}. */
  G.warFor = function (t) {
    var l = G.warsNow ? G.warsNow() : [], i, q, m; for (i = 0; i < l.length; i++) { q = l[i]; if (q.a === t.id || q.b === t.id) return { tie: q, war: q.war, main: t, foe: town(q.a === t.id ? q.b : q.a), how: 'main' }; m = mainOf(q.war, t); if (m) return { tie: q, war: q.war, main: town(m.id), foe: town(q.a === m.id ? q.b : q.a), how: m.q.how }; } return null;
  };
  /* Does it stay at words between these two? In one country, unless a town wants to leave it, and among those who have promised to stand together. */
  G.keepsPeace = function (tie) { var a = town(tie.a), b = town(tie.b); return (G.oneCountry(a, b) && !(tie.row && tie.row.id === 'free')) || !!bound(a, b); };
  /* How much somebody who thinks about fighting o has to count with others: below 0 if o has friends, a little above if t has. */
  G.weighFriends = function (t, o) {
    var mine = 0, theirs = 0; G.S.towns.forEach(function (c) { if (c === t || c === o) return; if (G.oneCountry(c, o) || bound(c, o)) theirs++; else if (K.has(tieOf(c, o), 'help')) theirs += 0.4; if (G.oneCountry(c, t)) mine++; else if (bound(c, t)) mine += 0.7; });
    return Math.min(0.24, mine * 0.06) - Math.min(0.42, theirs * 0.11);
  };
  var ASKS = {
    d: ['{o} sent word to its friends that same night.', 'Somebody ran from {o} to everybody who had ever promised anything.', '{o} counted its friends by the fire, and then sent for them.'],
    a: ['{o} did not want to go alone, and asked around.', '{o} asked who would come along.', 'Word went out from {o} that there would be a march.']
  }, COMES = {
    d: ['{c} is sending people with {arms}.', '{c} did not read the letter to the end. They are packing already.', '{c} says that whoever comes for {o} will find somebody from {c} in the doorway as well.'],
    a: ['{c} will march with them.', '{c} is coming along, and will ask what it is about when there is time.', '{c} is with them. A promise is a promise, they said, and sighed.']
  }, FEEDS = ['{c} is sending bread, and nobody to carry a spear.', '{c} will not fight, but it will cook. A cart is on the way.', '{c} is sending food for as many as there are, and hopes that it is the same number coming back.'];
  var EXCUSE = {
    few: ['{c} counted its people twice, and has nobody to spare.', '{c} would come, but there would be nobody left to milk the goats.', '{c} is small, and sorry about it.'], far: ['{c} does not know a way there.', '{c} looked at the map for a long time. There is no road.', 'From {c} nobody has ever found the way.'],
    kin: ['Half of {c} has cousins in {foe}.', 'In {c} somebody\u2019s sister lives in {foe}, and somebody\u2019s sister is reason enough.', '{c} has too many grandchildren in {foe}.'], both: ['{c} is a friend of both sides, and told both of them so.', '{c} has shaken hands with both of them, and would like to keep its hands.', '{c} likes {foe} as well, and stays out of it.'],
    winter: ['{c} asked whether it could wait until spring.', '{c} is snowed in, or says so.', 'In {c} nobody goes farther than the woodpile before spring.'], tired: ['{c} still has empty chairs from its last war.', '{c} is tired of wars, and has reasons.', '{c} has only just stopped limping.'],
    peace: ['{c} does not fight. It said so kindly, and at some length.', '{c} sent back the letter with one word underlined: why.', '{c} offered to come and talk to both of them, for as long as it takes.'], law: ['In {c} there is a law that war comes last, and nobody there thinks that they have come to last yet.', '{c} got out its book of laws, and then stayed at home.', 'In {c} nearly everybody has to say yes to a war, and nearly everybody said no.'],
    hungry: ['{c} does not have enough bread for itself.', 'In {c} they are eating the seed corn. They are sorry.', '{c} is too hungry to be of any use, and said so.'], owed: ['{c} asked where {o} had been when {c} needed somebody.', '{c} remembers an evening on which nobody came from {o}, and stays at home.', '{c} would have come once. Then {o} did not.'],
    cool: ['{c} read the letter, and put it in a drawer.', '{c} wishes them luck.', '{c} has not answered.'],
    busy: ['{c} is very sorry. {it}', '{c} would have to ask everybody first, it said, and that takes time.', '{c} said that this is between the two of them.']
  };
  function kin(c, foe) { return K.adults(c).filter(function (p) { return p.kids.concat([p.mom, p.dad, p.mate]).some(function (id) { var q = person(id); return q && q.town === foe.id; }); }).length / Math.max(1, K.adults(c).length); }
  function pantry(c) { var n = 0, k, it; for (k in c.stock) { it = G.item(k); if (it && it.food) n += it.food * c.stock[k]; } return n; }
  function cannot(c, to) { return K.war.size(c) < 8 || K.war.volunteers(c).length < 3 ? 'few' : seasonAt(c) === 3 ? 'winter' : !G.roadTo(c, to) ? 'far' : null; }
  /* What a town answers when it is asked. {how, why, told} */
  function answer(c, o, foe, tie, why, attack) {
    var w = tie.war, a = G.tie(c, o), b = G.tie(c, foe), seat = speaker(c), told, s, v, family = kin(c, foe), hungry, mood, by = G.standsBy ? G.standsBy(c, o, foe, why, attack) : 0, last = G.S.wars.filter(function (q) { return (q.a === c.id || q.b === c.id) && G.since(q.until) < 4 && q.fights; }).length, k;
    if (by === null) return { how: 'sorry', why: 'both' };                      // it has promised to stay out of it
    if (G.oneCountry(c, foe) || (why !== 'realm' && (bound(c, foe) || (why !== 'bloc' && b.warmth > a.warmth - 6 && b.warmth > 58)))) return { how: 'sorry', why: 'both' };
    told = why === 'realm' && !!K.ALONE[mind(seat).kind] && seat !== c; mood = c.belong ? c.belong.mood : 60; hungry = inTown(c, function () { return G.comfort(); }).food < 42;
    s = { realm: 0.2, bloc: 0.27, help: attack ? -0.3 : 0.1, friend: -0.05 }[why] + by + (told ? 0.35 : 0) + (why === 'realm' ? (mood - 52) / 120 : 0) + (a.warmth - 52) / 110 - (b.warmth - 42) / 125 - family * 0.9 - last * 0.35 + (a.stood && a.stood.by === o.id ? 0.3 : 0) - (a.broke && a.broke.by === o.id ? 0.55 * fade(a.broke.tick, 20) : 0) - (G.law('last', c) ? (attack ? 0.45 : 0.15) : 0) - (hungry ? 0.3 : 0);
    v = ask(c, function (p) { return (G.standsBehind(p, { it: attack ? { peace: -0.7, own: -0.3 } : { own: -0.6, open: 0.3, peace: -0.2 }, want: 'safe', by: K.headOf(o) }) - 0.5) * 1.3 + s - (attack ? G.idealsOf(p).peace / 210 : 0) + G.range(-0.16, 0.16); });
    if (told && s > -0.2) v.ok = true; k = cannot(c, attack ? foe : o); if (v.ok && !k) return { how: 'band', why: why, told: told };
    if ((v.ok || (!attack && v.yes * 2 >= v.no && s > -0.1)) && !hungry && pantry(c) > pop(c) * 45 && G.roadTo(c, o)) return { how: 'food', why: why };
    return { how: 'sorry', why: v.ok ? k : a.broke && a.broke.by === o.id ? 'owed' : family > 0.18 ? 'kin' : last ? 'tired' : hungry ? 'hungry' : G.law('last', c) ? 'law' : a.warmth < 50 ? 'cool' : mind(c).v.peace > 12 ? 'peace' : k || 'busy', chose: !(v.ok && k) };
  }
  function calls(tie, o, foe, attack) {
    var S = G.S, w = tie.war, list = [], words = [], leaving = tie.row && tie.row.n && tie.row.n.realm, l = [], text, coming, b, friends;
    S.towns.forEach(function (c) {
      var why, q = tieOf(c, o); if (c === o || c === foe || (c.under && c.under.to !== o.id) || pop(c) < 4 || (q && (q.war || q.closed))) return;
      if (leaving && c.realm === leaving) { if (!c.belong || (o.id === tie.row.n.from ? c.belong.mood > 34 : c.belong.mood < 58)) return; why = 'realm'; }      // somebody wants to go: only those take a side who feel strongly about it
      else why = G.oneCountry(c, o) ? 'realm' : bound(c, o) ? 'bloc' : !attack && q && K.has(q, 'help') ? 'help' : !attack && q && q.warmth > 78 ? 'friend' : null;
      if (why) l.push([why === 'realm' || why === 'bloc' ? 200 + q.warmth : q.warmth, c, why]);
    });
    l.sort(function (x, y) { return y[0] - x[0]; }); l = l.filter(function (q, i) { return q[0] >= 200 || i < 3; }); if (!l.length) return;
    l.forEach(function (q) {
      var c = q[1], can = leaving && cannot(c, attack ? foe : o), r = !leaving || c.realm !== leaving ? answer(c, o, foe, tie, q[2], attack) : can ? { how: pantry(c) > pop(c) * 45 && can !== 'far' ? 'food' : 'sorry', why: can, chose: false } : { how: 'band', why: 'realm' }, e = { town: c.id, how: r.how, why: q[2], since: S.tick }, t = G.tie(c, o), x = { c: low(c.name), o: low(o.name), foe: low(foe.name), arms: K.war.armsWord(c), it: ['Everybody is out in the fields, sowing.', 'It is the hay.', 'It is the harvest.', 'It is the snow.'][seasonAt(c)] };
      if (r.how === 'band' && !attack && !send(c, o, { k: 'guard', war: w.id, side: o.id })) { r.how = e.how = 'food'; r.why = 'few'; r.chose = false; } if (r.how === 'food' && !cart(c, o)) { r.how = e.how = 'sorry'; r.chose = false; } if (r.how === 'sorry') e.words = r.why = EXCUSE[r.why] ? r.why : 'few';
      list.push(e); [w.tired, w.lost, w.hurt].forEach(function (m) { if (r.how !== 'sorry' && !(m[c.id] > 0)) m[c.id] = 0; }); if (r.told && r.how === 'band' && c.belong) c.belong.sent = S.tick;
      words.push([r.how === 'band' ? 0 : r.how === 'food' ? 1 : 2, fill(r.how === 'band' ? one('comes' + (attack ? 'a' : 'd'), COMES[attack ? 'a' : 'd']) : r.how === 'food' ? one('feeds', FEEDS) : one('sorry' + r.why, EXCUSE[r.why]), x)]);
      if (r.how === 'sorry') { if (!attack && r.chose !== false && q[2] !== 'friend') { t.broke = { by: c.id, tick: S.tick, war: w.name }; K.warm(t, -9); b = bound(c, o); if (b && G.chance(0.55)) dissolve(b, 'broken', null, c); } }
      else { K.warm(t, r.how === 'band' ? 8 : 5); if (!attack) t.stood = { by: c.id, tick: S.tick, war: w.name }; if (r.how === 'band') K.warm(G.tie(c, foe), -14); }
    });
    w.with = w.with || {}; w.with[o.id] = list; coming = list.filter(function (e) { return e.how !== 'sorry'; });
    if (!attack && o.belong) { friends = list.filter(function (e) { return e.why === 'realm'; }); if (friends.some(function (e) { return e.how !== 'sorry'; })) o.belong.helped = S.tick; else if (friends.length) o.belong.alone = S.tick; }
    if (coming.length) w.tired[o.id] = Math.max(0, (w.tired[o.id] || 0) - 4 * coming.length);
    text = fill(one('asks' + (attack ? 'a' : 'd'), ASKS[attack ? 'a' : 'd']), { o: low(o.name) }) + ' ' + words.sort(function (x, y) { return x[0] - y[0]; }).slice(0, 5).map(function (q) { return q[1]; }).join(' ');
    G.log('war', G.cap(text), { who: [], big: coming.length > 0 }); G.emit('war', { tie: tie, what: 'friends', by: o, who: coming.map(function (e) { return e.town; }) });
    /* Whoever comes without ever having promised it has promised it now. */
    friends = coming.filter(function (e) { return e.how === 'band'; }).map(function (e) { return speaker(town(e.town)); }).filter(function (c, i, all) { return all.indexOf(c) === i && c !== speaker(o) && !bound(c, o); }); if (friends.length && !leaving) pledge([speaker(o)].concat(friends), { k: 'war', id: w.id }, foe);
    if (list.some(function (e) { return e.how === 'band'; }) && helpers(w, foe.id).some(function (e) { return e.how === 'band'; }) && !w.wide) {
      w.wide = true; G.log('war', G.cap(fill(leaving ? WIDE[1] : one('wide', WIDE), { w: w.name, x: count(1 + helpers(w, o.id).filter(isIn).length), y: count(1 + helpers(w, foe.id).filter(isIn).length) })), { who: [], big: true });
    }
  }
  function isIn(e) { return e.how === 'band' || e.how === 'food'; }
  var WIDE = ['{w} has grown. There are {x} towns on one side of it now and {y} on the other, and most of them could not say what it is about.', 'It is not a war of two towns anymore. Friends have come, and friends of friends: {x} on one side, {y} on the other. Whoever began it has stopped talking about how.', 'There are {x} towns on one side now and {y} on the other. {w} has become too large for anybody to call it off alone.'];
  function send(c, to, word) {
    var b = K.war.band(c), t, arms; if (b.crew.length < 3) return null; t = G.sendBand(c, to, b.crew, word); if (!t) return null;
    if (G.muster && G.muster(t, c)) return t; arms = K.war.equip(c, b.crew); t.arms = arms; b.crew.forEach(function (p) { p.armed = arms[p.id]; }); return t;
  }
  function cart(c, o) {                                                      // food, as in a hungry winter
    var n = {}, t, k; ['grain', 'nut', 'fruit', 'bread', 'cheese', 'roast'].forEach(function (f) { var m = Math.floor((c.stock[f] || 0) * 0.25); if (m > 4) n[f] = Math.min(30, m); }); if (!Object.keys(n).length) return null;
    t = G.sendEnvoy(c, o, { k: 'aid' }); if (!t) return null; for (k in n) { c.stock[k] -= n[k]; t.cargo[k] = n[k]; } t.title = namesOf(crewOf(t)) + ' with a cart of food'; return t;
  }
  function friend(t) { return !!(t && t.why === 'war' && t.word && (t.word.k === 'guard' || (t.word.side && t.word.side !== t.home))); }
  function crews(war, k) { return G.S.trips.filter(function (t) { return friend(t) && t.word.war === war && t.word.k === k; }); }

  /* They have left. js/49-war.js asks. */
  var OFF = { guard: ['{who} took their {arms} and left {c}, to stand beside the people of {o}.', '{who} left {c} to help {o}. Somebody asked what {o} had ever done for {c}. Nobody answered, and nobody stayed.', '{who} set out from {c} for {o}, with {arms} and a pot. The pot was {p}\u2019s idea.'], war: ['{who} left {c} as well, to march beside the people of {o}.', 'From {c} {who} set out with {arms}. None of them has ever seen {foe}.', '{who} of {c} went along with {o}, because it had been promised.'] };
  G.friendsLeave = function (t) {
    var tie, c, o, crew; if (!friend(t)) return false; tie = warTie(t.word.war); c = town(t.home); o = town(t.word.side); crew = crewOf(t); if (!tie || !o || !crew.length) return true;
    G.log('war', G.cap(fill(one('off' + t.word.k, OFF[t.word.k]), { who: namesOf(crew), c: low(c.name), o: low(o.name), foe: low(town(t.to).name), arms: K.war.plural(crew[0].armed ? crew[0].armed.w : 'stick'), p: G.pick(crew).name })), { who: t.crew });
    G.emit('war', { tie: tie, trip: t, what: 'march', friend: true }); return true;
  };
  /* The end of the way. True: they are not to go in, or not yet. */
  var STAND = ['{who} of {c} stand in front of the doors of {o} now. The children have already learned their names.', 'They heard feet in {o} in the evening, and reached for the {arms}. It was {who} from {c}, who had come to help.', '{who} came from {c} to {o} and asked where they could be useful. Somebody gave them soup first.'],
    LATE = ['{who} came from {c} to stand beside {o}, and found everybody asleep. The war had been over for a while. They stayed for breakfast.', '{who} had come all the way from {c} to help {o}. It was over. Nobody minded that they were late, least of all {who}.', 'The people of {o} saw {who} of {c} come up the road, ready for anything, and waved. It had been over for days.'];
  G.holdBand = function (t) {
    var S = G.S, w = t.word, tie, c, o, crew, m, f; if (!w || w.k === 'truce') return false; tie = warTie(w.war);
    if (w.k === 'guard') {
      c = town(t.home); o = town(t.to); t.wait = false; t.st = 'stay'; G.landIn(t, o); crew = crewOf(t); crew.forEach(function (p) { p.guest = t.id; }); t.here = S.tick;
      if (!tie) { crew.forEach(function (p) { p.armed = undefined; }); t.until = S.tick + Math.round(DAY * 0.6); G.log('peace', G.cap(fill(one('late', LATE), { who: namesOf(crew), c: low(c.name), o: low(o.name) })), { who: t.crew }); return true; }
      t.until = S.tick + DAY * 60; tie.war.tired[o.id] = Math.max(0, (tie.war.tired[o.id] || 0) - 6);
      G.log('war', G.cap(fill(one('stand', STAND), { who: namesOf(crew), c: low(c.name), o: low(o.name), arms: K.war.armsWord(o) })), { who: t.crew });
      m = G.fightIn(o); f = m && m.why === 'war' && m.word && m.word.war === w.war && m.fight; if (f && !f.over) guard(t, f, o); return true;                    // right in the middle of it
    }
    if (friend(t)) {
      if (!tie) return false;                                                 // it is over, and nobody had told them
      m = G.trip(w.with); if (m && m.st === 'stay' && m.to === t.to && m.fight && !m.fight.over && G.darkness() < 0.35) { inFight(t, m); return true; }
      if (m && (m.st === 'gather' || m.st === 'out')) { t.wait = true; return true; } turn(t); return true;
    }
    if (tie && t.st === 'out' && S.trips.some(function (q) { return friend(q) && q.word.with === t.id && !q.wait && (q.st === 'gather' || q.st === 'out'); })) { if (t.came === undefined) t.came = S.tick; if (S.tick - t.came < DAY * Math.max(1, 3.5 / (G.tripDays ? G.tripDays() : 1))) { t.wait = true; return true; } }
    return false;
  };
  function turn(t) { t.wait = false; t.st = 'stay'; t.until = G.S.tick; t.for = t.to; t.to = null; }                 // nobody goes in alone. They turn around where they stand
  function walkIn(t, place) { t.wait = false; t.st = 'stay'; t.until = G.S.tick + DAY * 20; G.landIn(t, place); var l = crewOf(t); l.forEach(function (p) { p.guest = t.id; if (!p.armed) p.armed = (t.arms || {})[p.id] || { w: 'stick', s: 0, h: 0, p: 0.5 }; }); return l; }
  G.friendsJoin = function (t, place) { return G.S.trips.filter(function (q) { return friend(q) && q.wait && q.to === t.to && q.word.with === t.id; }).reduce(function (l, q) { return l.concat(walkIn(q, place)); }, []); };
  function inFight(t, m) { var f = m.fight; walkIn(t, town(m.to)).forEach(function (p) { f.a.push(p.id); f.arms[p.id] = p.armed; f.hp[p.id] = Math.round(70 + p.trait.hardy * 24 + (p.armed.h ? 10 : 0)); }); }
  /* Whoever stands guard here stands in front of the doors as well. */
  function guard(t, f, o) {
    return crewOf(t).filter(function (p) { return p.town === o.id && !p.at && !p.leaving && !p.sick && f.d.indexOf(p.id) < 0; }).map(function (p) {
      G.release(p); p.pose = 'stand'; p.armed = f.arms[p.id] = p.armed || (t.arms || {})[p.id] || { w: 'stick', s: 0, h: 0, p: 0.5 }; f.d.push(p.id); f.hp[p.id] = Math.round(76 + p.trait.hardy * 24 + (p.armed.h ? 10 : 0)); p.say = { icon: 'ui_war', until: G.soon(40), kind: 'say' }; return p;
    });
  }
  G.friendsGuard = function (t, f) { var tie = warTie(t.word && t.word.war), o = town(t.to); return !tie ? [] : crews(tie.war.id, 'guard').filter(function (q) { return q.to === t.to && q.st === 'stay'; }).reduce(function (l, q) { return l.concat(guard(q, f, o)); }, []); };
  /* The town somebody comes from who is here to help, or null. */
  G.friendsHome = function (p) { var t = p.guest && G.trip(p.guest); return friend(t) ? town(t.home) : null; };
  /* Who stood beside whom, in one sentence after the others. */
  var BESIDE2 = { a: ['{who} had come along from {c}.', 'Beside them stood {who} of {c}, who had promised to.', '{n} of those who came over the hill {were} from {c}.'], d: ['{who} of {c} stood in front of the doors with them.', '{n} of those who stood in front of the doors had come from {c} to help.', 'Beside the people of {b} stood {who}, from {c}.'] };
  G.friendsWords = function (t) {
    var f = t.fight, out = '', by = {}; if (!f) return ''; ['a', 'd'].forEach(function (s) { f[s].forEach(function (id) { var p = person(id), q = p && p.guest && G.trip(p.guest), c = friend(q) ? q.home : null; if (c) (by[s + c] = by[s + c] || { s: s, c: town(c), l: [] }).l.push(p); }); });
    Object.keys(by).slice(0, 3).forEach(function (k) { var q = by[k]; out += ' ' + fill(one('beside' + q.s, BESIDE2[q.s]), { who: namesOf(q.l), n: G.cap(count(q.l.length)), were: q.l.length === 1 ? 'was' : 'were', c: low(q.c.name), b: low(town(t.to).name) }); }); return out;
  };
  /* A band of friends is home again. */
  var RETURN = ['{who} came home to {c}, without {dead}. It had not even been their quarrel.', '{who} came back to {c} without {dead}. Somebody from {o} came along to say it, and did not know how.', 'In {c} they set out one bowl too many tonight. {dead} did not come back from {o}.'], BACK = ['{who} are home in {c} again. {o} had given them so much bread that they had to throw some of it to the birds.', '{who} came home to {c}, and slept for two days.', '{who} are back in {c}, all of them. They do not say much about it, except that the people of {o} cook well.'];
  G.friendsBack = function (t) {
    var c, o, crew, dead; if (!friend(t)) return false; c = town(t.home); o = town(t.word.side); crew = crewOf(t); dead = t.dead || []; if (!crew.length) return true;
    if (dead.length || t.stood) G.log('war', G.cap(fill(one(dead.length ? 'return' : 'back', dead.length ? RETURN : BACK), { who: namesOf(crew), c: low(c.name), o: o ? low(o.name) : 'there', dead: G.list(dead) })), { who: t.crew });
    G.emit('war', { trip: t, tie: o ? G.tie(c, o) : null, what: 'home', friend: true }); return true;
  };
  function go(t) { if (t.st === 'stay' && t.until > G.S.tick + 20) t.until = G.S.tick + Math.round(DAY * G.range(0.1, 0.4)); }
  G.on('war', function (e) {
    if (e.friend) return;
    if (e.what === 'march' && e.trip && e.tie && e.tie.war) along(e.tie, e.trip); else if (e.what === 'fought' && e.trip) counted(e); else if (e.what === 'peace') { after(e); parties(); } else if (e.what === 'free') { released(e); parties(); }
  });
  /* Those who have said that they would come along set out at the same time. */
  function along(tie, trip) {
    var w = tie.war, foe = town(trip.to); helpers(w, trip.home).forEach(function (e) {
      var c = town(e.town); if (e.how !== 'band' || !c || (w.tired[c.id] || 0) > 70 || (e.sent || 0) > 2 || G.S.trips.some(function (t) { return friend(t) && t.home === c.id; })) return;
      if (send(c, foe, { k: 'war', war: w.id, side: trip.home, with: trip.id })) e.sent = (e.sent || 0) + 1;
    });
  }
  /* What a fight does to those who only came to help. */
  function counted(e) {
    var t = e.trip, f = t.fight, w = e.tie.war; if (!w) return;
    G.S.trips.forEach(function (q) {
      var c, side, l, dead, k, m, left, town2; if (!friend(q) || q.st !== 'stay' || q.word.war !== w.id) return; side = q.crew.some(function (id) { return f.a.indexOf(id) >= 0; }) ? 'a' : q.crew.some(function (id) { return f.d.indexOf(id) >= 0; }) ? 'd' : null; if (!side) return;
      c = town(q.home); q.stood = (q.stood || 0) + 1; dead = f.dead.filter(function (d) { return q.crew.indexOf(d.id) >= 0; }); q.dead = (q.dead || []).concat(dead.map(function (d) { return d.name; })); K.war.tire(w, c, 8 + dead.length * 24 + (f.won === side ? 0 : 7));
      if (side === 'd') { crewOf(q).forEach(function (p) { if (q.arms && q.arms[p.id]) p.armed = q.arms[p.id]; }); return; }
      q.until = t.until; if (f.won !== 'a') return; town2 = town(t.to); left = 7 * crewOf(q).length;                                 // whoever helped to carry gets something to carry home
      for (k in town2.stock) { l = G.item(k); m = l && l.food ? Math.min(left, 9, Math.floor(town2.stock[k] * 0.2)) : 0; if (m < 2) continue; town2.stock[k] -= m; q.cargo[k] = (q.cargo[k] || 0) + m; left -= m; if (left < 2) break; }
    });
  }
  /* It is over for them as well. */
  var ENOUGH = ['{c} has had enough of {w}, and called its people home. It wished {o} good luck, and meant it.', 'In {c} they are tired to the bone, and wrote to {o} that they could not go on. {o} wrote back that they had already done more than anybody else.', '{c} is too tired to help {o} any longer. Nobody in {o} said a bad word about it.'];
  function after(e) {
    var S = G.S, w = S.wars[S.wars.length - 1], tie = e.tie, a = town(tie.a), b = town(tie.b), r, loser, l; if (!w || w.name !== e.name || !a || !b) return;
    S.trips.forEach(function (t) { if (friend(t) && t.word.war === w.id) { if (t.st === 'stay') { crewOf(t).forEach(function (p) { if (!p.act || p.act.type !== 'fight') p.armed = undefined; }); go(t); } } });
    [a, b].forEach(function (o) {
      var foe = o === a ? b : a; ((w.with || {})[o.id] || []).forEach(function (x) { var c = town(x.town), q; if (!c || x.how === 'sorry') return; q = G.tie(c, foe); if (!G.oneCountry(c, foe)) q.warmth = Math.round(G.clamp(q.warmth, 16, x.how === 'band' ? 40 : 52) * 10) / 10; K.warm(G.tie(c, o), 7); S.people.forEach(function (p) { if (p.town === c.id && !p.guest) p.need.joy = Math.min(100, p.need.joy + 10); }); });
    });
    /* A town that is beaten does not belong to its old country anymore, and one that only wanted to leave is free or is not. */
    r = G.realmOf(a); loser = e.won ? (e.won === a ? b : a) : null;
    if (r && r === G.realmOf(b)) {
      l = a.belong && a.belong.refused !== undefined ? a : b.belong && b.belong.refused !== undefined ? b : null; if (!l) return;
      if (loser === l) { l.belong.how = 'won'; l.belong.since = S.tick; l.belong.mood = Math.min(l.belong.mood, 24); delete l.belong.refused; delete l.belong.low; tell('realm', r, fill(one('held', HELD), { t: low(l.name), r: r.name, s: low(town(r.seat).name) }), []); return; }
      if (l.under) l.under = null; tell('realm', r, fill(one('freed', FREED), { t: low(l.name), r: r.name, s: low(town(r.seat).name), w: w.name }), [], true); out(r, l); S.realmNext = Math.max(S.realmNext || 0, G.inYears(2)); return;
    }
    r = loser && G.realmOf(loser); if (r) { tell('realm', r, fill(one('lost', LOST), { t: low(loser.name), r: r.name, a: low(e.won.name) }), [], true); out(r, loser); }
  }
  var HELD = ['{t} is still a part of {r}. In {s} they say so often, and loudly. In {t} nobody says anything.', '{t} stays in {r}. The flag was put back up by people who are not from there.', 'So {t} has not left {r}. It has only stopped singing along.'],
    FREED = ['{t} does not belong to {r} anymore. It cost more than anybody had written down beforehand.', '{r} is smaller now by one town. In {t} they rang whatever could be rung, and then it was very quiet.', '{t} has left {r}. In {s} they have taken the chair away, and look at the place where it was.'],
    LOST = ['{t} is not a part of {r} anymore. {a} decides there now.', '{r} has lost {t} to {a}. On the map of {r} they have not rubbed it out. They have only stopped pointing at it.', 'Whoever goes from {r} to {t} now needs a reason, and {a} asks for it.'];
  /* A town that another one had decided for is let go: js/49-war.js. If both are in one country, it leaves that as well. */
  function released(e) { var t = e.town, r = t && G.realmOf(t), tie = e.tie; if (r && tie && G.oneCountry(town(tie.a), town(tie.b)) && r.seat !== t.id) { tell('realm', r, fill(one('gone', GONE), { t: low(t.name), r: r.name }), []); out(r, t); } }
  /* Every morning of a war: who has been asked, who has had enough, and who may go home. */
  function wars() {
    var S = G.S;
    G.warsNow().forEach(function (tie) {
      var w = tie.war, a = town(tie.a), b = town(tie.b), by = w.by === tie.a ? a : b, o = by === a ? b : a; if (!a || !b) return;
      if (w.asked === undefined) { w.asked = S.tick; calls(tie, o, by, false); if (tie.war) calls(tie, by, o, true); return; }
      [[a, b], [b, a]].forEach(function (s) {
        helpers(w, s[0].id).forEach(function (e) {
          var c = town(e.town), q; if (!c || !isIn(e)) return; K.war.tire(w, c, e.how === 'band' ? 0.5 : 0.12); q = tieOf(c, s[1]); if (q) q.next = Math.max(q.next || 0, S.tick + DAY * 2);       // nobody trades with them now
          if (e.how === 'band' && w.tired[c.id] > 62) w.tired[s[0].id] = Math.round((w.tired[s[0].id] + 0.4) * 10) / 10;
          if (e.how === 'band' && w.tired[c.id] > 84 && !S.trips.some(function (t) { return friend(t) && t.home === c.id && t.st !== 'stay'; })) { e.how = 'home'; S.trips.forEach(function (t) { if (friend(t) && t.home === c.id && t.word.k === 'guard') go(t); }); G.log('war', G.cap(fill(one('enough', ENOUGH), { c: low(c.name), o: low(s[0].name), w: w.name })), { who: [], big: false }); }
        });
      });
      crews(w.id, 'guard').forEach(function (t) { if (t.st === 'stay' && (S.tick - (t.here || t.since) > DAY * 14 || G.town(t.home) !== town(t.home))) go(t); });
    });
    S.trips.forEach(function (t) { if (friend(t) && t.st === 'stay' && t.to && !warTie(t.word.war)) go(t); });               // the war is over, and they are still sitting there
  }

  /* ================================================================ the heads of two countries meet halfway and eat something terrible */
  var MEALS = ['{x} of {a} and {y} of {b} met halfway, beside a stone that nobody had ever noticed. One had brought {f}, the other {g}, and somebody put both in one pot. They ate all of it, and called it interesting.', '{x} and {y}, who decide in {a} and in {b}, walked toward each other until they met. Supper was {f}. It had been a long way for the {f}. Neither of them said anything about it, and that is how they found out that they like each other.',
    'Halfway between {a} and {b}, {x} and {y} shared {f} that had been carried through three days of rain. After that they agreed on several things very quickly.', '{x} had practiced a sentence in honor of {b}, and {y} one in honor of {a}. When it was time, both had their mouths full of {g}. It went well.', 'The cooks of {a} and {b} had both wanted to do something special. {x} and {y} looked at it together for a while. {x} took the first bite, for peace.'];
  var WAITS = ['{x} of {a} waited halfway for somebody from {b}, and in the end ate both portions. It turned out that there are two stones that look like halfway.', '{x} walked half of the way to {b} and sat there for days with a pot of {f}. Nobody came. The pot is still talked about in {a}.', '{x} of {a} and the people of {b} had agreed on a day, but not on which one. {x} fed the {f} to the birds. The birds did not want it.'];
  function food(t, not) { var l = Object.keys(G.INV).filter(function (k) { return G.INV[k].kind === 'food' && knows(t, k); }).concat(['fish', 'root', 'mushroom', 'egg'].filter(function (k) { return G.S.found[k]; })), k; l = l.filter(function (q) { return q !== not; }); k = l.length ? G.pick(l) : 'nut'; return k; }
  function able(p) { return p && !p.at && !p.leaving && !p.guest && !p.sick && !p.preg && G.age(p) < 74 && p.need.food > 25; }
  function party(t) { var h = K.headOf(t), m; if (!able(h)) return null; m = K.adults(t).filter(function (p) { return p !== h && able(p) && G.age(p) >= 18 && !p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 4; }); }); return m.length > 2 ? [h, G.pick(m)] : null; }
  function tables() {
    var S = G.S, l = realms(), out = S.trips.filter(function (t) { return t.word && t.word.k === 'half'; }), a, b, two, q, x, y, f, g, o;
    out.forEach(function (t) {
      if (t.st !== 'stay' || t.ate) return; two = out.filter(function (u) { return u !== t && u.word.id === t.word.id; })[0]; a = town(t.home); b = town(t.word.to); x = crewOf(t)[0]; if (!a || !b || !x) return;
      if (two && two.st === 'stay' && !two.ate && crewOf(two)[0]) {
        y = crewOf(two)[0]; t.ate = two.ate = true; t.until = two.until = S.tick + Math.round(DAY * 0.3); f = food(a); g = food(b, f); q = G.tie(a, b); o = { x: x.name, y: y.name, a: called(a), b: called(b), f: lower(G.nameOf(f, 2)), g: lower(G.nameOf(g, 2)) };
        o = G.cap(fill(one('meals', MEALS), o)); tell('realm', G.realmOf(a), o, [x.id, y.id]); if (G.realmOf(b)) keep(G.realmOf(b), o); q.table = S.tick; K.warm(q, 9); G.bond(x, y, 16); [x, y].forEach(function (p) { p.need.joy = Math.min(100, p.need.joy + 12); G.sway(p, 'open', 3); });
        if (q.row && !q.closed && G.chance(0.5)) K.settled(q, one('aftermeal', ['After a meal like that nobody wants to quarrel anymore.', 'It is hard to be angry with somebody who has eaten the same thing.', 'Over the last of it they noticed that there was also a quarrel, and that neither of them wanted it back.']));
      } else if (!two || two.st === 'back' || S.tick > t.until - DAY * 0.6) { t.ate = true; t.until = S.tick + 30; f = food(a); tell('realm', G.realmOf(a), fill(one('waits', WAITS), { x: x.name, a: called(a), b: called(b), f: lower(G.nameOf(f, 2)) }), [x.id]); }
    });
    if (out.length || !l.length || G.cal() < (S.tableNext || 0) || !G.rare(0.02)) return;
    q = []; sides().forEach(function (t, i, all) { all.slice(i + 1).forEach(function (u) { var e = tieOf(t, u); if (e && !e.closed && !e.war && (G.realmOf(t) || G.realmOf(u)) && (G.realmOf(t) && G.realmOf(u) || (G.placeRank(t) !== 'village' && G.placeRank(u) !== 'village')) && G.since(e.table === undefined ? -1e9 : e.table) > 6) q.push([t, u]); }); });
    if (!q.length) return; q = G.pick(q); if (seasonAt(q[0]) === 3 || seasonAt(q[1]) === 3) return; a = party(q[0]); b = party(q[1]); S.tableNext = G.inYears(a && b ? 3 : 0.6); if (!a || !b) return; o = G.id(); two = G.sendHalf(q[0], q[1], a, b, { k: 'half', id: o }); if (!two) return;
    two.forEach(function (t, i) { t.title = namesOf(crewOf(t)) + ' on the way to a meal halfway to ' + low(q[1 - i].name); });
  }
  /* What they are doing, for the panels: js/48-voyage.js. */
  G.bandDoing = function (t) {
    var w = t.word, o; if (!w) return null; if (w.k === 'half') { o = town(w.to); return t.st === 'gather' ? null : t.st === 'back' ? null : t.st === 'stay' ? (t.ate ? 'Eating what the others have brought.' : 'Sitting beside the road, waiting for the others with a covered pot.') : 'On the way to meet somebody from ' + (o ? low(o.name) : 'far away') + ' halfway.'; }
    if (!friend(t)) return t.why === 'war' && t.wait && t.came !== undefined && G.darkness() < 0.35 ? 'Waiting outside for the friends who are still on the road.' : null; o = town(w.side); if (!o) return null;
    if (t.st === 'stay' && t.to && w.k !== 'guard' && !t.stood) return 'Fighting at ' + low(G.town(t.to).name) + ', beside the people of ' + low(o.name) + '.';
    return t.fight || (t.st === 'stay' && w.k !== 'guard') ? null : t.wait ? 'Waiting for the people of ' + low(o.name) + ' before they go in.' : t.st === 'gather' ? 'Gathering, to help ' + low(o.name) + '.' : t.st === 'out' ? (t.camp ? 'Awake around a small fire.' : w.k === 'guard' ? 'On the way to help ' + low(o.name) + '.' : 'On the way to march beside the people of ' + low(o.name) + '.') : t.st === 'stay' && w.k === 'guard' ? 'Standing guard in ' + low(o.name) + '.' : null;
  };

  /* ================================================================ words that somebody carries over: js/49-laws.js, G.meetTowns */
  G.realmWord = function (trip, host) {
    var w = trip.word, home = town(trip.home), who = person(trip.crew[0]); if (w.k !== 'join' && w.k !== 'leave') return false; minds = null;
    if (home && w.k === 'join') union(home, host, who); else if (home) { if (home.belong && home.belong.asking !== undefined) parting(home, host); } parties(); return true;
  };
  /* Somebody has not stopped talking about it, and now it comes before the town: js/49-persuade.js. c: {by, byName, with: [who else thinks so]}. True if something comes of it. */
  function moved(p, c) { return p.id === c.by ? 2 : (c.with || []).indexOf(p.id) >= 0 ? 0.5 : 0; }
  var URGED = ['{p} had talked about nothing else for so long that it came before {t}: one country with {o}. {said} {q} took the question to {s}.', '{p} stood up in {t} and said that it should be one country, with {o}. {said} {q} set out for {s} the next morning.', 'In {t} they could not hear it anymore, and so they decided it: they will ask {o}, as {p} had wanted all along. {said} {q} went to {s} to do it.'],
    UNMOVED = ['{p} wanted {t} to be one country with {o}. {said}', '{p} brought it before {t}: one country, with {o}. {said}', '{p} had drawn a map without a line between {t} and {o}, and showed it to everybody. {said}'];
  G.askUnion = function (t, o, c) {
    var r = G.realmOf(t), q = G.tie(t, o), s = speaker(o), x, v, trip; minds = null; if (G.oneCountry(t, o)) return true; if (t.under || o.under || q.war || q.closed) return false; x = { p: c.byName, t: low(t.name), o: called(o), s: low(s.name) };
    if (r && r.seat !== t.id) { tell('realm', null, fill(one('notseat', ['{p} wanted {t} to go together with {o}. That is not signed in {t}, they said, but in {w}.', '{p} asked in {t} whether they could not simply belong to {o}. They already belong to {r}, somebody said, and one has only two feet.', 'In {t} {p} spoke for {o}, and spoke well. But {t} is a part of {r}, and what {r} does is decided in {w}.']), Object.assign({ w: low(town(r.seat).name), r: r.name }, x)), [c.by]); return false; }
    v = ask(t, function (p) { return draws(p, t, s, moved(p, c)); }); x.said = said(t, v); if (!v.ok) { tell('realm', null, fill(one('unmoved', UNMOVED), x), [c.by]); return false; }
    trip = G.sendEnvoy(t, s, { k: 'join', x: v.yes, y: v.no }); if (!trip) return false; trip.title = namesOf(crewOf(trip)) + ' with a question'; x.q = namesOf(crewOf(trip)); tell('realm', null, fill(one('urged', URGED), x), [c.by].concat(trip.crew), true); return true;
  };
  G.askLeave = function (t, c) {
    var r = G.realmOf(t), b = t.belong, o = t.under && town(t.under.to), x = { p: c.byName, t: low(t.name) }, q, v, trip; minds = null;
    if (o) {                                                                  // a beaten town that somebody else decides for: js/49-war.js, G.underDaily
      q = G.tie(t, o); if (q.war || q.row) return false; v = ask(t, function (p) { return moved(p, c) + (t.under.sour - 40) / 90 + G.idealsOf(p).free / 220 - G.idealsOf(p).peace / 260 + G.range(-0.25, 0.25); }); x.a = low(o.name); x.said = said(t, v);
      if (!v.ok) { t.under.sour = Math.min(100, t.under.sour + 10); tell('realm', null, fill(one('undersaid', ['{p} said out loud in {t} that they do not have to carry carts to {a} forever. {said} But they have all heard it now.', '{p} asked in {t} how much longer they want to load that cart. {said} It was loaded rather slowly that year.', '{p} wanted {t} to stop carrying carts to {a}. {said} Somebody shut the window, so that nobody from {a} would hear it.']), x), [c.by]); return false; }
      q.row = { id: 'free', text: G.cap(fill(one('underup', ['{t} has carried enough carts to {a}, says {p}, and hardly anybody in {t} says anything against it. It wants to decide for itself again.', 'The cart for {a} is still standing in {t}, and {p} has taken off one of the wheels. {t} wants to decide for itself again.', '{p} said it first, and then all of {t}: not one more cart. It wants to be rid of {a}, and has let {a} know.']), x)), heat: 78, deep: 0.8, since: G.S.tick, n: { a: x.t, b: x.a, from: t.id } }; q.closed = true; q.asked = 0; K.warm(q, -12);
      G.log('row', q.row.text, { who: [c.by], big: true }); G.emit('row', { tie: q }); return true;
    }
    if (!r) return false; x.r = r.name; x.s = low(town(r.seat).name);
    if (!b) { tell('realm', null, fill(one('seatleave', ['{p} wanted {t} to leave {r}. But {r} is decided in {t}, and one cannot very well leave oneself.', 'In {t} {p} spoke against {r} until somebody pointed out that everybody in the room was {r}.', '{p} asked {t} to send a letter to whoever decides in {r}. It would have been delivered to the same table.']), x), [c.by]); return false; }
    if (b.asking !== undefined || b.refused !== undefined || t.under) return false; v = ask(t, function (p) { return moved(p, c) + (44 - b.mood) / 45 + G.idealsOf(p).free / 240 + G.range(-0.25, 0.25); });
    if (!v.ok) { b.mood = Math.max(0, b.mood - 6); tell('realm', r, fill(one('leaveno', ['{p} wants {t} to leave {r}, and has said so to everybody at least twice. ', '{p} had counted everything that {t} has given to {r}, and read it out. ', 'In {t} {p} made a speech against {r}. It was a good one. ']) + one('hush', HUSH), x), [c.by]); return false; }
    b.asking = G.S.tick; trip = G.sendEnvoy(t, town(r.seat), { k: 'leave', realm: r.id }); if (trip) trip.title = namesOf(crewOf(trip)) + ' with a short letter'; x.q = trip ? namesOf(crewOf(trip)) : c.byName;
    tell('realm', r, fill(one('leaveyes', ['{p} had been saying it for so long that the others had begun to say it, too: {t} should decide for itself. ', 'It had begun with {p}. By now hardly anybody in {t} remembers what is so good about belonging to {r}. ', '{p} did not even have to finish the sentence. All of {t} had heard it often enough, and nodded. ']) + one('goes', GOES), x), [c.by].concat(trip ? trip.crew : []), true); return true;
  };
  /* Bread that came in a hungry winter is remembered. */
  G.on('voyage', function (e) { var t = e && e.ship, o; if (!t || e.what !== 'leave' || t.why !== 'envoy' || !t.word || t.word.k !== 'aid') return; o = town(t.to); if (o && o.belong && G.oneCountry(o, town(t.home))) o.belong.helped = G.S.tick; });

  /* ================================================================ once a day, at dawn */
  function tidy() {                                                          // whatever happens to towns, every country has a seat, and every town at most one country
    realms().forEach(function (r) { r.towns = r.towns.filter(function (id) { var t = town(id); return t && t.realm === r.id; }); if (r.towns.length < 2) { end(r, 'one'); return; } if (r.towns.indexOf(r.seat) < 0) sit(r, best(r)); r.ruled = mind(town(r.seat)).kind; r.headName = (K.headOf(town(r.seat)) || {}).name; });
    G.S.towns.forEach(function (t) { var r = G.realmOf(t); if (t.realm && (!r || r.towns.indexOf(t.id) < 0)) { t.realm = null; t.belong = null; } });
  }
  G.on('day', function () {
    var S = G.S; if (!S || !S.towns.length || !S.realms) return; minds = {}; ranks(); flags();
    if (S.towns.length > 1) {
      tidy(); wars(); realms().forEach(function (r) { moods(r); if (crumbles(r)) return; lawForAll(r); seats(r); calms(r); }); realms().forEach(restless);
      taken(); growth(); claims(); treaties(); parties(); promises(); tables(); drift();
    }
    minds = null;
  });
  G.on('loaded', function () { var S = G.S; minds = null; if (!S) return; if (!Array.isArray(S.realms)) S.realms = []; if (!Array.isArray(S.blocs)) S.blocs = []; });
  G._realms = { mind: mind, remember: function (on) { minds = on ? {} : null; }, ask: ask, said: said, give: give, sit: sit, holds: holds, dissolve: dissolve, helpers: helpers, away: away, found: found, enter: enter, out: out, end: end, pledge: pledge, dread: dread, kindred: kindred, feel: feel, parting: parting, union: union };      // for tests
  G.PLEDGING = { pledge: pledge, dissolve: dissolve, sides: sides, good: good, bound: bound, words: PLEDGE };      // for js/49-scarce.js
})();
