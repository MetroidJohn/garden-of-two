/* Garden of Two — spare time. A day is long (js/00-core.js: G.C.STEPS), and what a village needs is often done before it is over. Then nobody stands about: they go for a walk, sit by the water, show a child
   how a knot goes, mend something that was good enough, call on a friend, or sit for a while with somebody who has died. js/40-mind.js asks for it when nothing presses and there is no work left.
   None of it brings the village anything but a little practice and a better mood, and none of it costs anything.
     G.spare(p, evening, night)   something to do, or null
     G.spareDo(p, a, s)           the steps ['do', 'spare', what, ...]
     p.day.free                   {kind: how often today}: whoever has done something twice would rather do something else */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, NONE = [];
  function person(id) { return G.byId(G.S.people, id); }
  function near(p, q, r) { return Math.abs(G.dx(p.x, q.x)) <= r && Math.abs(p.y - q.y) <= r; }
  function camp() { return G.S.map.camp; }
  function pick(l) { return l[Math.floor(G.rnd() * l.length)]; }
  function act(type, label, steps, more) { return G.acts.make(type, label, steps, more); }
  function to(s) { return G.acts.goSpot(s); }
  function low(id) { return G.nameOf(id).toLowerCase(); }
  function home(p) { var b = p.home && G.byId(G.S.builds, p.home); return b && b.town === p.town && b.k !== 'site' ? b : null; }
  function built(k) { var l = G.built(k); return l.length ? pick(l) : null; }
  function best(p) { var k, b = null; for (k in p.skill) if (SHOWS[k] && p.skill[k] > 14 && (!b || p.skill[k] > p.skill[b])) b = k; return b; }
  function up(p, k, n) { p.need[k] = Math.min(100, p.need[k] + n); }
  function learn(p, k, n) { p.skill[k] = Math.min(100, (p.skill[k] || 0) + (100 - (p.skill[k] || 0)) * 0.012 * n * Math.max(0.05, G.share())); }

  /* What somebody does who is good at something and has nothing to do, and what a child is shown. {t: what they hold} */
  var ALONE = {
    craft: ['Carving a spoon that nobody asked for', 'Trying a knot that is said to be impossible', 'Sharpening something that was sharp', 'Making a handle fit a little better'],
    build: ['Stacking stones, to see how high it goes', 'Knocking on a wall and listening', 'Straightening a post that has always been like this', 'Drawing a house in the dust, with one room too many'],
    hunt: ['Throwing at a stump', 'Walking without a sound, for practice', 'Whistling like a bird. A bird answers', 'Reading tracks around the camp. Mostly their own'],
    fish: ['Mending a net that has no hole', 'Showing somebody with both hands how long it was', 'Looking at the river, and knowing where they are'],
    cook: ['Trying a new herb on something old', 'Tasting, and thinking about it', 'Writing nothing down, and remembering all of it'],
    farm: ['Pulling up weeds that were in nobody\u2019s way', 'Letting earth run through the fingers', 'Looking at the sky, and nodding'],
    gather: ['Sorting pebbles by color', 'Turning over stones to see who lives there', 'Coming back with nothing, and pleased with it'],
    study: ['Counting something for the second time', 'Drawing in the sand, and wiping it away', 'Asking why, and not finding out yet', 'Watching a shadow move'],
    art: ['Humming the same four notes', 'Drawing a deer on a flat stone', 'Looking at a piece of bark as if it had said something', 'Dancing a little, where nobody sees it'],
    care: ['Sorting dried leaves by their smell', 'Going from door to door, asking how it is today', 'Rolling up strips of cloth, all the same size']
  }, HOLDS = { craft: 'rock_knife', build: 'stone', cook: 'pot', farm: 'digging_stick', study: 'stick', art: 'charcoal', fish: 'net' };
  var SHOWS = {
    craft: ['how a knot goes', 'which side of a stone is the sharp one', 'how to hold a knife'], build: ['how to put one stone on two others', 'why a roof is not flat'], hunt: ['how to walk without a sound', 'what a hoof looks like in the mud'],
    fish: ['how to hold still for longer than a fish', 'where the big ones sleep'], cook: ['what goes into the pot last', 'how to tell that it is done'], farm: ['how deep a seed likes to be', 'which green is a weed'],
    gather: ['which berries are for birds only', 'where mushrooms hide'], study: ['how to count past ten', 'where the sun goes'], art: ['how to draw a deer that can stand', 'a song with nine verses'], care: ['which leaf is good for a cut', 'how to sit with somebody']
  };
  var WALKS = ['Taking a walk', 'Walking once around everything', 'Out for a walk, with no errand at all', 'Going to see whether the hill is still there', 'Walking off a thought', 'Taking the long way to nowhere'],
    WATER = ['Skipping stones', 'Watching the water go by', 'Feet in the water, saying nothing', 'Looking at the other side'],
    WASH = ['Washing at the water', 'Washing behind the ears', 'Rinsing out a shirt', 'Washing a face that will not stay clean'],
    CLOUDS = ['Lying in the grass, looking for animals in the clouds', 'Lying in the sun', 'Doing nothing, and doing it well', 'Listening to the grass'],
    TIDY = ['Sweeping in front of the door', 'Airing the beds', 'Stuffing moss into a gap in the wall', 'Moving the woodpile to the other side', 'Beating the dust out of everything', 'Putting things back where they belong'],
    ADVICE = ['Watching others work, and nodding', 'Giving advice at the building site', 'Holding the other end of something', 'Asking when it will be finished'],
    STORES = ['Counting the stores. It is all there', 'Looking whether the lid is on', 'Restacking what somebody stacked badly'],
    GRAVE = ['Telling {q} the news', 'Sitting for a while with {q}', 'Bringing {q} a flower', 'Asking {q} what to do'],
    WATERS = ['Watering flowers that would have managed', 'Moving a snail to the other side', 'Talking to a flower. It has grown'],
    CHASE = ['Chasing {q} around the fire', 'Being a bear for {q}', 'Carrying {q} on the shoulders', 'Losing a race against {q}, on purpose'],
    THINKS = ['Turning something over in the head', 'Looking at the fire, thinking of something else', 'Trying to remember a dream'],
    READS = ['Reading the same page twice', 'Reading, and moving the lips', 'Reading out loud, to nobody'],
    WRITES = ['Writing a letter that will not be sent', 'Writing down what it was like today', 'Making a list of lists'],
    CAR = ['Washing the car', 'Looking under the hood, and closing it again', 'Polishing something that will be dusty tomorrow'];
  function named(l, q) { return pick(l).replace('{q}', q.name); }
  /* Somebody of their own who has died and lies not far from here. */
  function buried(p) {
    var l = G.S.gone, i, q, o, x, y; if (!l || !l.length) return null; o = G.P.originOf(p.town);
    for (i = l.length - 1; i >= 0 && i > l.length - 60; i--) { q = l[i]; if (!q.spot || q.town !== p.town || !(q.id === p.mom || q.id === p.dad || q.mate === p.id || q.mom === p.id || q.dad === p.id)) continue; x = G.dx(o.x, q.spot[0]); y = q.spot[1] - o.y; if (Math.abs(G.dx(x, camp().x)) < 45 && Math.abs(y - camp().y) < 34) return { id: q.id, name: q.name, x: x, y: y }; }
    return null;
  }
  function child(p, from, to) { var l = G.folk(), i, q, b = null, bs = -1, s; for (i = 0; i < l.length; i++) { q = l[i]; if (q === p || G.age(q) < from || G.age(q) >= to || !near(p, q, 26) || !G.acts.free(q)) continue; s = (p.kids.indexOf(q.id) >= 0 ? 60 : 0) + (p.bond[q.id] || 0) * 0.4 + G.rnd() * 20; if (s > bs) { bs = s; b = q; } } return b; }
  function around(p, r, a) { var c = camp(); return G.acts.spot(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 0.75, 4); }

  /* w: how much they feel like it, 0 for not at all. o: {a: age, t: hour, evening, night, sky, dry, cold, known} */
  var KINDS = {
    talk: { w: function (p, o) { return 2.6; }, act: function (p) { return G.acts.talk(p); } },
    fun: { w: function (p, o) { return 2 + p.trait.playful * 2; }, act: function (p) { return G.acts.fun(p); } },
    walk: { w: function (p, o) { return o.dry && !o.night ? 1.6 + p.trait.curious * 1.6 : 0; }, act: function (p) {
      var a = G.rnd() * 6.283, r = G.range(12, 24), s = around(p, r, a), u = around(p, r * G.range(0.7, 1.1), a + G.range(0.7, 1.4)); if (!s) return null;
      return act('stroll', pick(WALKS), [to(s), ['pose', 'stand', G.int(16, 40)]].concat(u ? [to(u), ['pose', G.chance(0.5) ? 'sit' : 'stand', G.int(20, 50)]] : [], [['do', 'enjoyed', 12]]));
    } },
    water: { w: function (p, o) { return o.dry && !o.cold && !o.night ? 1.5 : 0; }, act: function (p) { var w = G.waterNear(p.x, p.y); return w && act('rest', pick(WATER), [to(w), ['pose', 'sit', G.int(70, 130)], ['do', 'enjoyed', 12]]); } },
    wash: { w: function (p, o) { return !o.cold && o.t < 110 ? 1.4 : 0.2; }, act: function (p) { var w = G.waterNear(p.x, p.y); return w && act('rest', pick(WASH), [to(w), ['pose', 'work', G.int(36, 60)], ['do', 'enjoyed', 5]]); } },
    clouds: { w: function (p, o) { return o.dry && !o.cold && !o.evening && !o.night ? 1 + p.trait.playful * 0.8 : 0; }, act: function (p) { var s = G.acts.spot(p.x, p.y, 6); return s && act('rest', pick(CLOUDS), [to(s), ['pose', 'sit', G.int(70, 140)], ['do', 'enjoyed', 10]]); } },
    alone: { w: function (p, o) { return o.a >= 12 && !o.night ? 2.2 : 0; }, act: function (p) {
      var k = best(p) || 'gather', b = home(p), s = b ? G.acts.spot(b.x + b.w / 2, b.y + b.h + 1, 3) : G.acts.spot(p.x, p.y, 5), h = HOLDS[k]; if (!s) return null; if (h && !(G.RAW[h] || (G.S.stock[h] || 0) > 0)) h = null;
      return act('goal', pick(ALONE[k]), [to(s), ['craft', G.int(60, 120), h], ['do', 'spare', 'did', k]], { skill: k });
    } },
    tidy: { w: function (p, o) { return o.a >= 10 && home(p) && !o.night ? 1.1 + p.trait.careful * 1.4 : 0; }, act: function (p) { var b = home(p), s = G.acts.spot(b.x + b.w / 2, b.y + b.h + 0.6, 2); return s && act('goal', pick(TIDY), [to(s), ['pose', 'work', G.int(40, 70)], ['do', 'enjoyed', 5]]); } },
    show: { w: function (p, o) { return o.a >= 22 && !o.night && best(p) ? 1 + p.trait.kind * 1.6 + (o.a > 60 ? 1.4 : 0) : 0; }, act: function (p) {
      var q = child(p, 5, 17), k = best(p), n = G.int(80, 130); return q && act('teach', 'Showing ' + q.name + ' ' + pick(SHOWS[k]), [['meet', q.id], ['do', 'spare', 'show', q.id, n], ['pose', 'talk', n], ['do', 'spare', 'taught', q.id, k]], { with: q.id });
    } },
    chase: { w: function (p, o) { return o.a >= 16 && !o.night && p.kids.length ? 1.5 + p.trait.playful * 1.5 : 0; }, act: function (p) {
      var q = child(p, 2, 11), s; if (!q || p.kids.indexOf(q.id) < 0) return null; s = G.acts.spot(q.x, q.y, 5); return s && act('play', named(CHASE, q), [['meet', q.id], ['do', 'spare', 'play', q.id], ['pose', 'dance', 34], to(s), ['pose', 'dance', 30], ['do', 'enjoyed', 16], ['do', 'spare', 'played', q.id]], { with: q.id });
    } },
    grave: { w: function (p, o) { return o.a >= 14 && o.dry && !o.night && buried(p) ? 0.7 + (p.grief > G.S.tick ? 2 : 0) : 0; }, act: function (p) { var q = buried(p), s = q && G.acts.spot(q.x, q.y, 2); return s && act('visit', named(GRAVE, q), [to(s), ['pose', 'sit', G.int(70, 120)], ['do', 'enjoyed', 6]]); } },
    advice: { w: function (p, o) { return o.a >= 16 && !o.night && G.built('site').length ? 0.8 + (o.a > 55 ? 1.6 : 0) : 0; }, act: function (p) { var b = built('site'), s = b && G.acts.spot(b.x + b.w / 2, b.y + b.h + 1, 3); return s && act('idle', pick(ADVICE), [to(s), ['pose', 'stand', 30], ['pose', 'talk', 26], ['pose', 'stand', 20], ['do', 'enjoyed', 5]]); } },
    stores: { w: function (p, o) { return o.a >= 16 && !o.night && G.built('stock').length ? 0.4 + p.trait.careful * 0.9 : 0; }, act: function (p) { return act('idle', pick(STORES), [G.acts.toPile(), ['pose', 'stand', 24], ['pose', 'work', 26], ['pose', 'think', 14]]); } },
    flowers: { w: function (p, o) { return !o.cold && !o.night ? 0.8 + p.trait.kind * 0.7 : 0; }, act: function (p) { var n = G.nearestNode('flower', p.x, p.y, {}); return n && G.dist(p.x, p.y, n.x, n.y) < 30 ? act('flowers', pick(WATERS), [['go', n.x, n.y, 1, 1, 1], ['pose', 'work', 30], ['pose', 'stand', 20], ['do', 'enjoyed', 8]]) : null; } },
    thinks: { w: function (p, o) { return o.a >= 12 ? 0.6 + p.trait.curious * 0.7 : 0; }, act: function (p) { var s = G.acts.spot(p.x, p.y, 4); return s && act('rest', pick(THINKS), [to(s), ['pose', 'think', G.int(50, 90)]]); } },
    reads: { w: function (p, o) { return o.a >= 9 && (G.S.stock.book || 0) > 0 ? 1.6 + p.trait.curious : 0; }, act: function (p) { var b = built('library') || home(p), s = b ? G.acts.spot(b.x + b.w / 2, b.y + b.h + 0.6, 2) : G.acts.spot(p.x, p.y, 4); return s && act('rest', pick(READS), [to(s), ['hold', G.int(80, 150), 'book'], ['do', 'spare', 'did', 'study']]); } },
    writes: { w: function (p, o) { return o.a >= 14 && (G.S.stock.paper || 0) > 1 ? 0.9 : 0; }, act: function (p) { var b = home(p), s = b ? G.acts.spot(b.x + b.w / 2, b.y + b.h + 0.6, 2) : G.acts.spot(p.x, p.y, 4); return s && act('rest', pick(WRITES), [to(s), ['hold', G.int(70, 120), 'paper'], ['do', 'enjoyed', 8]]); } },
    car: { w: function (p, o) { return o.a >= 18 && o.dry && !o.night && G.built('car').length ? 1 : 0; }, act: function (p) { var b = built('car'); return b && act('idle', pick(CAR), [G.acts.toBuild(b), ['pose', 'work', G.int(50, 80)], ['do', 'enjoyed', 6]]); } },
    fire: { w: function (p, o) { return o.evening || o.cold ? 3 : 0.3; }, act: function (p) { return G.acts.fireside(p); } },
    stars: { w: function (p, o) { return (o.evening || o.night) && o.t > C.DUSK + 26 && o.sky === 'clear' && o.a >= 4 ? 2 + p.trait.curious * 2 : 0; }, act: function (p) { return G.acts.stars(p); } }
  };

  G.spare = function (p, evening, night) {
    var S = G.S, a = G.age(p), sky = S.sky.kind, d, o, k, n, l = [], sum = 0, i, r, x, tries; if (G.steps() < 2 || a < 5 || p.sick || p.guest || p.carry || !p.day) return null;
    if (G.folk().length < 2 && a < 12) return null;
    o = { a: a, t: G.date().t, evening: !!evening, night: !!night, sky: sky, dry: !/rain|storm|snow|blizzard|hail/.test(sky), cold: p.need.warm < 46 }; d = p.day.free || (p.day.free = {});
    for (k in KINDS) { n = KINDS[k].w(p, o); if (!(n > 0)) continue; n /= 1 + 1.6 * (d[k] || 0); sum += n; l.push([n, k]); }
    for (tries = 0; tries < 3 && l.length; tries++) {
      r = G.rnd() * sum; for (i = 0; i < l.length - 1 && (r -= l[i][0]) > 0; i++); k = l[i][1]; sum -= l[i][0]; l.splice(i, 1);
      x = KINDS[k].act(p); if (x) { d[k] = (d[k] || 0) + 1; return x; }
    }
    return null;
  };
  G.spareDo = function (p, a, s) {
    var q, k = s[2]; if (k === 'did') { learn(p, s[3], 0.5); up(p, 'joy', 6); return 1; }
    q = person(s[3]); if (!q || q.town !== p.town || q.at) return k === 'show' || k === 'play' ? -1 : 1;
    if (k === 'show' || k === 'play') { if (!G.acts.free(q)) return -1; G.release(q); q.act = k === 'show' ? act('learn', 'Listening to ' + p.name, [['pose', 'sit', s[4]]], { with: p.id }) : act('play', 'Playing with ' + p.name, [['pose', 'dance', 34], ['meet', p.id], ['pose', 'dance', 24], ['do', 'enjoyed', 20]], { with: p.id }); return 1; }
    if (k === 'taught') { learn(q, s[4], 1.2); up(p, 'company', 12); up(q, 'company', 12); G.bond(p, q, 1.6); return 1; }
    if (k === 'played') { up(p, 'company', 16); up(q, 'company', 16); G.bond(p, q, 2); G.fx('heart', q.x, q.y - 0.8); }
    return 1;
  };
})();
