/* Garden of Two — the ways people really walk. design/WANDER.md is the contract.
   js/20-world.js finds the shortest way, and nobody walks like that. Everybody sees the land a little differently on every day, steps to the side, stops for a flower, forgets what it was all about,
   and once in a while somebody walks into the fog and comes past the same tree three times.

   Only while days are lived one after the other (S.flow up to 2). When years fly by, every way is the one of js/20-world.js, and nothing in here touches the dice.

   Saved, all plain data:
     p.lost     {since, why: 'fog' | 'snow' | 'night' | 'woods' | 'far' | 'child', went: tiles walked, saw: what they ran after or came past,
                 st: 'sure' (does not know it yet) | 'doubt' | 'back' (knows the way again) | 'with' (somebody has found them), n: how often they have set out in some direction, a, turn: where they are heading
                 and to which side it bends, tree: [x, y], land: 1 if nobody had ever been out there, by: who found them, how: what showed them the way, sent: day on which somebody went to look, on: whose shoulders, at: where they were found}
                js/43-gear.js calls a thing that is missing p.lost as well: {id, t, by, n}. The two are told apart by `why` and `id`. Whoever gets lost keeps the other one in `thing` until they are home.
     p.seek     {who, t, n, home, on}: out to look for somebody      p.posy {who, t}: a flower in the hand, and for whom      p.round: until when they go the long way round      p.sawNew: the last new house they stood in front of
     act.halt   {k, s, t, x, y, w, who}: standing there for a moment, until tick t      act.side: how often they have turned aside on this errand      act.light: what they hold up while walking in the dark
     town.stray how much of it is due. Somebody loses the way when the land is strange, the weather is bad, and this is large           trip.wrong {x, y, told, late}: where travelers come out by mistake
   Event 'lost' {p, what: 'lost' | 'searched' | 'found', by: id or null, town}. The same word with an `id` and without a `what` is js/38-knowing.js: something that nobody here knows anymore. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, TAU = 6.2831853, NONE = [];
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function lived() { return !(G.S.flow > 2); }
  function today() { return Math.floor(G.S.tick / DAY); }
  function known(id) { return !!G.S.known[id]; }
  function fill(s, p, o) {
    var f = p.sex === 'f', w = Object.assign({ p: p.name, he: f ? 'she' : 'he', him: f ? 'her' : 'him', his: f ? 'her' : 'his', self: f ? 'herself' : 'himself' }, o);
    s = s.replace(/\{(\w+)\}/g, function (m, k) { var v = w[k] === undefined ? w[k.charAt(0).toLowerCase() + k.slice(1)] : w[k]; return v === undefined || v === null ? '' : /^[A-Z]/.test(k) ? G.cap(String(v)) : v; });
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function say(p, icon, n, text, kind) { p.say = { icon: icon, until: G.soon(n), kind: kind || (text ? 'say' : 'think'), text: text || '' }; }
  function face(p, x, y) { var dx = G.dx(p.x, x), dy = y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); }
  function up(p, k, n) { p.need[k] = G.clamp(p.need[k] + n, 4, 100); }
  function go(x, y, near) { return ['go', Math.floor(x), Math.floor(y), 1, 1, near || 0]; }
  function act(type, label, steps, more) { return G.acts.make(type, label, steps, Object.assign({ busy: true }, more)); }
  function astray(p) { return !!(p.lost && p.lost.why); }

  /* ================================================================ how somebody sees the land today
     Three sheets of soft patches, three to seven tiles across: for most people, for the careful and the old, and for children. Every person lays the sheet somewhere else every morning. */
  var SHEETS = {}, SORTS = { plain: [0.34, 1, 1], calm: [0.17, 1.12, 5], wild: [0.5, 1, 9] };
  function net(n, seed) {
    var v = [], i, j; for (j = 0; j < n; j++) for (i = 0; i < n; i++) v.push(G.hash(i, j, seed * 31 + 7));
    return function (x, y) {
      var u = x * n / 64, w = y * n / 64, a = Math.floor(u), b = Math.floor(w), f = u - a, g = w - b, c = (a + 1) % n, d = (b + 1) % n; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
      return (v[b * n + a] * (1 - f) + v[b * n + c] * f) * (1 - g) + (v[d * n + a] * (1 - f) + v[d * n + c] * f) * g;
    };
  }
  function sheet(k) {
    if (SHEETS[k]) return SHEETS[k]; var o = SORTS[k], a = new Float32Array(4096), wide = net(9, o[2]), fine = net(17, o[2] + 2), x, y;
    for (y = 0; y < 64; y++) for (x = 0; x < 64; x++) a[y * 64 + x] = o[1] * (1 + o[0] * G.clamp((wide(x, y) * 0.7 + fine(x, y) * 0.3 - 0.5) * 4.4, -1, 1));
    return (SHEETS[k] = a);
  }
  /* 0 like a soldier, from the middle of one tile to the middle of the next: bands, and people in danger.   1 the shortest way, but with a soft line: the hungry, the sick, whoever carries somebody or goes to bed.
     2 as people walk.   3 the long way: children, and whoever has been told to take it. */
  var STIFF = { war: 0, fight: 0, hide: 0, woe: 0, tug: 0, sneak: 0, part: 0, stare: 0, shelter: 0, sleep: 1, heal: 1, care: 1, leave: 1, watch: 1 };
  function manner(p) {
    var a = p.act, n = p.need, k, age; if (!a || !lived() || p.armed || STIFF[k = a.type] === 0) return 0;
    if (k === 'lost') return p.lost && (p.lost.st === 'sure' || p.lost.st === 'doubt') ? 3 : 1; if (k === 'seek') return p.seek && !p.seek.home ? 2 : 1;
    if (a.busy || p.sick || (p.carry && p.carry.who) || STIFF[k] === 1 || n.food < 22 || n.water < 22 || n.warm < 28) return 1;
    age = G.age(p); return (age >= 3 && age < 13) || p.round > G.S.tick ? 3 : 2;
  }
  var look = { sheet: null, x: 0, y: 0 }, AS = { as: look };
  /* The way from where somebody is to a rectangle, or to within `near` of it, as G.path gives it: [x, y, x, y, ...], or null. js/40-mind.js walks it. */
  G.wayFor = function (p, x, y, w, h, near) {
    var goal = { x: x, y: y, w: w || 1, h: h || 1, near: near || 0 }, cx = Math.floor(p.x), cy = Math.floor(p.y), m = manner(p), day, v, r, q;
    if (m < 2) return G.path(cx, cy, goal);
    day = today(); look.sheet = sheet(m === 3 ? 'wild' : p.trait.careful > 0.72 || G.age(p) > 62 ? 'calm' : 'plain'); look.x = Math.floor(G.hash(p.id, day, 21) * 64); look.y = Math.floor(G.hash(day, p.id, 22) * 64);
    if (!astray(p) && (v = aside(p, cx, cy, goal, day, m === 3)) && (r = G.path(cx, cy, { x: v.x, y: v.y }, AS)) && r.length && (q = G.path(v.x, v.y, goal, AS)) && (r.length + q.length) / 2 < v.d * (m === 3 ? 2 : 1.5) + 5) return r.concat(q);
    return G.path(cx, cy, goal, AS);
  };
  /* Somewhere beside the straight way: far for those who take the long one, a little for everybody else, and only where there is no trail to follow. */
  function aside(p, cx, cy, goal, day, wild) {
    var dx = G.dx(cx, goal.x + goal.w / 2), dy = goal.y + goal.h / 2 - cy, d = Math.sqrt(dx * dx + dy * dy), side = G.hash(p.id, day, goal.x) < 0.5 ? -1 : 1, o, x, y, i;
    if (d < 7 || (!(p.round > G.S.tick) && G.hash(p.id, goal.x + goal.y, day) > (wild ? 0.75 : 0.66)) || (!wild && G.wearAt(Math.floor(G.wrapX(cx + dx * 0.5)), Math.floor(cy + dy * 0.5)) >= 90)) return null;
    for (o = wild ? G.clamp(d * 0.36, 3, 9) : G.clamp(d * (0.14 + 0.2 * G.hash(day, p.id, goal.y)), 1.8, 6.5), i = 0; i < 3; i++, o *= 0.6) { x = Math.floor(G.wrapX(cx + 0.5 + dx * 0.5 - dy / d * o * side)); y = Math.floor(cy + 0.5 + dy * 0.5 + dx / d * o * side); if (G.canStand(x, y)) return { x: x, y: y, d: d }; }
    return null;
  }

  /* The line between the tiles: corners are cut, and they drift a little to one side and the other, wide on a meadow and narrow on a path. It never leaves the tiles of the way, and keeps clear of whatever
     stands beside them. The last step ends in a place of their own, so that two who want to stand in the same spot stand next to each other. */
  G.softWay = function (p, r) {
    var n = r.length, m = manner(p), s, day, a, b, i, j, k, x, y, u, v, w, amp, f; if (!n || !m) return null;
    s = new Array(n); day = today(); a = G.hash(p.id, day, 24) * TAU; b = G.hash(p.id, day, 25) * TAU;
    for (i = 0; i < n; i += 2) {
      x = r[i]; y = r[i + 1]; k = Math.min(6, i, n - 2 - i); f = G.sides(x, y);
      if (i === n - 2) { u = (G.hash(p.id, x, 26) - 0.5) * 0.56; v = (G.hash(p.id, y, 27) - 0.5) * 0.44; }
      else {
        for (u = v = 0, w = 1, j = 2; j <= k; j += 2) { u += G.dx(x, r[i - j]) + G.dx(x, r[i + j]); v += r[i - j + 1] + r[i + j + 1] - 2 * y; w += 2; }
        amp = f & 16 ? 0.12 : m === 1 ? 0.14 : 0.27; u = u / w + Math.sin(i * 0.31 + a) * amp; v = v / w + Math.sin(i * 0.23 + b) * amp;
      }
      s[i] = x + 0.5 + G.clamp(u, f & 2 ? -0.4 : -0.12, f & 1 ? 0.4 : 0.12); s[i + 1] = y + 0.5 + G.clamp(v, f & 8 ? -0.4 : -0.1, f & 4 ? 0.38 : 0.1);
    }
    return s;
  };
  /* Somebody comes toward them, or stands in the way: a step to the right, and the other one does the same. */
  function passing(p, r) {
    var l = G.folk(), vx, vy, d, i, q, dx, dy, j, x, y; if (r.room > G.S.tick || r.i + 2 >= r.r.length) return;
    vx = G.dx(p.x, r.s[r.i]); vy = r.s[r.i + 1] - p.y; d = Math.sqrt(vx * vx + vy * vy); if (d < 0.05) return; vx /= d; vy /= d;
    for (i = 0; i < l.length; i++) {
      q = l[i]; dy = q.y - p.y; if (dy > 1.8 || dy < -1.8 || q === p || q.in) continue; dx = G.dx(p.x, q.x); if (dx > 1.8 || dx < -1.8) continue;
      d = dx * vx + dy * vy; if (d < -0.05 || Math.abs(dx * vy - dy * vx) > 0.45 || (q.x - (q.px === undefined ? q.x : q.px)) * vx + (q.y - (q.py === undefined ? q.y : q.py)) * vy > 0.05 && (d > 0.3 || p.id < q.id)) continue;
      r.room = G.soon(12); for (j = r.i; j <= r.i + 2; j += 2) { x = r.r[j]; y = r.r[j + 1]; r.s[j] = G.clamp(r.s[j] - vy * 0.34, x + 0.12, x + 0.88); r.s[j + 1] = G.clamp(r.s[j + 1] + vx * 0.34, y + 0.12, y + 0.88); } return;
    }
  }

  /* ================================================================ how fast */
  var LEISURE = /^(stroll|play|idle|rest|flowers|fun|game|swim|music|explore|whisper|fireside|stars)$/;
  function late(p) { var c; return G.S.tick % DAY > C.DUSK + 10 && (c = G.S.map.camp, G.dist(p.x, p.y, c.x, c.y) > 12); }
  function steep(p) { return !!(G.sides(Math.floor(p.x), Math.floor(p.y)) & 32); }
  function tempo(p, a) {
    var m = manner(p), n = p.need, f, l = p.lost; if (!m) return 1; if (a.type === 'lost' && m === 3) return l.st === 'sure' ? 0.96 : 0.8;
    f = 0.98 + 0.16 * G.hash(p.id, today(), 28 + (G.S.tick >> 6) % 8);          // good legs and heavy ones
    if (n.food < 30 || n.water < 30 || n.warm < 40 || late(p)) f *= 1.1; else if (LEISURE.test(a.type)) f *= 0.9; else if (a.with || m === 1) f *= 1.04;          // somebody is waiting
    if (steep(p)) f *= G.age(p) > 60 ? 0.8 : 0.9; if (p.round > G.S.tick) f *= 0.88; return f;
  }
  /* js/40-mind.js asks this at every step: how fast they go right now, or 0: they stand still, or do something else instead. Not before r.wake, and until then they keep their pace r.m: four ticks
     out of five there is nothing to look at. r: {r: the tiles, s: the soft line, i: how far they are, m, wake, n: how often we have looked, stop: where something will come in between}. */
  G.onTheWay = function (p, a, r) {
    var now = G.S.tick, h, k, o;
    h = a.halt; if (!lived()) { if (h) a.halt = undefined; r.m = 1; return 1; }
    if (h) { if (now < h.t) { stand(p, h); return 0; } a.halt = undefined; if (over(p, a, h)) return 0; }
    if (!r.s) { r.wake = G.soon(40); r.m = 1; return 1; }
    r.wake = G.soon(5); if (r.n++ === 0) { plan(p, a, r); if (p.act !== a) return 0; r.m = r.pace = tempo(p, a); } else if (r.n % 5 === 0) r.pace = tempo(p, a);
    if (r.n % 13 === 0 && r.r.length - r.i > 44 && a.steps[a.i][0] === 'go' && !astray(p)) r.again = true;          // a long way is walked in pieces: where are we, what is the fastest way from here, and has somebody left a boat?
    if (r.stop >= 0 && r.i >= r.stop) { r.stop = -1; o = G._.sideways(p); if (o) { r.wake = -1; turnAside(p, a, o); return 0; } }
    passing(p, r); if (r.n % 2 && strays(p, a)) return 0;
    if (r.kid) { k = (G.beat() + p.id * 17) % 50; r.m = r.pace * (k < 18 ? 1.4 : 0.95); if (k >= 18 && k < 23 && r.i > 4 && r.i < r.r.length - 6 && r.k !== now) { a.halt = { k: 'back', s: now, t: G.soon(6) }; r.k = now; r.wake = -1; p.dir ^= 1; stand(p, a.halt); return 0; } } else r.m = r.pace;          // ahead, and back to see where everybody is
    return r.m;
  };

  /* ================================================================ things on the way */
  /* Is there time for it? Nobody is hungry, cold, tired or sick, nobody is at war, nothing heavy is to be carried, and it is not late. */
  function easy(p, a) {
    var n = p.need, t = G.date().t, c = p.carry, T = G.hereTown(); return manner(p) > 1 && n.food > 36 && n.water > 36 && n.warm > 45 && n.rest > 24 && t > 14 && t < C.DUSK + 24 && !p.leaving && !p.seek && !astray(p) && !(c && (c.parts || c.n > 2)) &&
      !/^(storm|blizzard|rain|hail|gale)$/.test(G.S.sky.kind) && !danger(T) && !(G.warOf && G.warOf(T));
  }
  function danger(T) { var w = G.woeIn && G.S.woe && G.S.woe.length ? G.woeIn(T) : null; return !!(w && w.st === 'on') || (G.S.trips || NONE).some(function (t) { return t.fight && !t.fight.over && t.to === T.id; }) || (G.S.frays || NONE).length > 0; }
  /* When somebody sets out it is decided whether something will come in between, and about where. */
  function plan(p, a, r) {
    var n = r.r.length / 2, s = a.steps[a.i], age = G.age(p), long = p.round > G.S.tick, T, due; r.stop = -1; r.kid = age >= 3 && age < 13 && a.type !== 'lost' && manner(p) === 3; if (s[0] !== 'go' || n < 5 || !easy(p, a)) return;
    T = G.hereTown(); due = T.stray || 0; if (age >= 4 && age < 12 && a.type === 'play' && due > 0.7 && G.chance(0.035 * due)) { G._.goAstray(p, 'child', G.pick(CHASED)); return; }
    if ((a.side || 0) >= (long || LEISURE.test(a.type) ? 2 : 1)) return;
    if (G.chance(Math.min(0.5, n * 0.0125 * (0.55 + p.trait.curious) * (age < 13 ? 1.6 : 1) * (LEISURE.test(a.type) ? 1.5 : 1) * (long ? 2.4 : 1)))) r.stop = 2 * G.int(1, Math.max(1, n - 3));
  }
  var CHASED = ['a butterfly', 'a duck', 'a rabbit', 'a bee', 'a feather in the wind', 'a frog'], SNACK = ['berry', 'fruit', 'nut', 'mushroom'], BEASTS = { deer: 'a deer', rabbit: 'a rabbit', duck: 'a duck', bird: 'a bird', butterfly: 'a butterfly', goat: 'a wild goat', fox: 'a fox' };
  /* How long, how they stand, the small picture, how much joy there is in it, and what the card says. */
  var MOMENT = {
    look: [16, 34, 'stand', null, 5, ['Stopped to look at the view', 'Standing there and looking', 'Looking to see what is behind the next hill']], water: [16, 34, 'stand', 'ui_water', 5, ['Watching the water go by', 'Counting fish from the bank', 'Looking for a flat stone to throw']],
    flower: [14, 26, 'stand', 'flower', 5, ['Stopped for a flower', 'Smelling something yellow', 'Trying to remember what this one is called']], beast: [18, 36, 'stand', null, 6, ['Keeping very still, because of {x}', 'Watching {x}', 'Being watched by {x}']],
    shoe: [16, 24, 'sit', null, 1, ['Shaking a stone out of a shoe', 'There is something in this shoe']], thorn: [16, 24, 'sit', null, 1, ['Pulling a thorn out of a foot', 'Looking at the sole of a foot']], breath: [12, 24, 'stand', null, 2, ['Catching a breath', 'Only standing here for a moment', 'Holding on to a tree for a moment']],
    listen: [14, 26, 'think', null, 4, ['Listening to something', 'Heard something, and is waiting for it to do that again', 'Listening to the trees']], wave: [10, 16, 'talk', 'ui_heart', 4, ['Waving to {x}', 'Calling something across to {x}']], blank: [22, 36, 'think', 'ui_question', 0, ['Came here for something. It will come back', 'Has forgotten what this was about', 'Standing in the grass, trying to remember']]
  }, ASIDE = { berry: ['Leaving the path for a handful of {x}', 'Only one {y}, and then on'], posy: ['Picking a flower for {x}', 'Fetching a flower. It is not for anybody in particular'], house: ['Going to see {x}, which is new', 'Taking a look at {x}'], forgot: ['Forgot something, and is going back for it', 'Turned around. There was something'] };
  function low(id) { var s = G.nameOf(id, 1); return s.charAt(0).toLowerCase() + s.slice(1); }
  function sweet(p) { var q = person(p.mate), b = 45, id; if (!q) for (id in p.bond) if (p.bond[id] > b && (q = person(+id)) && q.town === p.town && !q.at && G.age(q) >= 12) b = p.bond[id]; else if (p.bond[id] > b) q = null; return q && !q.at && q.town === p.town ? q : null; }
  /* Something to do on the way, or null: {k, n: how long, w: what the card says, x, y: where to look, who} for a moment on the spot, {k, w, steps} for a few steps to the side, {k: 'nearer', node}. */
  G._.sideways = function (p) {
    var S = G.S, a = p.act, T = G.hereTown(), l = [], sum = 0, t = p.trait, keen = 0.5 + t.curious, x = p.x, y = p.y, n = S.nodes, age, i, j, q, d, id, fl = null, fd = 3.4, eat = null, item = '', bd = 4.4, s, o, w; if (!a || !easy(p, a)) return null;
    function add(k, weight, o) { if (!(weight > 0)) return; o.k = k; l.push([weight, o]); sum += weight; }
    age = G.age(p); s = a.steps[a.i];
    for (i = 0; i < n.length; i++) {
      q = n[i]; d = q.y - y; if (d > 4 || d < -5) continue; d = q.x - x; if (d > 4 || d < -5 || q.cut) continue; d = G.dist(x, y, q.x + 0.5, q.y + 0.5); if (d > 4.5) continue; if (q.have.flower >= 1 && d < fd) { fd = d; fl = q; }
      for (j = 0; j < SNACK.length; j++) if (q.have[SNACK[j]] >= 2 && d < bd) { bd = d; eat = q; item = SNACK[j]; }
    }
    if (fl) { add('flower', keen * 0.8, { x: fl.x + 0.5, y: fl.y + 0.5 }); w = age >= 12 && !p.carry && !p.posy && sweet(p); if (w && !w.in) add('posy', 0.6 + t.kind, { x: w.name, steps: [['go', fl.x, fl.y, 1, 1, 1], ['way', 'posy', 12, fl.id, w.id]] }); }
    if (eat && p.need.food < 90 && !(G.spared && G.spared(item))) add('berry', age < 13 ? 2.2 : 1.3, { x: item === 'fruit' ? 'fruit' : G.nameOf(item, 2).toLowerCase(), y: item === 'fruit' ? 'bite' : low(item), steps: [['go', eat.x, eat.y, 1, 1, 1], ['way', 'eat', 13, eat.id, item]] });
    for (i = 0, n = S.animals; i < n.length && a.type !== 'hunt'; i++) if (Math.abs(n[i].y - y) < 6.5 && BEASTS[n[i].k] && G.dist(x, y, n[i].x, n[i].y) < 6.5) { add('beast', keen, { x: n[i].x, y: n[i].y, of: BEASTS[n[i].k] }); break; }
    for (i = S.builds.length - 1, n = S.builds; i >= 0 && i > n.length - 12; i--) { q = n[i]; if (q.town === T.id && q.k !== 'site' && q.k !== 'field' && q.k !== 'stock' && q.by !== p.id && q.id !== p.sawNew && S.tick - q.tick < 3 * DAY && G.item(q.k) && (d = G.dist(x, y, q.x + q.w / 2, q.y + q.h)) < 9) { add('house', 2 * keen, { x: G.the(q.k), steps: [['go', q.x, q.y, q.w, q.h, 2], ['way', 'admire', 20, q.id]] }); break; } }
    for (i = 0, n = G.folk(); i < n.length; i++) { q = n[i]; if (q === p || q.in || q.pose === 'sleep' || q.id === a.with || !(p.bond[q.id] > 28) || (G.sour && G.sour(p, q) < 0)) continue; d = G.dist(x, y, q.x, q.y); if (d > 1.2 && d < 5.5) { add('wave', 0.5 + t.kind, { x: q.x, y: q.y, who: q.id, of: q.name }); break; } }
    q = G.waterNear(x, y); if (q && G.dist(x, y, q.x, q.y) < 5) add('water', keen * 0.6, { x: q.x + 0.5, y: q.y + 0.5 }); if (G.tileAt(x, y) === G.T.WOODS || G.tileAt(x, y) === G.T.JUNGLE) add('listen', keen * 0.5, {});
    add(p.feet ? 'shoe' : 'thorn', 0.5, {}); add('breath', age > 55 ? 1.2 : p.carry ? 0.5 : 0.2, {}); add('look', keen * 0.7, { x: x + G.dx(T.camp.x, x), y: y + (y - T.camp.y) }); add('blank', 0.35 * (1.3 - t.careful), {});
    if (s && s[0] === 'go' && !p.carry && (d = G.dist(x, y, s[1] + 0.5, s[2] + 0.5)) > 5 && (o = G.acts.spot(x - G.dx(x, s[1] + 0.5) / d * 4, y - (s[2] + 0.5 - y) / d * 4, 1))) add('forgot', 0.4 * (1.3 - t.careful), { steps: [['way', 'forgot', 16], go(o.x, o.y), ['way', 'pocket', 14]] });
    if (a.type === 'gather' && a.node && a.gain && a.gain.id !== 'log' && s[0] === 'go' && a.steps[a.i + 1] && a.steps[a.i + 1][0] === 'pick') { o = {}; o[a.node] = 1; q = G.nearestNode(a.gain.id, x, y, { skip: o }); if (q && q.k !== 'digging' && G.dist(x, y, q.x, q.y) < 0.6 * G.dist(x, y, s[1], s[2]) && !G.folk().some(function (f) { return f.act && f.act.node === q.id; })) add('nearer', 2, { node: q }); }
    for (d = G.rnd() * sum, i = 0; i < l.length - 1 && (d -= l[i][0]) > 0; i++); o = l[i][1]; w = MOMENT[o.k]; if (w) { o.n = G.int(w[0], w[1]); o.w = G.pick(w[5]).replace('{x}', o.of || ''); } else if (ASIDE[o.k]) o.w = G.pick(ASIDE[o.k]).replace('{x}', o.x || '').replace('{y}', o.y || ''); return o;
  };
  function turnAside(p, a, o) {
    var S = G.S, i, q; a.side = (a.side || 0) + 1;
    if (o.k === 'nearer') { q = a; i = a.i; G.release(p); q.node = o.node.id; q.steps[i] = ['go', o.node.x, o.node.y, 1, 1, 1]; q.steps[i + 1][1] = o.node.id; p.act = q; say(p, q.gain.id, 16); return; }          // this one will do
    if (o.steps) { a.steps.splice.apply(a.steps, [a.i, 0].concat(o.steps)); a.n = 0; a.turn = o.w; return; }
    a.halt = { k: o.k, s: S.tick, t: G.soon(o.n), w: o.w }; if (o.x !== undefined) { a.halt.x = Math.round(o.x * 10) / 10; a.halt.y = Math.round(o.y * 10) / 10; } if (o.who) a.halt.who = o.who;
    if (MOMENT[o.k][3]) say(p, MOMENT[o.k][3], Math.min(28, o.n)); if (o.k === 'wave' && (q = person(o.who))) { face(q, p.x, p.y); if (!q.say) say(q, 'ui_heart', 14); } stand(p, a.halt);
  }
  function stand(p, h) { var n = G.stepsSince(h.s); p.tool = null; p.pose = MOMENT[h.k] ? MOMENT[h.k][2] : 'stand'; if (h.k === 'back') return; if (h.k === 'blank') p.dir = [0, 2, 0, 3][(n >> 3) & 3]; else if (h.k === 'shoe' || h.k === 'thorn') p.dir = 0; else if (h.x !== undefined) face(p, h.x, h.y); }
  /* The moment is over. Now and then somebody who could not remember goes and does something else. */
  function over(p, a, h) {
    var q; up(p, 'joy', (MOMENT[h.k] || NONE)[4] || 0); if (h.k === 'breath') up(p, 'rest', 2); if (h.k === 'wave' && (q = person(h.who))) { up(p, 'company', 7); up(q, 'company', 7); G.bond(p, q, 0.8); }
    if (h.k === 'blank' && !p.carry && !a.project && !a.hint && G.chance(0.2)) { G.release(p); p.pose = 'stand'; return true; } p.pose = 'stand'; return false;
  }
  /* A flower is for somebody. */
  function hands(p) {
    var f = p.posy, q = person(f.who); if (!q || q.at || p.at || q.town !== p.town || G.S.tick - f.t > 340) { p.posy = undefined; return; } if (q.in || p.in || q.pose === 'sleep' || p.pose === 'sleep' || G.dist(p.x, p.y, q.x, q.y) > 1.9) return;
    p.posy = undefined; face(p, q.x, q.y); face(q, p.x, p.y); say(p, 'flower', 26); say(q, 'ui_heart', 30); G.fx('heart', q.x, q.y - 1.2); up(p, 'joy', 8); up(q, 'joy', 14); G.bond(p, q, 3);
    G.noteFeeling(q, 'posy', 'flower', G.pick([p.name + ' came back with a flower, and pretended that it was nothing.', 'Got a flower from ' + p.name + '. It is in a cup now.', p.name + ' had picked a flower on the way. It had only four leaves left.']));
  }

  /* ================================================================ who knows the way
     0: never been here, 1: could walk it asleep. Around the houses, along trails, and a little along the river; more with every year, less for children and guests. */
  G._.knowsWay = function (p, x, y) {
    var T = G.hereTown(), c = T.camp, d = G.dist(x, y, c.x, c.y), w = 0, i, j, q, a = G.age(p), used, near; for (j = -1; j < 2; j++) for (i = -1; i < 2; i++) w = Math.max(w, G.wearAt(x + i, y + j));
    used = Math.min(1, 0.5 + 0.35 * G.since(Math.max(p.arrived || 0, T.tick || 0))) * (a < 13 ? 0.65 : a < 18 ? 0.85 : 1) * (p.guest ? 0.55 : 1) + (p.skill.explore || 0) * 0.002;
    near = 1 - Math.max(0, d - 9) / 32; q = G.waterNear(x, y); if (q && G.dist(x, y, q.x, q.y) < 3) near = Math.max(near, 0.3) + 0.12; return G.clamp(Math.max(near * used, Math.min(1, w / 90) * 0.95), 0, 1);
  };
  var MAY = /^(gather|explore|hunt|play|flowers|deliver|idle|swim|stroll|plant|dig|farm)$/;
  function foul(T) { var k = G.S.sky.kind; return k === 'blizzard' ? 6 : k === 'fog' ? 5 : k === 'snow' && T.air && T.air.snow > 0.25 ? 3.5 : 1; }
  function small(p) { return (p.kids || NONE).some(function (id) { var k = person(id); return k && G.age(k) < 2.5; }); }
  function strays(p, a) {
    var T = G.hereTown(), due = T.stray, age, c, d, k, dark; if (!(due > 0.3) || !MAY.test(a.type) || a.busy || p.leaving || p.sick || p.seek || astray(p) || p.need.food < 25 || p.need.water < 25) return false;
    c = T.camp; d = G.dist(p.x, p.y, c.x, c.y); if (d < 12 || d > 44) return false; age = G.age(p); if (age < 5 || age > 78) return false; dark = G.darkness();
    if (!G.chance(0.011 * due * due * foul(T) * (dark > 0.5 ? 4 : 1) * (G.tileAt(p.x, p.y) === G.T.WOODS ? 1.8 : 1) * (age < 13 || p.guest ? 2 : 1))) return false; k = G._.knowsWay(p, p.x, p.y); if (k > 0.66 || !G.chance((1 - k) * (1 - k))) return false;
    if (small(p) || danger(T) || wayThing(p) && G.chance(0.8) || (G.across && G.across(p.x, p.y))) return false; G._.goAstray(p); return true;
  }
  /* Something in hand or on the belt that knows where north is. */
  function wayThing(p) { var g = p.gear, u = G.useOfGear; return g && u ? (g.belt && u(g.belt) === 'way' ? g.belt : g.hand && u(g.hand) === 'way' ? g.hand : null) : null; }
  function reason(p) {
    var T = G.hereTown(), k = G.S.sky.kind, g = G.tileAt(p.x, p.y); if (k === 'fog') return 'fog'; if (k === 'blizzard' || (k === 'snow' && T.air && T.air.snow > 0.25)) return 'snow'; if (G.darkness() > 0.55) return 'night';
    return G.age(p) < 13 ? 'child' : g === G.T.WOODS || g === G.T.JUNGLE ? 'woods' : 'far';
  }

  /* ================================================================ lost
     They believe that they are right, and walk the wrong way in a bow. Then they come past the same tree again. */
  G._.goAstray = function (p, why, saw) {
    var S = G.S, T = G.hereTown(), c = T.camp, l, old = p.lost && p.lost.id ? p.lost : null, a = Math.atan2(p.y - c.y, G.dx(c.x, p.x)), n; if (p.at || p.in || astray(p) || !lived()) return null;
    l = { since: S.tick, why: why || reason(p), went: 0, saw: saw || null, st: 'sure', n: 0, a: Math.round((a + G.range(-0.8, 0.8)) * 100) / 100, turn: G.chance(0.5) ? 1 : -1, tries: 0 }; if (old) l.thing = old;
    n = G.nearestNode('leaf', p.x, p.y, {}); if (n && G.dist(p.x, p.y, n.x, n.y) < 9) l.tree = [n.x, n.y];
    G.release(p); p.pose = 'stand'; p.lost = l; odd.add(p.id); T.stray = Math.max(0, (T.stray || 0) - 1); if (l.why === 'child' && l.saw) say(p, 'ui_joy', 26); G.emit('lost', { p: p, what: 'lost', by: null, town: T }); return l;
  };
  /* Somewhere in about that direction, where one can stand: not into the water, not off the map, and not farther than one can walk home from. */
  function leg(p, l, a, len) {
    var m = G.S.map, c = m.camp, i, b, x, y; for (i = 0; i < 13; i++) {
      b = a + (i & 1 ? 1 : -1) * ((i + 1) >> 1) * 0.45; x = Math.floor(p.x + Math.cos(b) * len); y = Math.floor(p.y + Math.sin(b) * len * 0.9);
      if (x < 4 || y < 4 || x > m.w - 5 || y > m.h - 5 || G.dist(x, y, c.x, c.y) > 46 || !G.canStand(x, y) || G.tileAt(x, y) === G.T.SHALLOW) continue; if (!G.seenAt(x, y)) l.land = 1; l.a = Math.round(b * 100) / 100; return go(x, y, 1);
    }
    l.a = Math.atan2(c.y - p.y, G.dx(p.x, c.x)); return ['way', 'doubt', 12];
  }
  function lostAct(p) {
    var l = p.lost, S = G.S, T = G.hereTown(), c = T.camp, d = G.dist(p.x, p.y, c.x, c.y), out = S.tick - l.since, t = G.date().t, home = Math.atan2(c.y - p.y, G.dx(p.x, c.x)), n, how, q, s;
    if (l.st === 'back' || l.st === 'with') { if (d < 11 || ++l.tries > 6) return arrive(p); return act('lost', 'On the way home', [go(c.x, c.y, 6)]); }
    n = l.n++;
    if (l.st === 'sure' && (n > 3 || out > 120)) {
      l.st = 'doubt'; G.note(p, 'feeling', 'ui_question', fill(DOUBT[l.why], p, { saw: l.saw || 'something' }), '', null); s = [['way', 'doubt', 28]]; if (l.tree && G.dist(p.x, p.y, l.tree[0], l.tree[1]) < 22) s.push(['go', l.tree[0], l.tree[1], 1, 1, 1], ['way', 'again', 28]); return act('lost', 'Looking for the way', s);
    }
    if (l.st === 'sure') return act('lost', 'On the way', [leg(p, l, n ? l.a + l.turn * G.range(0.3, 0.65) : l.a, G.range(6, 9))]);
    how = shows(p, l, d, out); if (how) { l.st = 'back'; l.how = how; l.tries = 0; return act('lost', 'Knows the way again', [['way', 'sees', 20, how], go(c.x, c.y, 6)]); }
    if (p.need.food < 42) { q = null; SNACK.some(function (id) { var o = G.nearestNode(id, p.x, p.y, {}); if (o && G.dist(p.x, p.y, o.x, o.y) < 9) { q = [o, id]; return true; } return false; }); if (q) return act('lost', 'Eating what there is', [['go', q[0].x, q[0].y, 1, 1, 1], ['pose', 'eat', 20], ['do', 'graze', q[0].id, q[1]]]); }
    if ((t > C.NIGHT + 14 || t < 24) && out > 50) { q = G.nearestNode('leaf', p.x, p.y, {}); return act('lost', 'Waiting for the morning', (q && G.dist(p.x, p.y, q.x, q.y) < 12 ? [['go', q.x, q.y, 1, 1, 1]] : []).concat([['way', 'under', 420]])); }
    s = leg(p, l, G.chance(0.62) ? home + G.range(-1.2, 1.2) : G.rnd() * TAU, G.range(5, 9)); return act('lost', 'Looking for the way', [s, ['way', n % 3 === 0 ? 'call' : n % 3 === 1 ? 'look' : 'doubt', G.int(16, 26)]]);
  }
  /* What shows them the way back: a path, the river, smoke, lights, the stars, a compass, a dog. After a night and a morning they walk out of the trees by themselves. */
  function shows(p, l, d, out) {
    var k = G.S.sky.kind, dark = G.darkness(), x = Math.floor(p.x), y = Math.floor(p.y), i, j, q, n, luck = (l.hill ? 1.7 : 1) * (l.slept ? 2.6 : 1), clear = k !== 'fog' && k !== 'blizzard'; l.hill = 0;
    if (out > 390) return dark > 0.6 && clear ? 'lights' : 'luck'; if (out < 90) return null;
    q = wayThing(p); if (q && G.chance(0.6)) return /compass|astrolabe/.test(q) ? 'compass' : 'map';
    if (G.S.animals.some(function (a) { return a.k === 'dog' && G.dist(a.x, a.y, p.x, p.y) < 14; }) && G.chance(0.5)) return 'dog';
    for (j = -1; j < 2; j++) for (i = -1; i < 2; i++) if (G.wearAt(x + i, y + j) >= 90 && G.canStand(x + i, y + j)) { if (G.chance(0.6)) return 'trail'; i = j = 2; }
    if (clear && dark < 0.4 && d < 32 && G.built('campfire').length && G.chance(0.15 * luck)) return 'smoke'; if (clear && dark > 0.6 && d < 34 && G.chance(0.18 * luck)) return 'lights';
    n = dark > 0.6 && k === 'clear' && G.signsOf ? G.signsOf(G.hereTown()).length : 0; if (n && G.chance(Math.min(0.35, 0.05 * n))) return 'stars';
    q = G.waterNear(p.x, p.y); return q && G.dist(p.x, p.y, q.x, q.y) < 3.6 && G.chance(0.2 * luck) ? 'river' : null;
  }
  /* ---- the others ---- */
  function able(q) { var a = G.age(q); return a >= 15 && a < 66 && !q.sick && !q.preg && !q.leaving && !q.guest && !q.seek && !astray(q) && !q.armed && !(q.act && q.act.busy) && q.need.food > 24 && q.need.water > 24 && q.need.rest > 12; }
  function kin(p, q) { return p.mate === q.id || p.mom === q.id || p.dad === q.id || q.mom === p.id || q.dad === p.id; }
  /* It is getting dark and somebody is missing, or a child has not been seen for a while: one to three of them go and look. */
  function missed(p) {
    var S = G.S, l = p.lost, t = G.date().t, day = G.date().days, T = G.hereTown(), out = S.tick - l.since, all, who, k, names, n, dusk = t > C.DUSK - 14 && t < C.NIGHT + 60; if (l.sent === day || out < 45 || G.S.sky.kind === 'blizzard') return;
    if (!(dusk || (t > 34 && t < C.DUSK && out > (G.age(p) < 13 ? 85 : 250))) || danger(T)) return; all = G.folk().filter(able); who = all.filter(function (q) { return !small(q); }); if (!who.length) who = all; if (!who.length) return;
    who = who.map(function (q) { return [(kin(p, q) ? 60 : 0) + (p.bond[q.id] || 0) * 0.4 + q.trait.hardy * 12 + q.trait.kind * 10 - G.dist(q.x, q.y, p.x, p.y) * 0.15 + G.rnd() * 6, q]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, G.clamp(Math.round(all.length / 4), 1, 3)).map(function (x) { return x[1]; });
    l.sent = day; who.forEach(function (q) { G.release(q); q.pose = 'stand'; q.seek = { who: p.id, t: S.tick, n: 0 }; odd.add(q.id); }); k = torch(); names = G.list(who.map(function (q) { return q.name; })); n = who.length > 1 ? 'have' : 'has';
    G.log('note', fill(dusk ? G.pick(DUSK) : G.pick(NOON), p, { names: names, have: n, with: dusk && k ? ' with ' + (k === 'torch' ? who.length > 1 ? 'torches' : 'a torch' : 'a light') : '', since: since(l.since, 1) }), { who: [p.id].concat(who.map(function (q) { return q.id; })) }); G.emit('lost', { p: p, what: 'searched', by: who[0].id, town: T });
  }
  function torch() { return ['lantern', 'oil_lamp', 'torch'].filter(known)[0] || (known('campfire') ? 'torch' : null); }
  function seekAct(q) {
    var k = q.seek, p = person(k.who), l = p && p.lost, c = G.hereTown().camp, n, e, i, x, y, far = G.dist(q.x, q.y, c.x, c.y) > 13;
    if (!l || !l.why || p.at || p.town !== q.town || k.home || l.st === 'back' || l.st === 'with' || G.S.tick - k.t > 320 || q.need.food < 9 || q.need.water < 9 || danger(G.hereTown())) { if (far && !(k.back > 2)) { k.back = (k.back || 0) + 1; return act('seek', 'On the way home', [go(c.x, c.y, 7)], { light: G.darkness() > 0.5 ? torch() : null }); } q.seek = undefined; return null; }
    n = k.n++; e = Math.max(2, 12 - n * 3.4); for (i = 0; i < 14; i++) { x = Math.floor(p.x + G.range(-e, e)); y = Math.floor(p.y + G.range(-e, e) * 0.8); if (G.canStand(x, y)) break; }
    return act('seek', 'Looking for ' + p.name, [go(x, y, 2), ['way', 'call', 16, p.id]], { light: G.darkness() > 0.4 ? torch() : null });
  }
  /* Somebody has heard somebody. */
  function found(p, q) {
    var l = p.lost, T = G.hereTown(), c = T.camp, who, sure = l.st === 'sure'; if (l.by) return; l.by = q.id; l.st = 'with'; l.tries = 0; l.at = place(p.x, p.y); who = G.folk().filter(function (o) { return o.seek && o.seek.who === p.id; }); if (who.indexOf(q) < 0) who.unshift(q);
    who.forEach(function (o) { if (!o.seek) o.seek = { who: p.id, t: G.S.tick, n: 1 }; odd.add(o.id); o.seek.home = 1; if (o !== q && o.act && o.act.type === 'seek') { G.release(o); o.pose = 'stand'; } }); who.sort(function (a, b) { return (a === q ? 0 : 1) - (b === q ? 0 : 1); });
    G.release(p); p.pose = 'stand'; p.act = act('lost', 'Has heard somebody', [['way', 'wave', 130, q.id]]); G.release(q); q.pose = 'stand'; q.act = act('seek', 'Has found ' + p.name, [['meet', p.id], ['way', 'found', 26, p.id], go(c.x, c.y, 6)], { light: G.darkness() > 0.5 ? torch() : null });
    G.log('note', fill(G.pick(l.why === 'child' && l.saw ? FOUNDCHILD : sure ? SURE : FOUND), p, { names: G.list(who.map(function (o) { return o.name; })), at: l.at, when: when(), where: WHERE[l.why], since: since(l.since, 1), saw: l.saw }), { who: [p.id].concat(who.map(function (o) { return o.id; })) });
    G.emit('lost', { p: p, what: 'found', by: q.id, town: T }); if (q.hint && q.hint.k === 'find' && q.hint.who === p.id && G.hintDo) G.hintDo(q);
  }
  /* Home again. What it brings: something to tell, mushrooms, and somebody who has been waiting. */
  function arrive(p) {
    var S = G.S, l = p.lost, T = G.hereTown(), q, a = null; if (l.thing) p.lost = l.thing; else p.lost = undefined; up(p, 'joy', -4); G.bother(p, 'travel', 12); p.tale = { tick: S.tick, text: G.pick(TALE[l.why] || TALE.far) };
    if (!l.by) { G.log('note', fill(G.pick(ALONE), p, { where: WHERE[l.why], since: since(l.since, 1), how: fill(HOW[l.how || 'luck'], p) }), { who: [p.id] }); G.emit('lost', { p: p, what: 'found', by: null, town: T }); }
    if (!p.carry && G.age(p) >= 7 && G.RAW.mushroom && G.date().season !== 3 && l.why !== 'snow' && G.chance(0.4)) { p.carry = { id: 'mushroom', n: G.int(2, 4) }; G.note(p, 'feeling', 'mushroom', fill('Came home with {n} mushrooms, and says that this was the plan all along.', p, { n: ['two', 'three', 'four'][p.carry.n - 2] }), '', null); }
    if (l.land) { G.note(p, 'feeling', 'ui_star', G.pick(LAND), '', null); p.skill.explore = Math.min(100, (p.skill.explore || 0) + 2); }
    q = G.folk().filter(function (o) { return o !== p && o.id !== l.by && !o.in && o.pose !== 'sleep' && G.age(o) >= 12 && (kin(p, o) || p.bond[o.id] > 50) && G.acts.free(o) && G.dist(o.x, o.y, p.x, p.y) < 24; }).sort(function (x, y) { return (kin(p, y) ? 100 : 0) + (p.bond[y.id] || 0) - (kin(p, x) ? 100 : 0) - (p.bond[x.id] || 0); })[0];
    if (q) a = act('talk', 'Home again', [['meet', q.id], ['way', 'where', 52, q.id]], { with: q.id }); return a;
  }
  /* The end of it without a word: when years begin to fly by, or somebody has to leave. */
  function end(p) { var l = p.lost; if (l.on) down(p); if (l.thing) p.lost = l.thing; else p.lost = undefined; if (p.act && p.act.type === 'lost') { G.release(p); p.pose = 'stand'; } }
  function down(p) { var q = person(p.lost.on); delete p.lost.on; if (q) { if (q.seek) delete q.seek.on; if (!q.at) { p.x = p.px = q.x; p.y = p.py = q.y; } } p.pose = 'stand'; }

  /* ---- the moments of it, one tick each. js/40-mind.js calls this for the steps ['way', what, how long, ...]: 1 done, 0 goes on, -1 gives up ---- */
  var STEP = {
    eat: function (p, a, s) { var n = G.nodeById(s[3]), id = s[4]; if (a.n === 1) { if (!n || !(n.have[id] >= 1)) return 1; face(p, n.x + 0.5, n.y + 0.5); } p.pose = 'eat'; p.tool = p.carry ? null : id; if (a.n < s[2]) return 0; if (n && G.takeFrom(n, id, 1)) { up(p, 'food', G.RAW[id].food || 4); up(p, 'joy', 4); } return 1; },
    posy: function (p, a, s) { var n = G.nodeById(s[3]); if (a.n === 1) { if (!n || !(n.have.flower >= 1)) return 1; face(p, n.x + 0.5, n.y + 0.5); } p.pose = 'work'; if (a.n < s[2]) return 0; if (n && G.takeFrom(n, 'flower', 1)) { p.posy = { who: s[4], t: G.S.tick }; odd.add(p.id); say(p, 'flower', 20); up(p, 'joy', 3); } return 1; },
    admire: function (p, a, s) { var b = G.byId(G.S.builds, s[3]); if (!b) return 1; face(p, b.x + b.w / 2, b.y + b.h / 2); if (a.n === 3 && b.k !== 'site') say(p, b.k, 24); if (a.n < s[2]) return 0; p.sawNew = b.id; up(p, 'joy', 6); return 1; },
    forgot: function (p, a, s) { p.pose = 'think'; if (a.n === 2) say(p, 'ui_question', 16); return a.n >= s[2] ? 1 : 0; },
    pocket: function (p, a, s) { p.dir = 0; if (a.n === 3) say(p, 'ui_idea', 14); if (a.n < s[2]) return 0; a.turn = G.pick(['It was in the other hand', 'It was there the whole time', 'Never mind. On with it']); return 1; },
    doubt: function (p, a, s) { p.dir = [0, 2, 1, 3][(a.n >> 3) & 3]; if (a.n === 4) say(p, 'ui_question', 26); return a.n >= s[2] ? 1 : 0; },
    again: function (p, a, s) { var l = p.lost, n = l && l.tree && G.nodeAt(l.tree[0], l.tree[1]); if (l && l.tree) face(p, l.tree[0] + 0.5, l.tree[1] + 0.5); p.pose = a.n < 14 ? 'stand' : 'think'; if (a.n === 5) say(p, 'ui_question', 24, G.pick(['This tree again.', 'I know this tree.', 'You again.'])); if (l && n) l.saw = l.saw || 'the same tree'; return a.n >= s[2] ? 1 : 0; },
    look: function (p, a, s) { p.dir = [0, 3, 0, 2][(a.n >> 3) & 3]; if (p.lost) p.lost.hill = 1; return a.n >= s[2] ? 1 : 0; },
    call: function (p, a, s) { var q = person(s[3]); p.pose = 'talk'; p.dir = (a.n >> 3) & 1 ? 3 : 2; if (a.n === 2) say(p, 'ui_talk', s[2] - 2, q ? G.pick([q.name + '.', q.name + '?', 'Over here, ' + q.name + '.']) : G.pick(['Hello?', 'Is somebody there?', 'I am over here.'])); return a.n >= s[2] ? 1 : 0; },
    sees: function (p, a, s) { p.pose = a.n < 10 ? 'stand' : 'talk'; if (a.n === 2) say(p, { trail: 'ui_star', river: 'ui_water', smoke: 'campfire', lights: 'campfire', stars: 'ui_star', compass: 'compass', map: 'hide_map' }[s[3]] || 'ui_idea', 24); return a.n >= s[2] ? 1 : 0; },
    under: function (p, a, s) { var l = p.lost, t = G.date().t; if (!l || l.st === 'with' || (t > 30 && t < C.DUSK) || a.n >= s[2]) { p.pose = 'stand'; if (l) l.slept = 1; return 1; } p.pose = 'sleep'; p.need.rest = Math.min(100, p.need.rest + 0.34); return 0; },
    wave: function (p, a, s) { var q = person(s[3]), l = p.lost; if (!q || !l || l.hug || !(q.seek && q.seek.who === p.id)) return 1; face(p, q.x, q.y); p.pose = a.n % 24 < 14 ? 'dance' : 'stand'; if (a.n === 2) say(p, 'ui_joy', 30); return a.n >= s[2] ? 1 : 0; },
    found: function (p, a, s) {
      var q = person(s[3]), l = q && q.lost; if (!l || l.by !== p.id) return 1; p.pose = 'talk'; face(p, q.x, q.y); face(q, p.x, p.y); if (a.n === 2) { say(p, 'ui_heart', 22); G.fx('heart', q.x, q.y - 1.1); G.bond(p, q, 8); up(q, 'company', 30); up(p, 'joy', 14); }
      if (a.n < s[2]) return 0; l.hug = 1; if (G.age(q) < 9 && G.age(p) >= 15) { l.on = p.id; p.seek.on = q.id; } return 1;
    },
    /* "Where were you?" Most of the time it ends in somebody's arms, and now and then in a door. */
    where: function (p, a, s) {
      var q = person(s[3]), w, bad; if (a.n === 1) { if (!q || !G.acts.free(q)) return 1; G.release(q); q.act = act('talk', 'With ' + p.name + ', who was lost', [['way', 'there', s[2], p.id]]); a.say = G.pick(G.speech && G.speech(p, q) < 2 ? EARLY : ASKED); }
      if (!q || !a.say) return 1; p.pose = 'talk'; face(p, q.x, q.y); face(q, p.x, p.y); if (a.n === 3) say(q, 'ui_question', 22, a.say[0]); if (a.n === 26) say(p, 'ui_talk', 22, a.say[1]); if (a.n < s[2]) return 0;
      bad = G.chance(0.34 - 0.24 * q.trait.kind + (G.age(p) >= 14 ? 0.08 : 0)); w = bad ? -3 : 6; G.bond(p, q, w); up(p, 'company', 24); up(q, 'company', 20); say(q, bad ? 'ui_grudge' : 'ui_heart', 26); if (!bad) G.fx('heart', p.x, p.y - 1.2);
      G.note(q, 'feeling', bad ? 'ui_grudge' : 'ui_heart', fill(G.pick(bad ? CROSS : GLAD), p), '', null); return 1;
    },
    there: function (p, a, s) { var q = person(s[3]); p.pose = 'talk'; if (q) face(p, q.x, q.y); return a.n >= s[2] + 4 || !q || !q.act ? 1 : 0; }
  };
  G.wayStep = function (p, a, s) { var f = STEP[s[1]]; if (!f) return 1; a.n++; p.pose = 'stand'; p.tool = null; return f(p, a, s); };

  /* ---- living and choosing ---- */
  var choose = G.choose, live = G.live;
  G.choose = function (p) {
    var a; if (astray(p)) { if (!lived() || p.leaving) end(p); else if (!danger(G.hereTown()) && (a = lostAct(p))) return a; } else if (p.seek) { if (!lived() || p.leaving) p.seek = undefined; else if ((a = seekAct(p))) return a; }
    return choose(p);
  };
  /* Asked for every person at every tick, so most of them have to be done with after one look: only those who are lost, look for somebody or carry a flower are in `odd`. */
  var odd = new Set(), steps = new Map();
  G.live = function (p) {
    var id = p.id, l, q, n, now; if (!odd.has(id)) { live(p); if ((G.beat() + id) % 14 === 0) { if (astray(p) || p.seek || p.posy) odd.add(id); else if (lived() && !p.in && !p.at && p.pose !== 'sleep' && p.x === p.px && p.y === p.py) elbows(p); } return; }
    l = p.lost; n = p.need; now = G.beat();
    if (l && l.why && l.on) { q = person(l.on); if (!lived()) end(p); else if (!q || q.at || q.in || q.town !== p.town || !q.seek || q.seek.on !== p.id || q.pose === 'sleep') { down(p); G.release(p); } else { G.feel(p); keep(n); p.pose = 'sit'; return; } }
    live(p);
    if (l && l.why && p.lost === l) { l.went = Math.round((l.went + G.dist(p.px, p.py, p.x, p.y)) * 10) / 10; keep(n); if ((now + p.id) % 10 === 0 && lived() && !p.at && (l.st === 'sure' || l.st === 'doubt')) missed(p); }
    if (p.seek && !p.at) { q = person(p.seek.who); if (p.seek.on) { if (q && q.lost && q.lost.on === p.id) { q.px = p.px; q.py = p.py - 0.94; q.x = p.x; q.y = p.y - 0.94; q.dir = p.dir; } } else if (!p.seek.home && (now + p.id) % 6 === 0 && q && astray(q) && !q.at && (q.lost.st === 'sure' || q.lost.st === 'doubt') && G.dist(p.x, p.y, q.x, q.y) < (G.S.sky.kind === 'fog' ? 6 : 9)) found(q, p); }
    if (p.posy && (now + p.id) % 8 === 0) hands(p);
    if (steps.has(id)) sideStep(p); else if (!astray(p) && !p.seek && !p.posy) odd.delete(id);
  };
  /* Two who have come to stand in the very same spot: one of them takes half a step to the side, and a whole one where half the town stands under the same tree. */
  function elbows(p) {
    var l = G.folk(), i, j, q, k, x, y, u, v, s = p.act && p.act.steps && p.act.steps[p.act.i]; if (!s || s[0] === 'go' || s[0] === 'under') return;
    for (i = 0; i < l.length; i++) {
      q = l[i]; if (q.y - p.y > 0.24 || p.y - q.y > 0.24 || q === p || q.in || q.pose === 'sleep' || p.id < q.id || Math.abs(G.dx(p.x, q.x)) > 0.3 || (q.lost && q.lost.on)) continue;
      for (k = 0; k < 12; k++) { j = k < 6 ? (k + p.id) % 6 : 6 + (k + p.id) % 6; u = [0.62, -0.62, 0.45, -0.45, 0.1, -0.1, 1.15, -1.15, 0.8, -0.8, 0.5, -0.5][j]; v = [0, 0, 0.4, 0.4, 0.6, -0.6, 0.1, 0.1, 0.8, 0.8, -0.8, 1.1][j]; x = G.wrapX(p.x + u); y = p.y + v; if (G.canStand(x, y) && !l.some(function (o) { return o !== p && !o.in && Math.abs(o.y - y) < 0.3 && Math.abs(G.dx(o.x, x)) < 0.35; })) { steps.set(p.id, [u / 6, v / 6, 6]); odd.add(p.id); return; } } return;
    }
  }
  function sideStep(p) { var s = steps.get(p.id); if (p.at || p.in || --s[2] < 0) { steps.delete(p.id); return; } if (p.x !== p.px || p.y !== p.py) { steps.delete(p.id); return; } p.x = G.wrapX(p.x + s[0]); p.y += s[1]; }
  function keep(n) { if (n.food < 9) n.food = 9; if (n.water < 12) n.water = 12; if (n.warm < 16) n.warm = 16; if (n.rest < 6) n.rest = 6; }          // a brook, a handful of nuts, a heap of leaves: nobody dies of it
  /* Once a day. How much is due grows with the number of people: about one of them in fifteen days in a town of twenty, more often where everything is new. */
  G.on('day', function () {
    var S = G.S, now = S.tick; S.people.forEach(function (p) { if (astray(p) && (!lived() || p.at || now - p.lost.since > 1.45 * DAY)) end(p); if (p.seek && (!lived() || p.at || now - p.seek.t > DAY)) p.seek = undefined; if (p.posy && !lived()) p.posy = undefined; if (p.round && p.round < now) p.round = undefined; });
    if (!lived()) return;
    S.towns.forEach(function (t) {
      var n = 0; if (t.stray === undefined) t.stray = Math.round((0.15 + 0.5 * G.hash(t.id, S.seed || 1, 29)) * 100) / 100; S.people.forEach(function (p) { var a; if (p.town !== t.id || p.at) return; a = G.age(p); if (a >= 4) n += a < 13 || p.guest ? 2 : 1; });
      t.stray = Math.round(Math.min(1.5, t.stray + n / 330 * (G.since(t.tick || 0) < 1.5 ? 2.2 : 1)) * 1000) / 1000;
    });
  });
  G.on('patched', function () { odd.clear(); G.S.people.forEach(function (p) { if (astray(p) || p.seek || p.posy || steps.has(p.id)) odd.add(p.id); }); });
  G.on('loaded', function () { steps.clear(); odd.clear(); G.S.people.forEach(function (p) { if (astray(p) || p.seek || p.posy) odd.add(p.id); }); G.S.people.forEach(function (p) { if (astray(p) && p.lost.on && !person(p.lost.on)) down(p); }); });

  /* ================================================================ words */
  var WHERE = { fog: 'in the fog', snow: 'in the snow', night: 'in the dark', woods: 'in the woods', far: 'a long way out', child: 'behind the last hill' };
  var DOUBT = {
    fog: 'Everything looks the same in this fog, and none of it looks like home.', snow: 'Has found footprints in the snow. They are {his} own.', night: 'Should have been home by now. The trees stand differently in the dark.', woods: 'Has been past this tree before. It was on the other side then.',
    far: 'The hill was supposed to be on the left.', child: 'Ran after {saw}, looked up, and did not know any of these trees.'
  };
  var DUSK = ['It is getting dark, and {p} is not back. {names} {have} gone out{with}.', 'One bowl was left over at supper. It was the one that belongs to {p}. {names} {have} gone out{with}, and one can hear them calling.', 'Nobody has seen {p} {since}. {names} {have} gone out{with}.'], NOON = ['Nobody has seen {p} {since}. {names} went to look.', '{p} is not at the fire, not by the water and not in bed. {names} went to look.'];
  var FOUND = ['{names} found {p} {at}, {when}. {He} had been lost {where} {since}.', '{p} had been lost {where} {since}, until {names} called loud enough. That was {when}, {at}.', 'Somebody answered. {names} found {p} {at}, {when}, after {he} had been lost {where} {since}.'], SURE = ['{names} found {p} {at}, {when}, walking the wrong way with great confidence.', '{names} found {p} {at}, {when}. {He} had not noticed that {he} was lost.'], FOUNDCHILD = ['{p} had run after {saw}, and then nothing looked like home. {names} found {him} {at}, {when}.', '{names} found {p} {at}, {when}. {Saw} got away.'];
  var ALONE = ['{p} had been lost {where} {since}, and came home alone. {how}.', '{p} is back. {He} had been lost {where} {since}. {how}.'];
  var HOW = { trail: 'There had been a path, and it was the right one', river: '{He} had followed the water down', smoke: '{He} had seen the smoke', lights: '{He} had seen a light between the trees', stars: '{He} had asked the stars, and they knew', compass: '{He} had looked at the compass, in the end', map: '{He} had turned the map the other way up', dog: 'A dog had come to fetch {him}', luck: '{He} walked out of the trees behind the houses, and was as surprised as anybody' };
  var TALE = { fog: ['the fog, and what was in it', 'the day the hills were gone'], snow: ['the white afternoon', 'footprints that went in a circle'], night: ['a night with too many trees in it', 'walking home by ear'], woods: ['a tree that kept coming back', 'the wrong side of the woods'], far: ['a hill that should have been somewhere else', 'the long way home'], child: ['the place where the butterflies go', 'being lost, and how loud an owl is'] };
  var LAND = ['Has been where nobody from here has ever been, and could not say where that is.', 'There is more behind the last hill than anybody thought. It was dark, but it was there.', 'Has seen a piece of land that nobody has a name for.'];
  var ASKED = [['Where were you?', 'Over there. Then somewhere else.'], ['I counted the trees until you came.', 'So did I.'], ['The soup is cold.', 'I could smell it from the hill.'], ['You said you would be back at noon.', 'I was. It was the wrong place.'], ['You smell like a fox.', 'I met one.'], ['I looked everywhere.', 'I was in the part that is not everywhere.']], EARLY = [['Where you?', 'There. Then there. Then here.'], ['You gone long.', 'Tree all same.'], ['Me look for you.', 'Me too.']];
  var GLAD = ['{p} is back. Has checked twice.', 'Has put {p} next to the fire, and does not intend to let {him} go anywhere tomorrow.', 'Wanted to be angry with {p}, and then it did not work.'], CROSS = ['Has not slept, thanks to {p}.', '{p} is back, and thinks it is funny. It is not funny.', 'Told {p} what could have happened. All of it, one after the other.'];
  /* On the card it is today, in the story it is told afterward. */
  function since(tick, told) {
    var t = tick % DAY, days = Math.floor(G.S.tick / DAY) - Math.floor(tick / DAY), k = t < 70 ? 0 : t < 165 ? 1 : t < 215 ? 2 : t < C.DUSK ? 3 : 4; if (days > 0) return told ? k > 3 ? 'since the evening before' : 'since the day before' : k > 3 ? 'since last night' : 'since yesterday';
    return 'since ' + (told ? ['early that morning', 'the morning', 'noon', 'the afternoon', 'the evening'] : ['early this morning', 'this morning', 'noon', 'this afternoon', 'this evening'])[k];
  }
  function when() { var t = G.date().t; return t < 45 ? 'at first light' : t < 170 ? 'in the morning' : t < C.DUSK - 60 ? 'in broad daylight' : t < C.DUSK ? 'late in the afternoon' : t < C.NIGHT ? 'just before dark' : t < 425 ? 'long after dark' : 'in the middle of the night'; }
  /* Where something is, in words that everybody at the fire would understand. */
  function place(x, y) {
    var c = G.S.map.camp, q = G.waterNear(x, y), g = G.tileAt(x, y), dx = G.dx(c.x, x), dy = y - c.y; if (q && G.dist(x, y, q.x, q.y) < 4) return 'by the water'; if (g === G.T.WOODS || g === G.T.JUNGLE) return 'under the trees'; if (g === G.T.SAND) return 'in the sand'; if (steep({ x: x, y: y })) return 'under the rocks';
    return Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx < 0 ? 'far out in the west' : 'far out in the east') : dy < 0 ? 'on the north side of the hill' : 'on the south side, in the tall grass';
  }
  var STILL = ['Has begun to wonder.', 'Has seen this tree before.', 'Is looking for the way.', 'Is following the wrong hill.', 'Would never admit it.'];
  /* js/50-sim.js: what the card says instead of what they set out to do. '' if there is nothing to say. */
  G.wayWords = function (p) {
    var l = p.lost, a = p.act, s, q; if (p.at) return '';
    if (l && l.why) { q = person(l.by); s = a && a.steps[a.i]; return 'Lost ' + WHERE[l.why] + ' ' + since(l.since) + '. ' + (l.on && q ? 'On the shoulders of ' + q.name + '.' : l.st === 'with' ? q ? 'On the way home with ' + q.name + '.' : 'On the way home.' : l.st === 'back' ? 'Knows the way again.' : l.st === 'sure' ? 'Does not know it yet.' : s && s[1] === 'under' && p.pose === 'sleep' ? 'Asleep under a tree.' : s && s[1] === 'call' ? 'Is calling.' : STILL[l.n % STILL.length]); }
    if (p.seek && a && a.type === 'seek') { q = person(p.seek.who); return !q ? '' : p.seek.on ? 'Carrying ' + q.name + ' home' : p.seek.home ? a.label : 'Looking for ' + q.name + (a.light ? ' with a light' : ''); }
    if (!a) return ''; if (a.halt) return a.halt.w || ''; if (a.turn && (s = a.steps[a.i])) { if (s[0] === 'way' || (a.steps[a.i + 1] && a.steps[a.i + 1][0] === 'way')) return a.turn; } return '';
  };
  /* Does somebody hold a hand above the eyes just now? js/62-people-art.js */
  G.looksOut = function (p) { var a = p.act, s; if (!a) return false; if (a.halt) return a.halt.k === 'look' || a.halt.k === 'beast' || a.halt.k === 'water'; s = a.steps && a.steps[a.i]; return !!s && s[0] === 'way' && s[1] === 'look'; };

  /* ================================================================ across the planet
     Travelers bend their way around what they cannot know, and once in a while they come out somewhere else and are days late. Bands keep to theirs, and so do roads, tunnels and passes. */
  var P = G.P;
  function dry(x, y) { return y > P.TOP + 40 && y < P.TOP + P.H - 40 && !P.sea(x, y) && G.landAt(x, y, 9) !== 6; }
  function clear(x0, y0, x1, y1) { var dx = P.dx(x0, x1), dy = y1 - y0, n = Math.ceil(Math.sqrt(dx * dx + dy * dy) / 13), i; for (i = 1; i < n; i++) if (!dry(P.wrap(x0 + dx * i / n), y0 + dy * i / n)) return false; return true; }
  function gate(x0, y0, x1, y1) { return (G.S.passes || NONE).some(function (q) { var a = q.ends && q.ends[0], b = q.ends && q.ends[1]; function at(e, x, y) { return e && P.dist(e[0] + 0.5, e[1] + 0.5, x, y) < 1.5; } return (at(a, x0, y0) && at(b, x1, y1)) || (at(b, x0, y0) && at(a, x1, y1)); }); }
  function lengthOf(p) { for (var i = 2, n = 0; i < p.length; i += 2) n += P.dist(p[i - 2], p[i - 1], p[i], p[i + 1]); return n; }
  function bent(l, wide) {
    var p = l.pts, out = [p[0], p[1]], i, k, n, dx, dy, d, u, o, x, y, a, b; for (i = 2; i < p.length; i += 2) {
      dx = P.dx(p[i - 2], p[i]); dy = p[i + 1] - p[i - 1]; d = Math.sqrt(dx * dx + dy * dy); n = Math.floor(d / 14); a = G.rnd() * TAU; b = G.range(-1, 1);
      if (n > 1 && !gate(p[i - 2], p[i - 1], p[i], p[i + 1])) for (k = 1; k < n; k++) { u = k / n; o = Math.sin(u * Math.PI) * Math.min(wide, d * 0.22) * (b + 0.45 * Math.sin(u * 9 + a)); x = P.wrap(p[i - 2] + dx * u - dy / d * o); y = p[i - 1] + dy * u + dx / d * o; if (dry(x, y)) out.push(Math.round(x * 10) / 10, Math.round(y * 10) / 10); }
      out.push(p[i], p[i + 1]);
    }
    return { sea: false, pts: out, len: lengthOf(out) };
  }
  G.on('voyage', function (e) {
    var t = e && e.ship, i, l, p, j, k, d, dx, dy, x, y, side, n; if (!t || e.what !== 'leave' || t.st !== 'out' || !lived() || !t.legs || /^(war|dig)$/.test(t.why) || (t.word && /^(guard|parley|warn|scout)$/.test(t.word.k)) || (G.pavedTo && G.pavedTo(t.home, t.to))) return;
    for (i = 0; i < t.legs.length; i++) {
      l = t.legs[i]; if (l.sea || l.pts.length < 4) continue; p = l.pts;
      if (!t.wrong && !t.word && /^(explore|trade)$/.test(t.why) && l.len > 70 && G.chance(0.12 / (1 + 0.25 * (G.signsOf ? G.signsOf(G.town(t.home)).length : 0)) * (t.crew.map(person).some(function (q) { return q && wayThing(q); }) ? 0.3 : 1))) {
        for (n = 0; n < 6 && !t.wrong; n++) { j = 2 * G.int(1, p.length / 2 - 1); if (gate(p[j - 2], p[j - 1], p[j], p[j + 1])) continue; dx = P.dx(p[j - 2], p[j]); dy = p[j + 1] - p[j - 1]; d = Math.sqrt(dx * dx + dy * dy) || 1; side = G.chance(0.5) ? 1 : -1; k = G.range(50, 120); x = P.wrap(p[j - 2] + dx * 0.6 - dy / d * k * side); y = p[j - 1] + dy * 0.6 + dx / d * k * side; if (dry(x, y) && clear(p[j - 2], p[j - 1], x, y) && clear(x, y, p[j], p[j + 1])) { p = p.slice(0, j).concat([x, y], p.slice(j)); t.wrong = { x: x, y: y }; } }
      }
      l = bent({ pts: p }, 16); if (t.wrong && !t.wrong.late) t.wrong.late = Math.max(1, Math.round((l.len - t.legs[i].len) / G.P.STEP)); t.legs[i] = l;
    }
    t.len = Math.round(t.legs.reduce(function (n, l) { return n + l.len; }, 0));
  });
  var wentTo = G.wentTo;
  G.wentTo = function (t, x0, y0, x1, y1) {
    var w = t.wrong, l; if (wentTo) wentTo(t, x0, y0, x1, y1); if (!w || w.told || t.st !== 'out' || P.dist(w.x, w.y, x1, y1) > 1) return; w.told = 1; l = t.crew.map(person).filter(Boolean); if (!l.length) return; t.news = t.news || []; if (t.why === 'explore') t.news.push('a valley that was not supposed to be there');
    G.log('voyage', fill(G.pick(WRONG), l[0], { names: G.list(l.map(function (q) { return q.name; })), days: w.late === 1 ? 'a day' : G.politics && G.politics.count ? G.politics.count(w.late) + ' days' : w.late + ' days', they: l.length > 1 ? 'they' : l[0].sex === 'f' ? 'she' : 'he', were: l.length > 1 ? 'were' : 'was', look: l.length > 1 ? 'stand' : 'stands' }), { who: t.crew });
    l.forEach(function (q) { q.bother.travel = Math.min(100, (q.bother.travel || 0) + 10); });
  };
  var WRONG = ['{names} came over the last hill, and it was the wrong hill. It will take {days} longer.', '{names} {look} in a valley that nobody had told them about. {They} {were} meant to be somewhere else by now, and will be {days} late.', '{names} walked for a long time with the sun on the wrong side. It will take {days} longer.'];

  /* ================================================================ what a whisper can ask for: js/44-hints.js */
  G.wayWish = {
    find: function (p, q, k) { var a; if (!q || q.at || q.town !== p.town) return null; if (astray(q) && (q.lost.st === 'sure' || q.lost.st === 'doubt')) { p.seek = { who: q.id, t: G.S.tick, n: 0 }; odd.add(p.id); a = seekAct(p); return a; } return k ? null : G.acts.make('talk', 'Looking for ' + q.name, [['meet', q.id], ['do', 'greet', q.id], ['speak', q.id], ['do', 'talked', q.id], ['do', 'whisper']], { with: q.id, hint: 1 }); },
    /* Once around: out to one side, a look, along, another look, and home. */
    walk: function (p, long) {
      var c = G.S.map.camp, a = G.rnd() * TAU, side = G.chance(0.5) ? 1 : -1, r = long ? 17 : 12, steps = [], i, j, x, y, s; for (i = 0; i < (long ? 4 : 3); i++) { for (j = 0, s = null; j < 5 && !s; j++) { x = c.x + Math.cos(a + side * i * 0.9) * (r - j * 2); y = c.y + Math.sin(a + side * i * 0.9) * (r - j * 2) * 0.75; s = G.acts.spot(x, y, 1); } if (s) steps.push(go(s.x, s.y), ['way', i % 2 ? 'look' : 'smell', G.int(20, 32)]); }
      s = G.acts.spot(c.x, c.y, 5); if (s) steps.push(go(s.x, s.y)); return steps.length > 2 ? G.acts.make('stroll', long ? 'Going the long way round' : 'Taking a walk', steps.concat([['do', 'enjoyed', 24], ['do', 'whisper']]), { hint: 1 }) : null;
    }
  };
  STEP.smell = function (p, a, s) { p.pose = a.n < 10 ? 'stand' : 'think'; p.dir = 0; return a.n >= s[2] ? 1 : 0; };
  G._.ways = { manner: manner, easy: easy, sheet: sheet, lostAct: lostAct, seekAct: seekAct, found: found, missed: missed, arrive: arrive, end: end, bent: bent, moments: MOMENT, aside: ASIDE, turnAside: turnAside, plan: plan, why: WHERE, how: HOW, words: [DOUBT, DUSK, NOON, FOUND, SURE, FOUNDCHILD, ALONE, HOW, TALE, LAND, ASKED, EARLY, GLAD, CROSS, WRONG], fill: fill, since: since, when: when, place: place };          // for tests
})();
