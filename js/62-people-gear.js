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
    twig: ['................', '................', '................', '................', '................', '..........e.....', '.........ec.....', '........ec......', '.......ec.......', '......ec........', '.....ec.........', '.....c..........', '................', '................', '................', '................'],
    club: ['................', '..........eec...', '.........eeccb..', '.........eccb...', '........eccb....', '.......eccb.....', '.......ecb......', '......ec........', '.....ec.........', '....ec..........', '...ec...........', '...c............', '................', '................', '................', '................']
  };
  /* The edge of an axe is on the side that comes first when it strikes. */
  ['axe'].forEach(function (k) { var r = SHAPE[k]; SHAPE[k] = r.map(function (l, y) { return l.split('').map(function (c, x) { return r[15 - x][15 - y]; }).join(''); }); });
  function own(id) { var p, q = id.slice(1).split(' '), m = METAL[q[1]] || METAL.iron, map = { a: m[1], b: m[2], c: 'c', d: m[4], o: 'q' }, r = SHAPE[q[0]] || SHAPE.club, head = /^(axe|pick|spade|hoe|hammer|sickle|scythe|knife|saw|spear)$/.test(q[0]); p = new G.Px(r[0].length, r.length).stamp(0, 0, r.map(function (l, j) { return l.replace(/[abcdo]/g, function (c, i) { return c === 'c' && head && i > 0 && l[i - 1] !== 'e' && l[i - 1] !== 'c' && l[i - 1] !== '.' ? m[3] : map[c]; }); })); p.plain = true; return p; }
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
  B.POINTS = { saw: 90, candle: 0, mine_lamp: 0, oil_lamp: 0, lantern: 0 };

  /* The picture of a thing, turned: deg 0 points straight up, 90 forward, 180 down; the pictures themselves lie at 45. Turning is slow, so whatever has been turned is kept, in steps of 15 degrees. */
  function pictured(id, deg, flip, f) {
    var def = G.art.icons[id], n = def && def.film ? f % def.n : 0, d = Math.round((deg - (B.POINTS[id] === undefined ? 45 : B.POINTS[id])) / 15) * 15, key = id + '|' + d + '|' + (flip ? 1 : 0) + '|' + n, p = turned[key], base; if (p) return p;
    base = turned[id + '|' + n] || (turned[id + '|' + n] = iconOf(id, n)); p = d ? roomy(base).turned(d / 360) : roomy(base); if (flip) p = p.flip(); p.plain = base.plain; return (turned[key] = p);
  }
  /* A turned square needs more room than a straight one. */
  function roomy(p) { var n = p.w > 16 ? 36 : 24, k = (n - p.w) >> 1; return p.roomy || (p.roomy = new G.Px(n, n).blit(p, k, k)); }
  /* Where a hand takes hold of a thing: near the lower left end of its handle. Counted from the middle of the picture. */
  function gripOf(id) {
    var g = grips[id], p, x, y, best = 99, a, b, k, n; if (g) return g; p = iconOf(id, 0); n = p.w; for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (p.d[y * n + x] !== '.' && x - y < best) { best = x - y; a = x; b = y; }
    if (best === 99) return (grips[id] = [0, 0]); k = B.GRIP[id]; if (k === undefined) k = best < -5 ? 3 : 2; n = (n - 1) / 2; return (grips[id] = [a + k - n, b - k - n]);
  }
  B.GRIP = { '_spear wood': 9, '_spear stone': 9, '_spear iron': 9, '_spear bronze': 9, '_spear copper': 9, musket: 4, '_club wood': 2 };          // how far from the end, where three pixels are not right
  /* How long the handle is before and behind the hand, for tools of our own: drawn as a stroke, so that it is straight and light in every direction. */
  var SHAFT = { axe: [8, 3], pick: [8, 3], spade: [9, 4], hoe: [9, 4], hammer: [5, 2], sickle: [1, 2], scythe: [9, 4], knife: [1, 1], broom: [7, 4], ladle: [8, 3], saw: [1, 1], spear: [20, 10], pole: [12, 5], twig: [7, 2], club: [2, 2] };
  /* A tool in the hand at x, y. It points where deg says, forward being the way they look. Gives true if the picture brings its own line. */
  B.held = function (P, id, x, y, deg, m, f) {
    var k = id[0] === '_' && id.slice(1).split(' ')[0], g, d, p, u, v, n, ox, oy, i, j, c, s, t, px, py, w, met;
    if (k === 'spear' || k === 'pole' || k === 'twig') { met = METAL[id.split(' ')[1]] || METAL.wood; s = SHAFT[k]; t = Math.round(deg / 5) * 5 * Math.PI / 180; u = Math.sin(t) * m; v = -Math.cos(t); stroke(P, x - u * s[1], y - v * s[1], x + u * s[0], y + v * s[0]); if (k === 'spear') for (i = -1; i < 6; i++) { w = i < 0 ? 0 : i < 2 ? 1 : i < 4 ? 0.6 : 0; px = x + u * (s[0] + i); py = y + v * (s[0] + i); P.set(px, py, met[2]); if (w) P.set(px - v * w, py + u * w, met[u > 0 || v < 0 ? 1 : 3]).set(px + v * w, py - u * w, met[u > 0 || v < 0 ? 3 : 1]); } return false; }
    if (id === 'flower') { P.line(x, y + 2, x + m, y - 3, 'h').set(x + m * 2, y - 1, 'i'); P.stamp(x + m - 2, y - 8, ['.BC..', 'BCxCq', 'CxvxC', '.CxCq', '..Cq.']); return false; }
    g = gripOf(id); d = Math.round((deg - (B.POINTS[id] === undefined ? 45 : B.POINTS[id])) / 15) * 15 * Math.PI / 180; p = pictured(id, deg, m < 0, f || 0); u = g[0] * Math.cos(d) - g[1] * Math.sin(d); v = g[0] * Math.sin(d) + g[1] * Math.cos(d); n = p.w; ox = Math.round(x - (n - 1) / 2 - u * m); oy = Math.round(y - (n - 1) / 2 - v);
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) if ((c = p.d[j * n + i]) !== '.') P.set(ox + i, oy + j, c);
    if (k && SHAFT[k] && SHAFT[k][0] > 2) { s = SHAFT[k]; t = Math.round(deg / 15) * 15 * Math.PI / 180; u = Math.sin(t) * m; v = -Math.cos(t); stroke(P, x - u * s[1], y - v * s[1], x + u * (s[0] - 1), y + v * (s[0] - 1)); } return !p.plain;
  };
  /* A shaft of wood, two pixels, the light one toward the light. */
  function stroke(P, x0, y0, x1, y1) { var flat = Math.abs(x1 - x0) > Math.abs(y1 - y0); P.line(x0 + (flat ? 0 : 1), y0 + (flat ? 1 : 0), x1 + (flat ? 0 : 1), y1 + (flat ? 1 : 0), 'c').line(x0, y0, x1, y1, 'e'); }
  /* The same thing half as large, for what one turns over in both hands. */
  function tiny(id) {
    var p = pictured(id, B.POINTS[id] === undefined ? 45 : B.POINTS[id], false, 0), key = id + '|small', q = turned[key], x, y, i, j, n, c, best, k; if (q) return q; q = new G.Px(10, 10); q.plain = true;
    for (y = 0; y < 10; y++) for (x = 0; x < 10; x++) { n = {}; best = null; for (j = 0; j < 2; j++) for (i = 0; i < 2; i++) { c = p.get(4 + Math.floor((x + i * 0.5 + 0.2) * 1.6), 4 + Math.floor((y + j * 0.5 + 0.2) * 1.6)); if (c === 'k' || c === 'K') c = '.'; n[c] = (n[c] || 0) + (c === '.' ? 0.9 : 1); if (best === null || n[c] > n[best]) best = c; } q.d[y * 10 + x] = best; }
    return (turned[key] = q);
  }
  B.little = function (P, id, x, y) { var p = tiny(id), i, j, c; for (j = 0; j < 10; j++) for (i = 0; i < 10; i++) if ((c = p.d[j * 10 + i]) !== '.') P.set(x - 5 + i, y - 5 + j, c); };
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

  /* ================================================================ what they have with them (js/43-gear.js: p.gear = {hand, back, belt, face, feet, wrap}) ================================================================ */
  function shape(id) { var it = (G.item && G.item(id)) || {}; return it.form || id; }
  function use(id) { return G.useOfGear ? G.useOfGear(id) : null; }
  function carries(id) { return !!(id && G.carries && G.carries(id)); }
  function wide(id) { var k = id && shape(id); return k === 'cart' || k === 'wheelbarrow'; }
  function tool(id) { return !!(G.INV && G.INV[id] && G.INV[id].tool); }
  /* Five tones of what a thing is made of. */
  function tones(id) { var it = (G.item && G.item(id)) || {}, m = it.mat && G.MATS && G.MATS[it.mat]; return m ? [m[0] === '.' ? m[1] : m[1], m[1], m[2], m[3], m[3]] : /basket/.test(shape(id)) ? ['X', 'E', 'e', 'd', 'c'] : it.paint ? B.ramp(it.paint[0]) : ['E', 'e', 'd', 'c', 'b']; }
  /* Where the load lies: in what they have in the hand or on the back, or nowhere, and then the arms are full. */
  B.loadIn = function (p) {
    var g = p.gear, id = p.carry && p.carry.id; if (!g || !id || p.carry.parts) return null; if (wide(g.hand)) return 'hand'; if (g.back && /sledge|yoke/.test(shape(g.back)) && carries(g.back)) return 'back'; return g.hand && carries(g.hand) ? 'hand' : g.back && carries(g.back) ? 'back' : null;
  };
  /* How somebody carries this: in the arms or on the head. Always the same for the same person and the same thing. */
  B.bears = function (v, p) {
    var c = p.carry, id = c && c.id; if (!id || v.stage === 'baby' || B.loadIn(p)) return null; if (c.parts) return 'arms'; return G.hash(p.id || 1, id.length * 7 + id.charCodeAt(0), 46) < (v.stage === 'child' ? 0 : v.sex === 'f' ? 0.45 : 0.12) ? 'head' : 'arms';
  };
  /* A picture in signs: 1 to 4 the thing from light to dark, L and M what lies in it. mirrored for somebody who looks to the left. */
  function draw(P, x, y, rows, t, load, m) { var c = load ? two(load) : null, i, j, q, w = rows[0].length; for (j = 0; j < rows.length; j++) for (i = 0; i < w; i++) { q = rows[j][m < 0 ? w - 1 - i : i]; if (q === '.') continue; if (q === 'L' || q === 'M') { if (!c) { if (q === 'M' || j > 0) q = t[4]; else continue; } else q = q === 'L' ? c[0] : c[1]; } else if (q >= '1' && q <= '4') q = t[+q]; P.set(x + i, y + j, q); } }
  var ART = {
    basket: ['..LMLL..', '.LMLLMLL', '11111112', '23232323', '.232323.', '..3434..'], bucket: ['.LLMLL.', '1111112', '2212233', '.44444.', '.212233', '.21223.'], box: ['1111111', 'www5w11', 'ww555w1', 'www5w11', '1111112'], tray: ['.LMLLMLLML.', '11111111122', '.333333333.'],
    pack: ['.111.', '11122', '12223', '44444', '12233', '12223', '12233', '.333.'], packback: ['..1111..', '.112222.', '11222233', '44444444', '12222233', '12211233', '12233233', '.122233.', '..3333..'], bag: ['11112', '12223', '12133', '.333.'],
    cart: ['.....LMLLMLLMLL...', '...LMLLLMLLMLLLML.', '.11111111111111112', '.23222322232223223', '.23222322232223223', '.33333333333333334'], cartfront: ['.....LMLLML.....', '...LMLLLMLLML...', '..1111111111112.', '..2322232223223.', '..2322232223223.', '..3333333333334.', '...4444444444...'],
    barrow: ['...LMLLMLL...', '.LMLLLMLLMLL.', '1111111111112', '.12222222233.', '..122222333..'], barrowfront: ['..LMLLML..', '.111111112.', '.12222223..', '..122233...', '...3443....'],
    sledge: ['....LMLLMLLML..', '..LMLLLMLLMLLL.', '.11111111111112', '1..2...2...2..3', '.22222222222222'], sledgefront: ['..LMLLMLL..', '.LMLLLMLLM.', '11111111112', '.2........3', '.2........3'], pail: ['1..2', '.44.', 'LLML', '1122', '1223', '.23.'],
    lantern: ['..5..', '.545.', '34445', '3xXv5', '4XwX5', '4xXv5', '34445'], pouch: ['.4.', '122', '123', '233'], skin: ['.4.', '.1.', '122', '123', '.23'], round: ['xvt', 'vwt', 'ttW']
  };
  function hangs(P, x, y, name, id, load, m) { var a = ART[name], w = a[0].length; draw(P, x - (w >> 1), y, a, tones(id), load, m || 1); }
  /* The thin handle of a basket has no line of its own. */
  function handle(P, x, y, c) { P.set(x - 3, y + 2, c[3]).set(x - 2, y + 1, c[2]).set(x - 1, y, c[1]).set(x, y, c[2]).set(x + 1, y + 1, c[2]).set(x + 2, y + 2, c[3]); }
  function rope(P, x0, y0, x1, y1, c) { var i, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (i = 0; i <= n; i++) P.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n + Math.sin(i / n * 3.14) * 1.4), c || (i & 1 ? 'c' : 'd')); }
  function add(J, k, fn) { var old = J[k]; J[k] = old ? function (P, g) { old(P, g); fn(P, g); } : fn; }
  var LONG = { chop: 1, mine: 1, dig: 1, farm: 1, reap: 1, hunt: 1 };
  function long(id) { var t = G.INV && G.INV[id] && G.INV[id].tool, k; if (/hammer/.test(shape(id))) return true; if (!t || /knife|hook|net/.test(id)) return false; for (k in t) if (LONG[k]) return true; return !!t.fight; }
  /* The picture of a tool that somebody only has with them: iron tools are an axe on the way to the wood. */
  function slim(id) { var m = B.metalOf(id); return /^(iron_tools|bronze_tools|stone_axe|copper_axe)$/.test(id) ? '_axe ' + m : id === 'stone_pick' ? '_pick stone' : id === 'hoe' ? '_hoe iron' : id === 'sickle' ? '_sickle iron' : /spear/.test(id) ? '_spear ' + (id === 'wooden_spear' || id === 'spear_thrower' ? 'wood' : 'stone') : id === 'digging_stick' || id === 'stick' || id === 'lever' ? '_pole' : id === 'saw' ? '_saw bronze' : /knife/.test(id) ? '_knife ' + m : /hammer/.test(id) ? '_hammer ' + m : /shovel/.test(shape(id)) ? '_spade ' + m : /rake/.test(shape(id)) ? '_hoe wood' : id; }
  B.slim = slim;

  /* Movements in which the hands are free for whatever somebody has with them, and those in which one sees nothing of it at all. */
  var FREE = /^(walk|stand|stand_shift|stand_scratch|stand_behind|stand_hip|stand_sway|stand_folded|stand_stretch|listen|talk|talk_point|smell|march|lead)$/, NONE = /^(sleep|bed|swim|ride|bench|row|drive)$/;
  /* Changes the joints of a picture for what they have with them, and says what has to be drawn where. */
  B.equip = function (J, name, f, v, view, p, o) {
    var g = p.gear, s = view > 1, back = view === 1, free = FREE.test(name), walks = name === 'walk' || name === 'march', load = p.carry && p.carry.id && !p.carry.parts ? p.carry.id : null, has = B.loadIn(p), k, id, a = p.armed; if (NONE.test(name) || v.stage === 'baby') return J;
    if (o.looks && free && !p.carry && !p.umbrella) J.N = { on: 'head', h: s ? [4.4, 0, 0.4] : [2.6, -1.4, -0.2], e: [-0.2, 1, -0.2] };
    if (o.band) J.band = o.band; if (g && g.wrap && use(g.wrap) === 'warm' && shape(g.wrap) === 'mittens') J.mitt = tones(g.wrap);
    if (v.umbrella && (free || /^sit|^listen/.test(name))) { umbrella(J, v, view, s); return J; }
    if ((p.tool === 'bow' || a && a.w === 'bow' || g && g.hand === 'bow') && !(g && g.back) && v.stage !== 'child') quiver(J, s, back);
    if (a) arms(J, name, f, v, view, p, o, free, walks, s, back);
    else if (free && !p.carry && !J.load && /^(bow|sling|bolas)$/.test(p.tool)) { J.tool = null; if (p.tool === 'bow') lowBow(J, s, back); else dangle(J, p.tool, f, walks, s, back); }
    if (!g) return J;
    /* ---- on the back ---- */
    if (g.back && shape(g.back) !== 'shield') {
      id = g.back; k = shape(id); (function (id, k, n) {
        if (k === 'sledge') {
          if (!free && name !== 'carry') return; if (s) { J.lean = (J.lean || 0) + 2; J.N = { h: [-4.4, 0, -7], e: [-1, 0.4, -0.2] }; add(J, 'under', function (P, q) { draw(P, q.X + (q.m > 0 ? -28 : 13), q.Y - 6, ART.sledge, tones(id), n, -q.m); }); add(J, 'last', function (P, q) { var h = q.at(q.aN[1]); rope(P, h[0], h[1], q.X - q.m * 13, q.Y - 3); }); }
          else if (back) add(J, 'last', function (P, q) { hangs(P, q.X, q.Y + 2, 'sledgefront', id, n); rope(P, q.X - 3, q.Y - 11, q.X - 4, q.Y + 3); rope(P, q.X + 3, q.Y - 11, q.X + 4, q.Y + 3); }); else add(J, 'under', function (P, q) { hangs(P, q.X + 9, q.Y - 15, 'sledgefront', id, n); });
        } else if (k === 'yoke') {
          if (!free && name !== 'carry') return; J.N = { h: s ? [4, 0, 1.6] : [1, 3.4, 1.4], e: [-0.4, 1, -0.4] }; if (!s) J.F = { h: [1, 3.4, 1.4], e: [-0.4, 1, -0.4] };
          add(J, 'after', function (P, q) { var h = q.at(q.shoN), y = h[1] - 2, i, x = s ? h[0] : q.at(q.neck)[0], sway = walks ? [0, 1, 0, -1][f & 3] : 0; for (i = -12; i <= 12; i++) P.set(x + i, y + (Math.abs(i) > 9 ? 1 : 0), i < 4 ? 'e' : 'd').set(x + i, y + 1 + (Math.abs(i) > 9 ? 1 : 0), 'b'); [-12, 12].forEach(function (u) { for (i = 2; i < 5; i++) P.set(x + u, y + i, '4'); hangs(P, x + u + sway, y + 5, 'pail', id, n || 'ui_water'); }); });
        } else if (k === 'shoulder_bag') add(J, back ? 'over' : 'after', function (P, q) { var h = q.at(q.hip), n0 = q.at(q.neck), t = tones(id), i, x = h[0] + (s ? -2 * q.m : back ? -4 : 4), d = x - n0[0]; for (i = 1; i < 7; i++) if (!s) P.set(n0[0] - d + Math.round(d * 2 * i / 7), n0[1] + 1 + i, t[3]); hangs(P, x, h[1] + 1, 'bag', id, n); });
        else if (carries(id)) { if (s) add(J, 'under', function (P, q) { var h = q.at(q.neck); draw(P, h[0] - (q.m > 0 ? 7 : -3), h[1] + 1, ART.pack, tones(id), null, q.m); if (n) draw(P, h[0] - (q.m > 0 ? 7 : -3), h[1] - 1, ['.LML.', 'LMLLM'], tones(id), n, 1); }); else if (back) add(J, 'over', function (P, q) { var h = q.at(q.neck); hangs(P, h[0], h[1] + 1, 'packback', id, n); if (n) hangs2(P, h[0], h[1] - 1, n); }); else add(J, 'over', function (P, q) { var h = q.at(q.neck), t = tones(id), i; for (i = 1; i < 6; i++) P.set(h[0] - 3, h[1] + i, t[3]).set(h[0] + 3, h[1] + i, t[3]); }); }
      })(id, k, has === 'back' ? load : null);
    }
    /* ---- on the belt ---- */
    if (g.belt && !back) { id = g.belt; add(J, 'over', function (P, q) { var h = q.at(q.hip), n = use(id), x = h[0] + (s ? -q.m : 3); hangs(P, x, h[1] + 1, n === 'thirst' ? 'skin' : n === 'way' ? 'round' : 'pouch', id, null); }); }
    /* ---- in the hand ---- */
    id = g.hand; k = id && shape(id);
    if (id && wide(id)) wheels(J, id, k, has === 'hand' ? load : null, f, s, back, free, walks);
    else if (id && !p.tool && !J.load && (free || name === 'carry')) {
      if (k === 'tray') { J.N = J.F = { h: [5.6, s ? 0 : -0.4, -5.4] }; if (!back) add(J, 'after', function (P, q) { var h = q.at(q.aN[1]); hangs(P, s ? h[0] + q.m : q.X, h[1] - 3, 'tray', id, has === 'hand' ? load : null); }); }
      else if (k === 'medicine_chest' || k === 'bucket' || k === 'basket' || (carries(id) && !tool(id))) { basket(J, id, k, has === 'hand' ? load : null, s, back); }
      else if (use(id) === 'stick') stick(J, f, s, back, walks, id);
      else if (use(id) === 'light' && k !== 'torch') { J.N = { h: s ? [4.4, 0, -5] : [2.4, 1.2, -6.4] }; if (!back) add(J, 'after', function (P, q) { var h = q.at(q.aN[1]); hangs(P, h[0], h[1] + 1, 'lantern', id, null); }); }
      else if (id === 'bow') lowBow(J, s, back); else if (id === 'sling' || id === 'bolas') dangle(J, id, f, walks, s, back);
      else if (long(id) || use(id) === 'build') shoulder(J, slim(id), s, back);
      else if (tool(id) && !G._.bulky(id)) { J.tool = { id: slim(id), deg: s ? 60 : 30 }; J.N = { h: s ? [3.4, 0, -6.4] : [2, 1, -7] }; }
    }
    /* ---- under the shoes ---- */
    if (g.feet && use(g.feet) === 'snow') { id = g.feet; k = shape(id); add(J, 'over', function (P, q) { var t = tones(id); [q.lF, q.lN].forEach(function (l) { var a = q.at(l.ankle), y = q.Y - 1 - Math.round(l.up), i, n = k === 'skis' ? 9 : 4; if (s) for (i = -n + 1; i <= n; i++) P.set(a[0] + q.m * i, y - (i === n ? 1 : 0), t[i < 0 ? 3 : 2]); else for (i = -1; i <= (k === 'skis' ? 4 : 1); i++) P.set(a[0] - 1, y + i, t[2]).set(a[0], y + i, t[3]).set(a[0] + (k === 'skis' ? 0 : 1), y + i, t[3]); }); }); }
    return J;
  };
  function hangs2(P, x, y, load) { draw(P, x - 3, y, ['.LMLL.', 'LMLLML'], ['e', 'e', 'd', 'c', 'b'], load, 1); }
  /* A basket on the arm: before them from the side, at the hip from the front. */
  function basket(J, id, k, load, s, back) {
    J.F = s ? { h: [6, 0, -4.8], e: [-1, 0.4, -0.5] } : { h: [2, 2, -6], e: [-0.6, 1, -0.2] }; add(J, back ? 'under' : 'after', function (P, q) { var h = q.at(q.aF[1]), y = h[1] + 2, x = h[0] + (s ? q.m : 0), c = tones(id); if (k === 'medicine_chest') { hangs(P, x, y, 'box', id, null); return; } hangs(P, x, y, k === 'bucket' ? 'bucket' : 'basket', id, load); });
    if (!back) add(J, 'last', function (P, q) { var h = q.at(q.aF[1]); handle(P, h[0] + (s ? q.m : 0), h[1], k === 'medicine_chest' || k === 'bucket' ? ['1', '2', '3', '4', '5'] : tones(id)); });
  }
  /* The walking stick: its foot stays on the ground while the body moves past it, then it swings forward. */
  function stick(J, f, s, back, walks, id) { J.N = { h: s ? [walks ? [5.4, 5, 4.4, 4, 3.6, 3.8, 4.6, 5.4][f] : 4.6, 0, -6] : [3, 1.6, -6], e: [-0.8, 0.8, -0.2] }; add(J, 'after', function (P, q) { var h = q.at(q.aN[1]), x, lift = walks && f > 4 && f < 7 ? 2 : 0, m = s ? q.m : -1, i, n, t = tones(id); if (back) return; x = s ? q.X + m * (walks ? [11, 8, 4, 1, -3, -1, 5, 10][f] : 8) : h[0] - 1; n = q.Y - 1 - lift - h[1] + 3; for (i = 0; i <= n; i++) P.set(Math.round(h[0] + (x - h[0]) * i / n), h[1] - 3 + i, t[i < 2 ? 1 : 2]).set(Math.round(h[0] + (x - h[0]) * i / n) + 1, h[1] - 3 + i, t[4]); }); if (back) add(J, 'under', function (P, q) { var h = q.at(q.aN[1]), i, t = tones(id); for (i = h[1] - 3; i < q.Y; i++) P.set(h[0] + 1, i, t[2]).set(h[0] + 2, i, t[4]); }); }
  /* Over the shoulder: the hand before the chest, the head of the axe behind them. */
  function shoulder(J, id, s, back) { if (back) { J.N = { h: [4, -2, -2.4] }; add(J, 'last', function (P, q) { var h = q.at(q.shoN); B.lined(P, function (N) { return B.held(N, id, h[0] - 1, h[1] + 3, 25, 1, 0); }); }); return; } J.N = { h: s ? [2.4, 0, -2.6] : [4.4, -1.4, -3.4], e: [s ? 0.4 : -0.7, 0.8, -0.9] }; if (s) J.tool = { id: id, deg: -66, slide: 3 }; else add(J, 'under', function (P, q) { var h = q.at(q.shoN); B.held(P, id, h[0] + 1, h[1] + 4, 25, -1, 0); }); }
  /* The cart and the wheelbarrow are pushed ahead; whoever works has left them standing behind. */
  function wheels(J, id, k, load, f, s, back, free, walks) {
    var cart = k === 'cart'; function side(P, q, x0, m) { var t = tones(id), w = cart ? 18 : 13, y = q.Y - (cart ? 13 : 11), x = m > 0 ? x0 : x0 - w + 1; draw(P, x, y, ART[cart ? 'cart' : 'barrow'], t, load, m); if (cart) P.wheel(x + (m > 0 ? 10 : 7), q.Y - 5, 4.6, m * f * 0.075, { spokes: 5 }); else { P.wheel(x + (m > 0 ? 11 : 1), q.Y - 4, 3, m * f * 0.075, { spokes: 5 }); P.line(x + (m > 0 ? 3 : 9), y + 5, x + (m > 0 ? 2 : 10), q.Y - 1, t[3]); } }
    if (free) { J.N = J.F = { h: [5.6, s ? 0 : 0.6, -6.6], e: [-1, 0.6, -0.2] }; J.lean = (J.lean || 0) + (s ? 1 : 0); }
    if (s) { if (free) { add(J, 'after', function (P, q) { side(P, q, q.X + q.m * 9, q.m); }); add(J, 'last', function (P, q) { var h = q.at(q.aN[1]); P.line(h[0], h[1], q.X + q.m * 10, q.Y - (cart ? 9 : 8), 'e').line(h[0], h[1] + 1, q.X + q.m * 10, q.Y - (cart ? 8 : 7), 'c'); }); } else add(J, 'under', function (P, q) { side(P, q, q.X - q.m * 9, -q.m); }); return; }
    function facing(P, q, y) { var t = tones(id); draw(P, q.X - (cart ? 8 : 5), y, ART[cart ? 'cartfront' : 'barrowfront'], t, load, 1); if (cart) for (var i = 0; i < 10; i++) { var u = i === 0 || i === 9 ? 0 : 1, mid = i === 4 || i === 5; if (u) P.set(q.X - 9, y + 2 + i, t[1]).set(q.X + 9, y + 2 + i, t[3]); P.set(q.X - 8, y + 2 + i, mid ? '3' : t[2]).set(q.X - 7, y + 2 + i, t[4]).set(q.X + 8, y + 2 + i, mid ? '3' : t[2]).set(q.X + 7, y + 2 + i, t[3]); } else P.line(q.X, y + 4, q.X, y + 7, t[3]).line(q.X + 1, y + 4, q.X + 1, y + 7, t[4]); }
    if (free ? back : !back) add(J, 'under', function (P, q) { facing(P, q, q.Y - 20); }); else add(J, 'after', function (P, q) { facing(P, q, q.Y - 6); });
  }
  /* Under the umbrella, in the colors of whoever holds it. */
  function umbrella(J, v, view, s) {
    J.N = { h: s ? [4, 0, -2.4] : [4, -0.6, -2.6], e: [-0.6, 0.9, -0.6] };
    J.last = function (P, g) { B.lined(P, function (N) { var h = g.at(g.aN[1]), n = g.at(g.neck), k = g.z.trunk === 'k', W = k ? 9 : 11, H = k ? 7 : 8, low = n[1] - 9, mid = n[0] + (s ? g.m : 0), tip = low - H, t = g.tones.K || g.tones.M, x, y, u, r, q, e; for (y = n[1] + 1; y <= h[1] + 3; y++) if (y < h[1] - 1 || y > h[1]) P.set(h[0] - (g.m > 0 ? 1 : 0), y, y > h[1] + 1 ? 'c' : '3'); for (y = tip; y <= low; y++) for (x = -W; x <= W; x++) { u = x / W; r = (y - tip) / H; if (r < 1 - Math.sqrt(1 - u * u * 0.98)) continue; q = (Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5) * 5; e = Math.abs(q - Math.floor(q) - 0.5) * 2; if (y > low - 2 + e * 2.4) continue; N.set(mid + x, y, (Math.floor(q) & 1 ? ['w', 'w', '1', '2', '3'] : t)[u + r * 0.5 < -0.35 ? 1 : u + r * 0.4 < 0.55 ? 2 : 3]); } N.set(mid, tip - 1, '3').set(mid, tip - 2, '2'); }); };
  }

  /* ================================================================ weapons ================================================================ */
  /* How a weapon is carried by somebody who only walks or stands there: upright, over the shoulder, or low in the hand. */
  function arms(J, name, f, v, view, p, o, free, walks, s, back) {
    var a = p.armed, w = p.tool === a.w || !p.tool ? a.w : null; if (a.s) shield(J, s, back, o, free, name); if (!w || !free || J.load || p.carry) return; J.tool = null;
    if (/spear|lever|digging|hoe|stick/.test(w)) { J.N = { h: s ? [4.4, 0, -4.4 + (walks ? f & 1 : 0) * 0.4] : [3, 1.4, -4.6], e: [-0.7, 0.9, -0.2] }; J.tool = { id: slim(w), deg: s ? 5 : 0 }; }
    else if (w === 'musket') { J.N = { h: s ? [3.4, 0, -5.4] : [3.4, -0.6, -5.4] }; J.tool = { id: w, deg: s ? -20 : 0 }; }
    else if (w === 'bow') lowBow(J, s, back); else if (w === 'sling' || w === 'bolas') dangle(J, w, f, walks, s, back);
    else { J.N = { h: s ? [2.6 + (walks ? [-2, -1, 0, 1, 1.6, 1, 0, -1][f] : 0), 0, -7.4] : [1.4, 1.4, -7.4] }; J.tool = { id: slim(w), deg: s ? 65 : 40 }; }
    if (back && J.tool) J.tool.deg = 20;
  }
  /* A bow in the hand of somebody who does not shoot right now. */
  function lowBow(J, s, back) { J.N = { h: s ? [3, 0, -6] : [1.4, 1.4, -7] }; add(J, back ? 'under' : 'after', function (P, q) { B.bow(P, q.at(q.aN[1]), s ? q.m : back ? 1 : -1, 3); }); }
  /* Arrows on the back, their feathers over the shoulder. */
  function quiver(J, s, back) {
    add(J, s || !back ? 'under' : 'over', function (P, q) { var h = q.at(q.neck), m = s ? q.m : back ? -1 : 1, x = h[0] - m * (s ? 5 : 3), y = h[1] + (back ? 1 : 0), i; if (!s && !back) x = h[0] + 5; for (i = 0; i < 10; i++) P.set(x - (i > 5 ? m : 0), y + i, i === 1 ? 'x' : 'J').set(x + 1 - (i > 5 ? m : 0), y + i, i === 1 ? 'v' : 't').set(x + 2 - (i > 5 ? m : 0), y + i, i === 1 ? 't' : 'W'); [[0, 3], [1, 5], [2, 4]].forEach(function (k, n) { for (i = 1; i <= k[1]; i++) P.set(x + k[0] + (i > 3 ? m : 0), y - i, i > 1 ? (n === 1 ? 'r' : 'w') : 'e'); }); });
    if (!s && !back) add(J, 'over', function (P, q) { var h = q.at(q.neck), i; for (i = 0; i < 8; i++) P.set(h[0] + 3 - i, h[1] + 1 + i, 'W'); });
  }
  /* A sling or the three stones, hanging from the hand and swinging with every step. */
  function dangle(J, id, f, walks, s, back) { J.N = { h: s ? [2.4, 0, -6.6] : [1.6, 1.4, -7] }; add(J, back ? 'under' : 'after', function (P, q) { var h = q.at(q.aN[1]), w = walks ? [0, 1, 1, 0, 0, -1, -1, 0][f & 7] : 0, n = id === 'sling' ? 1 : 3, i, j, x, y; for (i = 0; i < n; i++) { for (j = 1; j < 6 - (i & 1); j++) P.set(h[0] + Math.round(((n > 1 ? i - 1 : 0) * 1.4 + w) * j / 5), h[1] + j, j & 1 ? 'E' : 'd'); x = h[0] + Math.round((n > 1 ? i - 1 : 0) * 2 + w); y = h[1] + 6 - (i & 1); if (n > 1) P.set(x, y, '2').set(x + 1, y, '4').set(x, y + 1, '4'); else P.set(x - 1, y, 't').set(x, y, '2').set(x + 1, y, 'W').set(x, y + 1, 'W'); } }); }
  /* A round shield in the colors of the side they are on. */
  var ROUND = ['...1111...', '.11222211.', '.12222223.', '1222442223', '1224114223', '1224145223', '1222442233', '.12222233.', '.12222333.', '...3333...'];
  function shield(J, s, back, o, free, name) {
    var t = o.band ? [o.band[0], o.band[0], o.band[1], o.band[2], '3'] : ['x', 'v', 't', 'W', '3']; if (s && !/^(slash|thrust|guard)$/.test(name) && !free) return; J.F = s ? { h: [5.4, 0, -4.4 + (name === 'guard' ? 2 : 0)] } : { h: [4, 0.8, -5] };
    if (!s && !back) add(J, 'last', function (P, q) { B.lined(P, function (N) { var h = q.at(q.aF[1]); draw(N, h[0] - 4, h[1] - 5, ROUND, t, null, 1); }); }); else add(J, back ? 'under' : 'after', function (P, q) { var h = q.at(q.aF[1]); draw(P, h[0] - 5 + (s ? 0 : -1), h[1] - 5, ROUND, t, null, 1); });
  }
  /* A bow in the hand at a: bent by `bend` pixels toward m. */
  B.bow = function (P, a, m, bend, pull) { var r = 9, i, k, x; for (i = -r; i <= r; i++) { k = i / r; x = a[0] + m * Math.round(2 - bend * k * k); P.set(x, a[1] + i, Math.abs(i) > r - 2 ? 'b' : i < 0 ? 'e' : 'c').set(x - m, a[1] + i, Math.abs(i) > r - 2 ? 'b' : i < 0 ? 'd' : 'b'); } x = a[0] + m * Math.round(1 - bend); if (!pull) P.line(x, a[1] - r + 1, x, a[1] + r - 1, 'w'); };
  /* Which blow it is, by what they have in the hand. */
  B.fights = function (p) { var w = p.tool; return !w ? 'punch' : w === 'musket' ? 'fire' : w === 'bow' ? 'shoot' : /spear|lever|digging|hoe/.test(w) ? 'thrust' : 'slash'; };
  G.on && G.on('loaded', function () { turned = {}; grips = {}; });
})();
