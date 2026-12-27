/* A ready-made village for trying out the display, the panels and the Claude link without the real simulation.
   G.fixture() fills G.S. Nothing in here is used by the game itself. */
G.fixture = function (opt) {
  opt = opt || {};
  var C = G.C, W = C.W, H = C.H, T = G.T || (G.T = { GRASS: 0, MEADOW: 1, WOODS: 2, SAND: 3, GRAVEL: 4, SHALLOW: 5, DEEP: 6, CLIFF: 7, HEDGE: 8, GARDEN: 9, ICE: 10, DRY: 11, JUNGLE: 12 });
  var now = C.DAY * (C.YEAR * 21 + (opt.day === undefined ? 3 : opt.day)) + (opt.t === undefined ? 120 : opt.t);
  var S = G.S = {
    v: 1, seed: 7, rng: 7, tick: now, next: 1,
    map: { w: W, h: H, t: new Uint8Array(W * H), seen: new Uint8Array(W * H), wear: new Uint8Array(W * H), camp: { x: 47, y: 36 }, garden: { x: 47, y: 35, rx: 11, ry: 8 }, bridgeSpot: { x: 60, y: 34 } },
    sky: { kind: opt.sky || 'clear', until: now + 900 },
    nodes: [], animals: [], builds: [], people: [], gone: [], stock: {}, known: {}, projects: [], custom: {}, pool: [], log: []
  };
  var m = S.map, x, y, i, at = function (x, y) { return y * W + x; }, r = G.seeded(11), used = {};
  function river(y) { return 62 + Math.round(3 * Math.sin(y / 6)); }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    var t = T.GRASS, n = G.hash(x >> 2, y >> 2, 3), d = Math.pow((x - 47) / 11.5, 2) + Math.pow((y - 35) / 8.5, 2), rv = river(y);
    if (x < 30 + n * 6) t = T.WOODS; else if (x > 72 - n * 6) t = T.MEADOW;
    if (y < 6 + n * 3) t = T.CLIFF; else if (y < 12 + n * 3) t = T.GRAVEL;
    if (y > 60 + n * 3) t = T.SAND;
    if (y > 64) t = T.DEEP; else if (y > 62) t = T.SHALLOW;
    if (Math.abs(x - rv) <= 1 && y > 5) t = x === rv ? T.DEEP : T.SHALLOW;
    if (Math.abs(x - rv) <= 1 && (y === 22 || y === 23 || y === 50 || y === 51)) t = T.SHALLOW;
    if (x > 104 && x < 134 && (t === T.MEADOW || t === T.GRASS)) t = T.DRY;
    if (y < 3 + n * 2 || y > H - 4 - n * 2) t = T.ICE;
    if (d < 1.16) t = T.HEDGE;
    if (d < 0.98) t = T.GARDEN;
    if (t === T.HEDGE && (Math.abs(x - 47) < 2 || Math.abs(y - 35) < 2)) t = T.GARDEN;
    m.t[at(x, y)] = t;
    m.seen[at(x, y)] = Math.pow((x - 47) / 34, 2) + Math.pow((y - 36) / 27, 2) < 1 + 0.25 * (G.hash(x >> 1, y >> 1, 9) - 0.5) ? 1 : 0;
  }
  function trail(ax, ay, bx, by, v) { var n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)), i, px, py; for (i = 0; i <= n; i++) { px = Math.round(ax + (bx - ax) * i / n); py = Math.round(ay + (by - ay) * i / n + Math.sin(i / 2) * 0.8); m.wear[at(px, py)] = v; if (r() < 0.4) m.wear[at(px, py + 1)] = v - 20; } }
  trail(47, 38, 47, 58, 160); trail(47, 37, 30, 35, 140); trail(48, 37, 60, 36, 150); trail(41, 37, 41, 48, 255);
  function put(k, x, y, extra) { var g = G.NODE[k].gives, have = {}, id; for (id in g) have[id] = Math.round(g[id].max * (0.3 + 0.7 * r())); S.nodes.push(Object.assign({ id: G.id(), k: k, x: x, y: y, v: r(), have: have, cut: 0 }, extra)); used[at(x, y)] = 1; }
  put('oldtree', 46, 29); used[at(47, 29)] = 1;
  [['figtree', 40, 31], ['figtree', 54, 32], ['figtree', 42, 40], ['appletree', 38, 36], ['appletree', 55, 38], ['appletree', 50, 30], ['berrybush', 41, 34], ['berrybush', 53, 35], ['berrybush', 44, 41], ['berrybush', 51, 41], ['berrybush', 39, 33], ['berrybush', 56, 35], ['berrybush', 49, 42], ['flowers', 43, 31], ['flowers', 52, 32], ['herbs', 45, 32], ['tallgrass', 39, 38], ['tallgrass', 53, 40], ['reeds', 57, 36]].forEach(function (a) { put(a[0], a[1], a[2]); });
  for (i = 0; i < 1500; i++) {
    x = 1 + Math.floor(r() * (W - 2)); y = 1 + Math.floor(r() * (H - 2));
    var t2 = m.t[at(x, y)], k = null, q = r();
    if (used[at(x, y)] || used[at(x - 1, y)] || used[at(x + 1, y)] || used[at(x, y - 1)] || used[at(x, y + 1)] || (Math.abs(x - 47) < 14 && Math.abs(y - 42) < 9 && y > 43)) continue;
    if (t2 === T.WOODS) k = q < 0.42 ? 'oak' : q < 0.7 ? 'pine' : q < 0.8 ? 'hazel' : q < 0.88 ? 'mushrooms' : q < 0.92 ? 'hive' : q < 0.95 ? 'nest' : 'herbs';
    else if (t2 === T.MEADOW) k = q < 0.25 ? 'tallgrass' : q < 0.45 ? 'wildgrain' : q < 0.6 ? 'flaxpatch' : q < 0.75 ? 'flowers' : q < 0.88 ? 'rootpatch' : 'herbs';
    else if (t2 === T.GRAVEL) k = q < 0.4 ? 'rocks' : q < 0.55 ? 'flintbed' : q < 0.67 ? 'copperrock' : q < 0.76 ? 'tinrock' : q < 0.86 ? 'coalrock' : q < 0.95 ? 'ironrock' : 'goldrock';
    else if (t2 === T.SAND) k = q < 0.4 ? 'sandbar' : q < 0.65 ? 'shells' : q < 0.85 ? 'reeds' : 'claybank';
    else if (t2 === T.SHALLOW) k = q < 0.3 ? 'reeds' : q < 0.5 ? 'fishing' : null;
    else if (t2 === T.GRASS && q < 0.35) k = q < 0.08 ? 'oak' : q < 0.13 ? 'pine' : q < 0.2 ? 'tallgrass' : q < 0.25 ? 'flowers' : q < 0.29 ? 'rocks' : q < 0.32 ? 'claybank' : 'wildgrain';
    if (k) put(k, x, y, G.NODE[k].fells && r() < 0.08 ? { cut: now - 900 } : null);
  }
  [['deer', 24, 40], ['deer', 26, 42], ['rabbit', 34, 47], ['rabbit', 66, 44], ['goat', 74, 38], ['goat', 76, 40], ['goat', 75, 42], ['hen', 52, 47], ['duck', 61, 41], ['bird', 40, 26], ['butterfly', 45, 33], ['butterfly', 72, 35]].forEach(function (a) { S.animals.push({ id: G.id(), k: a[0], x: a[1] + 0.5, y: a[2] + 0.5, px: a[1] + 0.4, py: a[2] + 0.5, face: r() < 0.5 ? -1 : 1, st: 'walk' }); });

  var KNOWN = 'rock_knife hand_axe cord leaf_bed digging_stick wooden_spear fire_drill campfire basket roast bone_needle lean_to shell_necklace reed_cape hide_coat fish_hook toy tally_stick bone_flute stone_axe drying_rack story_circle pitch torch painted_rock field hut pot stew hoe quern flour flatbread pen spindle yarn loom cloth woven_clothes herb_remedy'.split(' ');
  var who = function (o) { S.people.push(Object.assign({ id: G.id(), from: 'born', mom: null, dad: null, kids: [], mate: null, px: o.x, py: o.y, dir: 0, pose: 'stand', tool: null, carry: null, say: null, need: { food: 70, water: 75, rest: 66, warm: 80, company: 72, joy: 64 }, health: 92, sick: 0, wear: { id: 'woven_clothes', since: now - 2000 }, home: null, bond: {}, preg: null, lastBirth: null, made: [], bother: {}, trait: { curious: r(), hardy: r(), kind: r(), playful: r(), careful: r() }, skill: { gather: 20, craft: 12, build: 10, farm: 8, hunt: 5, fish: 5, cook: 9, care: 7, art: 4, study: 6 }, act: null }, o)); return S.people[S.people.length - 1]; };
  var Y = function (years) { return now - Math.round(years * C.YEAR * C.DAY); };
  var wren = who({ name: 'Wren', sex: 'f', from: 'garden', born: Y(42.3), x: 48.5, y: 38.5, pose: 'talk', dir: 3, look: { skin: 2, hair: 1, style: 1, eyes: 0, beard: 0, dye: 3 } });
  var ash = who({ name: 'Ash', sex: 'm', from: 'garden', born: Y(43.9), x: 50.5, y: 38.5, pose: 'talk', dir: 2, look: { skin: 3, hair: 0, style: 2, eyes: 1, beard: 1, dye: 5 }, say: { icon: 'ui_talk', until: now + 40, kind: 'say' } });
  wren.mate = ash.id; ash.mate = wren.id; wren.bond[ash.id] = ash.bond[wren.id] = 96;
  var kid = function (o) { var p = who(Object.assign({ mom: wren.id, dad: ash.id }, o)); wren.kids.push(p.id); ash.kids.push(p.id); return p; };
  var ivo = kid({ name: 'Ivo', sex: 'm', born: Y(20.1), x: 43.6, y: 46.5, px: 43.4, py: 46.5, pose: 'carry', dir: 2, carry: { id: 'reed', n: 4 }, look: { skin: 2, hair: 0, style: 3, eyes: 1, beard: 0, dye: 1 } });
  var mina = kid({ name: 'Mina', sex: 'f', born: Y(17.2), x: 52.5, y: 36.5, pose: 'think', look: { skin: 3, hair: 1, style: 4, eyes: 0, beard: 0, dye: 6 }, say: { icon: 'ui_idea', until: now + 60, kind: 'think' }, bother: { store: 71, carry: 40 } });
  kid({ name: 'Tavi', sex: 'm', born: Y(9.4), x: 46.2, y: 40.5, px: 46.0, py: 40.4, pose: 'walk', dir: 3, look: { skin: 2, hair: 1, style: 0, eyes: 0, beard: 0, dye: 2 }, wear: { id: 'hide_coat', since: now - 900 } });
  kid({ name: 'Pia', sex: 'f', born: Y(5.1), x: 47.4, y: 41.2, px: 47.2, py: 41.1, pose: 'dance', look: { skin: 3, hair: 0, style: 1, eyes: 1, beard: 0, dye: 4 }, wear: { id: 'reed_cape', since: now - 400 } });
  var zola = who({ name: 'Zola', sex: 'f', from: 'traveler', born: Y(19.6), x: 41.5, y: 47.5, pose: 'work', tool: 'hand_axe', dir: 0, look: { skin: 5, hair: 0, style: 5, eyes: 2, beard: 0, dye: 7 }, preg: { due: now + 700, dad: ivo.id } });
  zola.mate = ivo.id; ivo.mate = zola.id; zola.bond[ivo.id] = ivo.bond[zola.id] = 82;
  who({ name: 'Orin', sex: 'm', from: 'traveler', born: Y(66), x: 45.5, y: 37.4, pose: 'sit', dir: 3, look: { skin: 0, hair: 6, style: 2, eyes: 2, beard: 1, dye: 0 }, wear: { id: 'hide_coat', since: now - 3000 } });
  var bea = who({ name: 'Bea', sex: 'f', born: Y(0.6), mom: zola.id, dad: ivo.id, x: 41.0, y: 46.4, pose: 'sit', look: { skin: 4, hair: 0, style: 0, eyes: 0, beard: 0, dye: 1 } });
  zola.kids.push(bea.id); ivo.kids.push(bea.id);
  S.gone.push({ id: G.id(), name: 'Sorrel', sex: 'f', born: Y(83), died: now - 5000, mom: null, dad: null, mate: S.people[7].id, kids: [], look: { skin: 1, hair: 6, style: 1, eyes: 0, beard: 0, dye: 2 }, calling: 'Healer', made: ['herb_remedy'], why: 'old age' });
  KNOWN.forEach(function (id, i) { var p = [wren, ash, wren, ash, ivo, mina][i % 6], t = Math.round(C.DAY * (0.4 + i * i * 0.095 + i * 0.4)); S.known[id] = { tick: Math.min(t, now - 200), by: p.id, byName: p.name, n: 1 + i % 5 }; p.made.push(id); });
  function build(k, x, y, extra) { var it = G.item(k) || {}; S.builds.push(Object.assign({ id: G.id(), k: k, x: x, y: y, w: it.w || 1, h: it.h || 1, tick: now - 4000 + S.builds.length * 90, by: wren.id, v: r(), state: 0 }, extra)); return S.builds[S.builds.length - 1]; }
  build('campfire', 47, 36); build('stock', 49, 34, { w: 2, h: 1, state: 2 }); build('painted_rock', 43, 33); build('drying_rack', 51, 37); build('story_circle', 44, 38);
  build('lean_to', 43, 35); build('hut', 38, 46); build('hut', 43, 49); build('loom', 50, 45); build('field', 51, 48, { state: 2 }); build('field', 55, 48, { state: 3 }); build('field', 51, 51, { state: 1 }); build('pen', 32, 48); build('memorial', 36, 43);
  if (opt.late) { ['kiln', 'oven', 'granary', 'well', 'brick_house', 'smelter', 'forge', 'standing_stones', 'school', 'timber_house', 'library', 'clock_tower', 'star_tower', 'windmill', 'printing_press', 'steam_engine', 'statue', 'bathhouse', 'potters_wheel', 'water_channel'].forEach(function (k, i) { build(k, 33 + (i % 5) * 5, 52 + Math.floor(i / 5) * 4 - (i > 9 ? 40 : 0)); }); build('bridge', 60, 34); build('canoe', 60, 40); build('sailboat', 50, 65); build('balloon', 58, 28); }
  build('site', 46, 44, { what: 'hut', w: 3, h: 2, done: 0.45 });
  S.stock = { stick: 14, stone: 9, flint: 5, reed: 7, clay: 6, fiber: 8, cord: 5, log: 4, fruit: 12, berry: 9, fish: 3, flatbread: 6, stew: 3, grain: 11, herb: 4, hide: 2, bone: 3, rock_knife: 3, hand_axe: 1, stone_axe: 2, basket: 3, digging_stick: 1, hoe: 2, wooden_spear: 1, fish_hook: 1, bone_needle: 1, pot: 3, shell_necklace: 1, bone_flute: 1, toy: 2, torch: 1, fire_drill: 1, spindle: 1, quern: 1 };
  S.projects = [
    { id: G.id(), what: 'granary', by: mina.id, first: true, since: now - 300, have: { log: 3, clay: 4, reed: 1 }, stage: 'gather', site: null, spark: G.INV.granary.spark || 'The mice eat before we do. What if our grain lived up on legs?', why: 'Mina found a third of the berries spoiled this morning.' },
    { id: G.id(), what: 'hut', by: ivo.id, first: false, since: now - 500, have: { stick: 8, clay: 5, reed: 3 }, stage: 'make', site: S.builds[S.builds.length - 1].id, spark: '', why: 'Ivo and Zola want a home of their own.' }
  ];
  S.custom.c_wind_chime = Object.assign({}, G.INV.bone_flute, { id: 'c_wind_chime', name: 'Shell chime', kind: 'goods', era: 2, want: 'joy', uses: { shell: 3, cord: 1, stick: 1 }, with: ['rock_knife'], at: null, needs: ['shell_necklace'], fx: { joy: 1 }, spark: 'The shells on my necklace sing when I run. The wind runs all day.', does: 'Sings whenever the wind blows.', how: 'Shells hung close together on cords knock and ring in moving air.', when: '', from: 'claude', look: 'monument', paint: 'os',
    art: ['................', '................', '..dcccccccccd...', '....E..E..E.....', '....e..e..e.....', '...OSs.E..E.....', '..OSSs.e..e.....', '..sSs..E.OSs....', '...s..OSs.SSs...', '......SSs.sSs...', '......sSs..s....', '.......s........', '................', '................', '................', '................'] });
  S.known.c_wind_chime = { tick: now - 1200, by: mina.id, byName: 'Mina', n: 1 }; mina.made.push('c_wind_chime'); S.stock.c_wind_chime = 1;
  [['start', 'Wren and Ash woke under the old tree with nothing but the garden around them.', 0, null, true], ['new', 'Ash made the first rock knife.', 300, 'rock_knife', true], ['new', 'Wren lit the first campfire. Nobody slept until the stars faded.', 1900, 'campfire', true], ['love', 'Wren and Ash have fallen in love.', 2500, null, true], ['birth', 'Ivo was born to Wren and Ash.', Math.max(0, ivo.born), null, true], ['season', 'The first snow fell.', 2900, null, false], ['birth', 'Mina was born to Wren and Ash.', Math.max(0, mina.born), null, true], ['arrive', 'Zola followed the smoke of the fire and stayed.', now - 5200, null, true], ['love', 'Ivo and Zola have fallen in love.', now - 4300, null, true], ['death', 'Sorrel died of old age at 78. She made the first herbal remedy.', now - 5000, null, true], ['birth', 'Bea was born to Zola and Ivo.', bea.born, null, true], ['new', 'Mina hung the first shell chime.', now - 1200, 'c_wind_chime', true], ['idea', 'Mina has an idea: a granary.', now - 300, 'granary', false]].forEach(function (a) { S.log.push({ t: a[2], kind: a[0], text: a[1], who: [], what: a[3], big: a[4] }); });
  S.log.sort(function (a, b) { return a.t - b.t; });

  /* Simple versions of the lead's functions, only where the real ones are not loaded. */
  var stub = function (name, fn) { if (!G[name]) G[name] = fn; };
  stub('age', function (p) { return (G.S.tick - p.born) / (C.DAY * C.YEAR); });
  stub('stage', function (p) { var a = G.age(p); return a < 2 ? 'baby' : a < 12 ? 'child' : a < 18 ? 'teen' : a < 60 ? 'adult' : 'elder'; });
  stub('person', function (id) { return G.byId(G.S.people, id) || G.byId(G.S.gone, id); });
  stub('calling', function (p) { return { Wren: 'Weaver', Ash: 'Builder', Ivo: 'Forager', Mina: 'Thinker', Zola: 'Builder', Orin: 'Storyteller', Tavi: 'Child', Pia: 'Child', Bea: 'Baby' }[p.name] || 'Maker'; });
  stub('kin', function (p) { var f = function (id) { return id ? G.person(id) : null; }, ok = function (x) { return x; }; var par = [f(p.mom), f(p.dad)].filter(ok), kids = (p.kids || []).map(f).filter(ok); return { parents: par, partner: f(p.mate), children: kids, siblings: par.length ? par[0].kids.filter(function (k) { return k !== p.id; }).map(f).filter(ok) : [], grandchildren: kids.reduce(function (a, k) { return a.concat((k.kids || []).map(f).filter(ok)); }, []), grandparents: par.reduce(function (a, q) { return a.concat([f(q.mom), f(q.dad)].filter(ok)); }, []) }; });
  stub('era', function () { return G.ERAS[2]; });
  stub('level', function (d) { var n = 0, id, it; for (id in G.S.known) { it = G.item(id); if (it && it.fx[d]) n += it.fx[d]; } return n; });
  stub('doing', function (p) { return { talk: 'Talking by the fire', carry: 'Bringing reeds home for the granary', think: 'Turning over an idea', walk: 'Chasing Pia', dance: 'Playing', work: 'Building a hut', sit: 'Resting', sleep: 'Asleep' }[p.pose] || 'Looking around'; });
  stub('feeling', function (p) { return p.need.joy > 60 ? 'Content' : 'A little bored'; });
  stub('thought', function (p) { return p.name === 'Mina' ? 'The mice eat before we do. What if our grain lived up on legs?' : 'The fire smells of pine tonight.'; });
  stub('bothers', function (p) { return p.name === 'Mina' ? [{ want: 'store', text: 'Food spoils before we can eat it', level: 71 }, { want: 'carry', text: 'Too many trips with full arms', level: 40 }] : [{ want: 'joy', text: 'Long evenings with nothing to do', level: 22 }]; });
  stub('progress', function (pr) { var it = G.item(pr.what), parts = Object.keys(it.uses).map(function (k) { return { key: k, id: G.either(k)[0], have: Math.min(pr.have[k] || 0, it.uses[k]), need: it.uses[k] }; }), h = 0, n = 0; parts.forEach(function (q) { h += q.have; n += q.need; }); return { parts: parts, tools: it.with.map(function (id) { return { id: id, ok: true }; }), place: it.at ? { id: it.at, ok: true } : null, share: n ? h / n : 1 }; });
  stub('comfort', function () { return { food: 74, water: 81, rest: 63, warm: 78, company: 70, joy: 61, health: 90 }; });
  stub('leadsTo', function (id) { return Object.values(Object.assign({}, G.INV, G.S.custom)).filter(function (i) { return i.with.indexOf(id) >= 0 || i.at === id || i.needs.indexOf(id) >= 0 || Object.keys(i.uses).some(function (k) { return G.either(k).indexOf(id) >= 0; }); }).map(function (i) { return i.id; }); });
  stub('log', function (kind, text, o) { o = o || {}; var e = { t: G.S.tick, kind: kind, text: text, who: o.who || [], what: o.what || null, big: !!o.big }; G.S.log.push(e); G.emit('log', e); });
  stub('pack', function () { return JSON.stringify(G.S); });
  if (!G.game) G.game = { speed: 1, state: 'playing', hasSave: { year: 22, day: 4, season: 1, people: 9, inventions: 41, names: ['Wren', 'Ash'], bytes: 61440 }, setSpeed: function (n) { this.speed = n; G.emit('game'); }, start: function () { this.state = 'playing'; G.emit('game'); }, resume: function () { this.state = 'playing'; G.emit('game'); }, restart: function () { this.state = 'title'; this.hasSave = false; G.emit('game'); }, exportText: function () { return G.pack(); }, importText: function () { return true; }, bytes: function () { return 61440; } };
  if (!opt.quiet) G.emit('loaded');
  return S;
};
