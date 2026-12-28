/* Garden of Two — what people hold, wear and carry: tools in the hand, loads in the arms and on the head. It is part of the picture of the person (js/62-people-art.js), with the hand around the handle. */
(function () {
  'use strict';
  var B = G._.body, turned = {}, grips = {};

  /* ---- tools of our own ----
     Some things are one picture in the stores and many tools in the hand: with iron tools people fell, dig, mine and hoe. '_axe iron' is the axe among them. Drawn like every item: the handle at the lower left, the head at the upper right. */
  var METAL = { iron: 'w1234', bronze: 'XxvtV', copper: 'eJtWV', stone: '12345', wood: 'edcba' }, OF = { iron_tools: 'iron', bronze_tools: 'bronze', copper_axe: 'copper', bronze_knife: 'bronze', sword: 'iron', hoe: 'iron', sickle: 'iron', stone_pick: 'stone', stone_axe: 'stone', o_stone_hammer: 'stone', o_copper_hammer: 'copper', o_bronze_hammer: 'bronze', o_iron_hammer: 'iron', o_stick_hammer: 'wood', o_log_hammer: 'wood', digging_stick: 'wood', stick: 'wood' };
  B.metalOf = function (id) { return OF[id] || (/iron|steel/.test(id) ? 'iron' : /bronze|gold/.test(id) ? 'bronze' : /copper/.test(id) ? 'copper' : /stone|flint|hand_axe/.test(id) ? 'stone' : /stick|log|plank|wood/.test(id) ? 'wood' : 'iron'); };
  /* a light, b plain, c dark, d deep: the metal; the handle in wood. */
  var SHAPE = {
    axe: ['................', '.......ab.......', '......aabbd.....', '.....aabbdde....', '.....abbbd.ec...', '......bbd.ec....', '.......d.ec.....', '........ec......', '.......ec.......', '......ec........', '.....ec.........', '....ec..........', '...ec...........', '..ec............', '..c.............', '................'],
    pick: ['................', '.....aab........', '...aabbbbd..e...', '..ab...bbbdec...', '..b......bbd....', '.........ebbb...', '........ec.bb...', '.......ec..bbc..', '......ec....bc..', '.....ec.....bd..', '....ec.......d..', '...ec...........', '..ec............', '..c.............', '................', '................'],
    spade: ['................', '...........aab..', '..........aabb..', '.........aabbc..', '.........abbcd..', '.........bbcd...', '........ecd.....', '.......ec.......', '......ec........', '.....ec.........', '....ec..........', '...ec...........', '.eec............', '.ecc............', '..c.............', '................'],
    hoe: ['................', '................', '.........eec....', '........ec.ab...', '.......ec..abb..', '......ec...abbc.', '.....ec....bbcd.', '....ec......cd..', '...ec...........', '..ec............', '.ec.............', '.c..............', '................', '................', '................', '................'],
    hammer: ['................', '................', '.......aab......', '......aabbc.....', '......abbccd....', '.......bccdec...', '........cdec....', '.........ec.....', '........ec......', '.......ec.......', '......ec........', '.....ec.........', '.....c..........', '................', '................', '................'],
    sickle: ['................', '......aabb......', '....aab..bbc....', '...ab......bc...', '...b........c...', '............bc..', '............bc..', '...........bc...', '..........bc....', '........bbd.....', '.......ec.......', '......ec........', '.....ec.........', '....ec..........', '....c...........', '................'],
    scythe: ['................', '....aabbbbc.....', '...ab....bbbc...', '..a........bbec.', '...........eec..', '..........ec....', '.........ec.....', '........ec......', '.......ec.......', '......ecec......', '.....ec..c......', '....ec..........', '..eec...........', '..c.............', '................', '................'],
    knife: ['................', '................', '................', '................', '.........ab.....', '........abb.....', '.......abb......', '......abb.......', '......bb........', '.....ec.........', '....ec..........', '....c...........', '................', '................', '................', '................'],
    broom: ['................', '............ee..', '..........eeeec.', '.........eEEec..', '.........eEecc..', '........oeec....', '.......ecc......', '......ec........', '.....ec.........', '....ec..........', '...ec...........', '..ec............', '.ec.............', '.c..............', '................', '................'],
    ladle: ['................', '..........ec....', '.........eecc...', '.........eccc...', '.........ecc....', '........ec......', '.......ec.......', '......ec........', '.....ec.........', '....ec..........', '...ec...........', '..ec............', '..c.............', '................', '................', '................'],
    pole: ['..............e.', '.............ec.', '............ec..', '...........ec...', '..........ec....', '.........ec.....', '........ec......', '.......ec.......', '......ec........', '.....ec.........', '....ec..........', '...ec...........', '..ec............', '..c.............', '................', '................'],
    saw: ['................', '..............b.', '............babb', '..........babbb.', '........babbbd..', '.......abbbd....', '......abbd......', '.....eebd.......', '....ee.d........', '...ee.ec........', '...e.ec.........', '...eec..........', '...cc...........', '................', '................', '................'],
    spear: ['.......................a', '.....................aa.', '....................abb.', '...................abbd.', '...................bbd..', '..................ecd...', '.................ec.....', '................ec......', '...............ec.......', '..............ec........', '.............ec.........', '............ec..........', '...........ec...........', '..........ec............', '.........ec.............', '........ec..............', '.......ec...............', '......ec................', '.....ec.................', '....ec..................', '...ec...................', '..ec....................', '.ec.....................', '.c......................'],
    club: ['................', '..........eec...', '.........eeccb..', '.........eccb...', '........eccb....', '.......eccb.....', '.......ecb......', '......ec........', '.....ec.........', '....ec..........', '...ec...........', '...c............', '................', '................', '................', '................']
  };
  /* The edge of an axe is on the side that comes first when it strikes. */
  ['axe'].forEach(function (k) { var r = SHAPE[k]; SHAPE[k] = r.map(function (l, y) { return l.split('').map(function (c, x) { return r[15 - x][15 - y]; }).join(''); }); });
  function own(id) { var q = id.slice(1).split(' '), m = METAL[q[1]] || METAL.iron, map = { a: m[1], b: m[2], c: 'c', d: m[4], o: 'q' }, r = SHAPE[q[0]] || SHAPE.club, head = /^(axe|pick|spade|hoe|hammer|sickle|scythe|knife|saw|spear)$/.test(q[0]); return new G.Px(r[0].length, r.length).stamp(0, 0, r.map(function (l, j) { return l.replace(/[abcdo]/g, function (c, i) { return c === 'c' && head && i > 0 && l[i - 1] !== 'e' && l[i - 1] !== 'c' && l[i - 1] !== '.' ? m[3] : map[c]; }); })).contour(); }
  function iconOf(id, n) { return id[0] === '_' ? own(id) : G._.iconPx(id, n); }
  /* What somebody has in the hand for this movement, when their tool is `id`: iron tools are an axe, a pick or a spade. */
  var AS = { chop: 'axe', mine: 'pick', dig: 'spade', hoe: 'hoe', mow: 'sickle', hammer: 'hammer', carve: 'knife', throw: 'spear', saw: 'saw' };
  B.handy = function (name, id) {
    var k = AS[name], m = id && B.metalOf(id); if (!k) return id && G.art.icons[id] && !/^(stone|pot|quern|ui_.*|crucible|bellows|storage_jar|basket|cord|sewing_machine|bone_needle|spindle|book|writing|paper|net)$/.test(id) && !G._.bulky(id) ? id : null;
    if (name === 'throw' && /spear/.test(id || '')) return '_spear ' + (id === 'wooden_spear' ? 'wood' : m); if ((k === 'spade' || k === 'hoe') && m === 'wood') return '_pole'; if (k === 'sickle' && /knife|hand_axe/.test(id || '')) return '_knife ' + m; if (k === 'saw') return '_saw ' + (id === 'saw' ? 'bronze' : m); if (k === 'hammer' && id === 'hand_axe') return '_hammer stone'; if (id && /^o_/.test(id) && !/hammer|axe|pick|shovel|hoe|knife/.test(id) && G.art.icons[id]) return id;
    return '_' + k + ' ' + (m === 'wood' && k !== 'hammer' ? 'stone' : m || 'stone');
  };
  /* Too big or too round to be held by a handle. */
  G._.bulky = function (id) { var g = gripOf(id); return g[0] - g[1] > -4; };
  /* Which way the picture of a thing points, where it is not up to the right. */
  B.POINTS = { saw: 90 };

  /* The picture of a thing, turned: deg 0 points straight up, 90 forward, 180 down; the pictures themselves lie at 45. Turning is slow, so whatever has been turned is kept, in steps of 15 degrees. */
  function pictured(id, deg, flip, f) {
    var def = G.art.icons[id], n = def && def.film ? f % def.n : 0, d = Math.round((deg - (B.POINTS[id] || 45)) / 15) * 15, key = id + '|' + d + '|' + (flip ? 1 : 0) + '|' + n, p = turned[key], base; if (p) return p;
    base = turned[id + '|' + n] || (turned[id + '|' + n] = iconOf(id, n)); p = d ? roomy(base).turned(d / 360) : roomy(base); if (flip) p = p.flip(); return (turned[key] = p);
  }
  /* A turned square needs more room than a straight one. */
  function roomy(p) { var n = p.w > 16 ? 36 : 24, k = (n - p.w) >> 1; return p.roomy || (p.roomy = new G.Px(n, n).blit(p, k, k)); }
  /* Where a hand takes hold of a thing: near the lower left end of its handle. Counted from the middle of the picture. */
  function gripOf(id) {
    var g = grips[id], p, x, y, best = 99, a, b, k, n; if (g) return g; p = iconOf(id, 0); n = p.w; for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (p.d[y * n + x] !== '.' && x - y < best) { best = x - y; a = x; b = y; }
    if (best === 99) return (grips[id] = [0, 0]); k = B.GRIP[id]; if (k === undefined) k = best < -5 ? 3 : 2; n = (n - 1) / 2; return (grips[id] = [a + k - n, b - k - n]);
  }
  B.GRIP = { '_spear wood': 9, '_spear stone': 9, '_spear iron': 9, '_spear bronze': 9, '_spear copper': 9, musket: 4, '_club wood': 2 };          // how far from the end, where three pixels are not right
  /* A tool in the hand at x, y. It points where deg says, forward being the way they look. */
  B.held = function (P, id, x, y, deg, m, f) {
    var g = gripOf(id), d = Math.round((deg - (B.POINTS[id] || 45)) / 15) * 15 * Math.PI / 180, p = pictured(id, deg, m < 0, f || 0), u = g[0] * Math.cos(d) - g[1] * Math.sin(d), v = g[0] * Math.sin(d) + g[1] * Math.cos(d), n = p.w, ox = Math.round(x - (n - 1) / 2 - u * m), oy = Math.round(y - (n - 1) / 2 - v), i, j, c;
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) if ((c = p.d[j * n + i]) !== '.') P.set(ox + i, oy + j, c);
  };
  /* Something carried, at its full size, its middle at x, y. */
  B.thing = function (P, id, x, y, f) { var p = pictured(id, 45, false, f || 0), i, j, c; x = Math.round(x) - 12; y = Math.round(y) - 12; for (j = 0; j < 24; j++) for (i = 0; i < 24; i++) if ((c = p.d[j * 24 + i]) !== '.') P.set(x + i, y + j, c); };
  /* The lowest row of its picture that has something in it, for whatever stands on a head. */
  B.floorOf = function (id) { var p = pictured(id, 45, false, 0), j; if (p.floor === undefined) for (j = 23; j >= 0; j--) if (p.d.slice(j * 24, j * 24 + 24).some(function (c) { return c !== '.'; })) { p.floor = j; break; } return p.floor || 0; };

  /* ---- food ---- */
  /* Is this eaten out of a bowl, with a spoon? */
  B.bowl = function (id) { return /stew|soup|porridge|milk|honey|broth|beer|wine|tea|juice|yog|pudding|rice|noodle|curry/.test(id); };
  function two(id) { var n = {}, l; if (two['.' + id]) return two['.' + id]; G._.iconPx(id).d.forEach(function (c) { if (c !== '.' && c !== 'k' && c !== 'K') n[c] = (n[c] || 0) + 1; }); l = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }); return (two['.' + id] = [l[0] || 'd', l[1] || l[0] || 'c']); }
  B.colorsOf = two;
  /* What they eat, small, in the hand: a bite of it, or a bowl with a spoon. */
  B.food = function (P, g) {
    var q = g.J.food, a = g.at(g.aN[1]), b, c = two(q.id), m = g.side ? g.m : -1; if (g.back) return;
    if (q.bowl) { b = g.at(g.aF[1]); b = [b[0] - 3, b[1] - 3]; P.stamp(b[0], b[1], ['.' + c[0] + c[0] + c[1] + c[0] + '.', 'dccccb', '.cccb.', '..bb..']); P.set(a[0] + m, a[1] - 1, 'd').set(a[0] + m * 2, a[1] - 2, c[0]); return; }
    if (q.bite) { P.set(a[0] + (m > 0 ? 1 : -2), a[1] - 1, c[0]).set(a[0] + (m > 0 ? 1 : -2), a[1] - 2, c[1]); return; } P.set(a[0] + (m > 0 ? 0 : -1), a[1] - 2, c[0]).set(a[0] + (m > 0 ? 1 : 0) - 1 + (m > 0 ? 1 : -1), a[1] - 2, c[0]).set(a[0] + (m > 0 ? 1 : -2), a[1] - 1, c[1]).set(a[0] + (m > 0 ? 1 : -2), a[1] - 3, c[0]).set(a[0] + (m > 0 ? 0 : -1), a[1] - 3, c[0]);
  };

  /* ---- loads ---- */
  /* How somebody carries this: in the arms or on the head. Always the same for the same person and the same thing. */
  B.bears = function (v, p) {
    var c = p.carry, id = c && c.id; if (!id || v.stage === 'baby') return null; if (c.parts) return 'arms'; return G.hash(p.id || 1, id.length * 7 + id.charCodeAt(0), 46) < (v.stage === 'child' ? 0 : v.sex === 'f' ? 0.45 : 0.12) ? 'head' : 'arms';
  };
  G.on && G.on('loaded', function () { turned = {}; grips = {}; });
})();
