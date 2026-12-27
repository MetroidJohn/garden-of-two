/* Sets the stage for tests/ui-page.html: a world, a stand-in game, a stand-in link to Claude. Nothing in here is used by the game. */
(function () {
  'use strict';
  const q = Object.fromEntries(new URLSearchParams(location.search)), C = G.C, stage = window.stage = { q };

  /* The words from the research, laid over the draft list, when the test script hands them in. */
  function words() { const w = window.researchWords || {}; Object.keys(w).forEach(id => { if (G.INV[id]) Object.assign(G.INV[id], w[id]); }); }

  /* What the fixture does not have yet: talks, thoughts, faiths, needs nobody can answer, dreams, minds. */
  function more(S) {
    const by = n => S.people.find(p => p.name === n), wren = by('Wren'), ash = by('Ash'), mina = by('Mina'), ivo = by('Ivo'), zola = by('Zola'), orin = by('Orin'), tavi = by('Tavi'), now = S.tick;
    S.asks = [{ id: 901, who: ivo.id, name: 'Ivo', want: 'store', text: 'Ivo cannot find any way to keep the rain out of the stores.', since: now - 200, answer: null }];
    S.talks = [
      { t: now - 2100, topic: 'pair', a: wren.id, b: ash.id, names: ['Wren', 'Ash'], lines: [[wren.id, 'You left the gate open again.'], [ash.id, 'The goats like the view.'], [wren.id, 'The goats like my beans.']] },
      { t: now - 900, topic: 'teach', a: orin.id, b: tavi.id, names: ['Orin', 'Tavi'], lines: [[orin.id, 'Hold it at an angle. Now strike once.'], [tavi.id, 'It broke.'], [orin.id, 'Everything breaks. We only choose where.']] },
      { t: now - 260, topic: 'idea', a: mina.id, b: wren.id, names: ['Mina', 'Wren'], lines: [[mina.id, 'What if the grain lived up on legs?'], [wren.id, 'Legs? Like a goat?'], [mina.id, 'Four of them. Mice cannot climb a goat.'], [wren.id, 'You have never met a mouse.']] }];
    S.thoughts = [
      { t: now - 5200, who: ash.id, name: 'Ash', kind: 'idea', icon: 'stone_axe', text: 'It took him forever to bring in wood, so he thought of a stone axe.', then: 'He made it two days later. It helped.', what: 'stone_axe' },
      { t: now - 3000, who: wren.id, name: 'Wren', kind: 'feeling', icon: 'ui_warmth', text: 'She could not get her hands warm all night.', then: '', what: null },
      { t: now - 1300, who: mina.id, name: 'Mina', kind: 'idea', icon: 'c_wind_chime', text: 'Long evenings with nothing to do, so she thought of a shell chime.', then: 'She hung it the same day. Everybody stops to listen.', what: 'c_wind_chime' },
      { t: now - 600, who: orin.id, name: 'Orin', kind: 'wonder', icon: 'ui_star', text: 'He lay awake and wondered who lit the stars.', then: '', what: null },
      { t: now - 300, who: mina.id, name: 'Mina', kind: 'idea', icon: 'granary', text: 'The mice eat before they do, so she thought of a granary.', then: 'She is gathering the parts now.', what: null }];
    S.faiths = [
      { id: 801, name: 'the Listeners', about: 'dream', symbol: 'sy_dream', tenets: ['What speaks at night means it kindly.', 'Tell your dream before you eat.', 'Nobody has to have heard it to sit with us.'], rite: { name: 'the Quiet Evening', when: { season: null, night: true, every: 6 }, how: 'sit' }, founder: ash.id, founderName: 'Ash', born: now - 40000, from: 'Ash heard a voice the night before the first fire, and has listened for it ever since.', place: (S.builds.find(b => b.k === 'painted_rock') || {}).id || null, splitFrom: null },
      { id: 802, name: 'the Way of the Old Tree', about: 'tree', symbol: 'sy_tree', tenets: ['It was here before us and asks for nothing.', 'Take what falls.', 'Leave something under it.'], rite: { name: 'Leaf Day', when: { season: 2, night: false, every: 8 }, how: 'walk' }, founder: 0, founderName: 'Sorrel', born: now - 30000, from: 'Sorrel sat under the old tree the whole winter her mother was ill, and her mother got well.', place: null, splitFrom: null }];
    ash.faith = { id: 801, depth: 78, since: now - 40000 }; wren.faith = { id: 801, depth: 40, since: now - 30000 }; mina.faith = { id: 801, depth: 22, since: 0 }; orin.faith = { id: 802, depth: 60, since: 0 };
    orin.dream = { text: 'What if a log could carry you over the river?', state: 'waiting', saw: '', want: 'travel', id: 'canoe', became: null, sent: now - 50 };
    tavi.head = null; mina.dream = { text: 'Keep the food off the ground', state: 'dreamt', saw: 'a basket with four long legs that walked away from the mice', want: 'store', id: 'granary', became: 'granary', sent: now - 700 };
    S.people.forEach(p => { p.head = p.head || null; p.feet = p.feet || (G.age(p) > 12 ? 'sandals' : null); p.home = p.home || (S.builds.find(b => b.k === 'hut') || {}).id || null; if (!('dream' in p)) p.dream = null; });
    wren.home = ash.home = (S.builds.filter(b => b.k === 'hut')[1] || {}).id;
    S.custom.o_reed_hat = { id: 'o_reed_hat', name: 'Reed hat', kind: 'wear', slot: 'head', era: 1, want: 'warmth', form: 'hat', mat: 'reed', from: 'them', uses: { reed: 2, cord: 1 }, with: ['rock_knife'], at: null, needs: [], makes: 1, fx: { warmth: 1 }, warm: 1, spark: 'The sun sits on my head all day like a hot stone.', does: 'Keeps sun and rain off.', how: 'Reeds are plaited in a spiral from the crown outward, then the brim is bound with cord.', when: '', paint: 'ed',
      art: ['................', '................', '................', '......EEEe......', '.....EeEeed.....', '.....eEeEed.....', '.....EeEeed.....', '.....qqqqqp.....', '..EEeeeeeeedd...', '.EeEeEeEeEeEed..', '.eeEeEeEeEeEdd..', '...dddddddddd...', '................', '................', '................', '................'] };
    S.known.o_reed_hat = { tick: now - 8000, by: ivo.id, byName: 'Ivo', n: 2 }; ivo.made.push('o_reed_hat'); ivo.head = 'o_reed_hat'; S.stock.o_reed_hat = 1;
    S.found = { reed: { tick: 30, by: wren.id, byName: 'Wren' }, flint: { tick: 90, by: ash.id, byName: 'Ash' } };
    S.projects[0].toward = null;
    if (!q.two) S.projects.splice(1, 0, { id: G.id(), what: 'stone_pick', by: ash.id, first: true, since: now - 250, have: { stone: 1, stick: 1 }, stage: 'make', site: null, spark: 'The axe slides off this rock. What if it had a beak?', why: 'Ash has sore hands and nothing that fits the work.', toward: 'kiln' });
    G.stuck = p => S.asks.find(a => a.who === p.id) || null;
    G.faithOf = p => { const f = p.faith && S.faiths.find(x => x.id === p.faith.id); return f ? { name: f.name, symbol: f.symbol, depth: p.faith.depth, words: (p.faith.depth > 60 ? 'Believes deeply in ' : p.faith.depth > 30 ? 'Goes along with ' : 'Grew up with ') + f.name + (p.faith.depth > 30 ? '' : ', and doubts') } : { name: '', symbol: null, depth: 0, words: 'Believes in nothing in particular, and sleeps well' }; };
    G.sendDream = (p, text) => { p.dream = { text, state: 'waiting', saw: '', want: null, id: null, became: null, sent: S.tick }; return p.dream; };
    G.mind = p => { const r = G.seeded(p.id * 7 + (stage.mindAt || 0)); return { inputs: [['store', 'ui_food', 0.71], ['carry', 'basket', 0.4], ['craft', 'rock_knife', 0.3], ['joy', 'ui_joy', 0.16], ['travel', 'sandals', 0.08]].map(a => ({ want: a[0], icon: a[1], value: a[2] })), cells: Array.from({ length: 10 }, () => Math.round((r() * 2 - 1) * 100) / 100), ideas: [{ id: 'granary', name: 'Granary', score: 0.82 }, { id: 'storage_jar', name: 'Storage jar', score: 0.55 }, { id: 'fish_trap', name: 'Fish trap', score: 0.31 }], lessons: 7, from: p.mom ? ['Wren', 'Ash'] : [], leans: ['clay', 'keeping warm'] }; };
  }

  /* The first minute: two people, a garden, nothing else. */
  function start(S) {
    S.tick = 60; S.people = S.people.slice(0, 2); S.people.forEach((p, i) => { p.kids = []; p.made = []; p.born = -Math.round((19 + i) * C.YEAR * C.DAY); p.wear = { id: 'leaf', since: 0 }; p.feet = p.head = p.home = p.dream = p.faith = null; p.mate = null; p.bond = { [S.people[1 - i].id]: 20 }; p.pose = 'stand'; p.say = null; });
    S.builds = [Object.assign(S.builds.find(b => b.k === 'stock'), { state: 0, tick: 0 })]; S.known = {}; S.stock = {}; S.projects = []; S.custom = {}; S.gone = []; S.asks = []; S.talks = []; S.thoughts = []; S.faiths = []; S.found = {};
    S.log = [{ t: 0, kind: 'start', text: S.people[0].name + ' and ' + S.people[1].name + ' woke under the old tree with nothing but the garden around them.', who: S.people.map(p => p.id), what: null, big: true }];
    G.era = () => G.ERAS[0]; G.calling = () => 'Newcomer'; G.doing = () => 'Looking around'; G.bothers = () => []; G.thought = () => 'It is warm here. The fruit is sweet.';
  }

  /* Everything there is, and sixty people. */
  function late(S) {
    const ids = Object.keys(G.INV), end = C.DAY * C.YEAR * 142 + 900, r = G.seeded(3), names = 'Ada Ben Cai Dov Eli Fay Gus Hal Ida Jun Kit Lea Max Nia Oto Pam Quinn Rae Sol Tao Uma Vik Wyn Xan Yara Zev Asa Bo Cleo Dara Enzo Finn Gita Hugo Ines Joss Kali Lars Mira Noor Olga Per Rumi Sana Theo Ursa Vera Wim Yusuf Zara'.split(' ');
    const shift = end - S.tick;
    S.tick = end; S.people.forEach(p => { p.born += shift; }); S.gone.forEach(p => { p.born += shift; p.died += shift; }); S.log.forEach(e => { e.t += shift; }); S.builds.forEach(b => { b.tick += shift; }); S.talks.forEach(t => { t.t += shift; }); S.thoughts.forEach(t => { t.t += shift; }); S.faiths.forEach(f => { f.born += shift; });
    names.forEach((n, i) => { const base = S.people[i % 9], p = JSON.parse(JSON.stringify(base)); Object.assign(p, { id: G.id(), name: n, mate: null, mom: i % 3 ? null : S.people[0].id, dad: i % 3 ? null : S.people[1].id, kids: [], made: [], born: end - Math.round((1 + r() * 75) * C.YEAR * C.DAY), sex: i % 2 ? 'm' : 'f', look: { skin: i % 6, hair: i % 8, style: i % 6, eyes: i % 4, beard: i % 5 ? 0 : 1, dye: i % 8 }, wear: { id: 'modern_clothes', since: 0 } }); p.dream = null; S.people.push(p); });
    for (let i = 9; i + 1 < S.people.length; i += 5) { const a = S.people[i], b = S.people[i + 1]; if (G.age(a) > 20 && G.age(b) > 20) { a.mate = b.id; b.mate = a.id; for (let k = 2; k < 5; k++) { const c = S.people[i + k]; if (c && G.age(c) < 20) { c.mom = a.id; c.dad = b.id; a.kids.push(c.id); b.kids.push(c.id); } } } }
    ids.forEach((id, i) => { const p = S.people[i % S.people.length]; S.known[id] = { tick: Math.min(end - 40, Math.round(C.DAY * (0.4 + Math.pow(i / ids.length, 1.5) * 1130 + i * 0.02))), by: p.id, byName: p.name, n: 1 + i % 30 }; if (p.made.indexOf(id) < 0) p.made.push(id); });
    S.people[3].name = 'Maximiliana Featherstone'; S.known.steam_engine.byName = 'Maximiliana Featherstone'; S.known.steam_engine.by = S.people[3].id;
    ids.concat(Object.keys(G.RAW)).forEach((id, i) => { const it = G.item(id); if (it.kind !== 'place' && it.kind !== 'home' && it.kind !== 'works') S.stock[id] = 1 + (i * 37) % 240; });
    for (let i = 0; i < 700; i++) S.log.push({ t: Math.round(end * (i / 700)), kind: ['note', 'made', 'birth', 'season'][i % 4], text: ['The first snow fell.', 'Ben brought home the first copper ore.', 'Ida was born to Ada and Max.', 'The river froze over.'][i % 4], who: [S.people[i % 40].id], what: null, big: i % 9 === 0 });
    S.log.sort((a, b) => a.t - b.t);
    G.era = () => G.ERAS[8];
  }

  function game(state, save) {
    const S = G.S, d = G.S ? G.date() : { year: 1, day: 1, season: 0 };
    G.game = Object.assign({}, G.game || {}, {
      speed: 1, state, hasSave: save === 'looking' ? null : save === 'yes' ? { year: d.year, day: d.day, season: d.season, people: S.people.length, inventions: Object.keys(S.known).length, names: ['Wren', 'Ash'], bytes: 61440 } : false,
      suggested: { her: 'Wren', him: 'Ash' }, savedAt: Date.now() - 70000, calls: [],
      setSpeed(n) { this.speed = n; G.emit('game'); }, start(o) { this.calls.push(['start', o]); this.state = 'playing'; G.emit('game'); }, resume() { this.calls.push(['resume']); this.state = 'playing'; G.emit('game'); },
      restart() { this.calls.push(['restart']); this.state = 'title'; this.hasSave = false; G.emit('game'); }, exportText() { return JSON.stringify({ v: 1, tick: S.tick }); }, importText(t) { JSON.parse(t); return true; }, bytes() { return 61440; }
    });
  }
  function claude() {
    if (q.claude === 'off') return;
    let on = true;
    const c = G.claude = { calls: [], state: { sample: q.claude && q.claude !== 'on' ? q.claude : 'ready', cloud: q.cloud || 'ready', install: q.install || 'none', files: true, helping: null }, enabled: () => on, setEnabled(v) { on = v; G.emit('claude'); }, saveFile(n) { c.calls.push(['saveFile', n]); return Promise.resolve(true); }, install() {}, openApp() {},
      help(ask) { c.calls.push(['help', ask.id]); c.state.helping = ask.id; G.emit('claude'); return new Promise(done => { c.finish = id => { if (id) ask.answer = id; else c.state.sample = 'failed'; c.state.helping = null; G.emit('claude'); done(); }; }); }, interpret(p, t) { c.calls.push(['interpret', p.id, t]); return Promise.resolve(); } };
  }

  window.staged = (async function () {
    while (q.wait && !window.researchWords) await new Promise(r => setTimeout(r, 10));
    words();
    if (q.world === 'real') {
      G.newWorld({ seed: Number(q.seed || 3), her: 'Wren', him: 'Ash' });
      const end = Number(q.years || 12) * C.YEAR * C.DAY + Number(q.t || 100);
      while (G.S.tick < end) G.tick();
    } else {
      G.fixture({ quiet: true, late: q.world === 'late', t: q.t ? Number(q.t) : 120 });
      more(G.S);
      if (q.world === 'late') late(G.S);
      if (q.world === 'start') start(G.S);
    }
    game(q.state || 'playing', q.save || 'no'); claude();
    const canvas = document.getElementById('world');
    if (G.view && !q.flat) { G.view.init(canvas); const c = G.S.map.camp; G.view.goTo(c.x + 0.5, c.y + 0.5, { ms: 0 }); } else canvas.style.background = '#7cb854';
    G.emit('loaded');
    G.ui.init();
    let last = performance.now(), owed = 0;
    requestAnimationFrame(function frame(now) {
      requestAnimationFrame(frame);
      const ms = Math.min(200, now - last); last = now;
      if (q.world === 'real' && q.run && G.game.state === 'playing') { owed = Math.min(60, owed + ms / 100 * G.game.speed); while (owed >= 1) { G.tick(); owed--; } }
      if (G.view && !q.flat) try { G.view.draw(1, now); } catch (e) { if (!stage.told) { stage.told = 1; console.error('view: ' + e.message); } }
    });
    await document.fonts.ready;
    return true;
  })();
})();
