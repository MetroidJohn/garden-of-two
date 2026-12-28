/* Garden of Two — the cards about living together: a town and who decides in it, a group, a quarrel, an idol, a country, a coalition; what somebody
   holds to be right and what weighs on them; which town knows how to make what; and a small notice when any of this changes.

   js/90-ui.js lends its tools as G.ui.kit. What is told here comes from the parts named in design/SOCIETY.md. Each of them may be missing, and then
   whatever would have told about it stays hidden. Nothing in here changes the world: it only asks. */
(function () {
  'use strict';
  const UI = G.ui, K = UI && UI.kit;
  if (!K) return;
  const { el, button, attr, named, put, show, mark, swap, keep, paint, pic, icon, cached, face, stamp, part, tile, tiles, faceTile, cardTitle, stage, bar, scroller, every, plural, inText, when, she, note } = K;

  /* ================================================================ small helpers */

  const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function count(n) { return COUNT[n] || String(n); }
  function times(n) { return n < 1 ? 'never' : n === 1 ? 'once' : n === 2 ? 'twice' : count(n) + ' times'; }
  function people(n) { return plural(n, 'person', 'people'); }
  function has(x) { return x !== undefined && x !== null; }
  function all(kind) { return G.S[kind] || []; }                                            // a list of the world that may not be there yet
  function one(kind, id) { return has(id) ? G.byId(all(kind), id) : null; }
  function town(id) { return K.towns().find(t => t.id === id) || null; }
  function over(x) { return has(x.ended) && x.ended !== false; }
  function nameOf(id) { return (G.person(id) || {}).name || ''; }
  function quoted(s) { return '\u201c' + s + '\u201d'; }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }                     // for sentences that go on in the middle of another one
  function stop(s) { return /[.!?\u201d]$/.test(s) ? s : s + '.'; }
  /* Everybody who has a say in a town. */
  function grown(t) { return (G.peopleOf ? G.peopleOf(t) : G.S.people.filter(p => p.town === t.id && !p.guest)).filter(p => G.age(p) >= 16); }
  /* Asks the simulation something without touching its dice, so that a world goes on the same whether anybody reads about it or not. */
  const told = {};
  function ask(fn, other) {
    const S = G.S, r = S.rng;
    try { const v = fn(); return has(v) ? v : has(other) ? other : null; } catch (e) { if (!told[e.message]) { told[e.message] = 1; console.error(e); } return has(other) ? other : null; } finally { S.rng = r; }
  }
  /* The same in one town: its stores, its plans, what it knows. */
  function inTown(t, fn) { const back = G.hereTown && G.hereTown(); if (G.enterTown) G.enterTown(t); try { return fn(); } finally { if (back) G.enterTown(back); } }

  /* ================================================================ pictures */

  function color(letter) { return G.PAL[letter] || '#cdbcd2'; }
  /* The inks of a group, the same as on the ribbons of its members: [light, base, dark]. */
  const INKS = { own: ['x', 'v', 't'], open: ['H', 'F', 'D'], new: ['x', 'u', 't'], peace: ['O', 'n', 'm'], free: ['B', 'C', 'q'], earth: ['i', 'h', 'g'], sky: ['B', 'A', 'z'] };
  function inks(s) { return (G._.SIDE_INK && G._.SIDE_INK[s.symbol]) || INKS[s.key] || ['1', '2', '3']; }
  function barInk(s) { const c = inks(s), b = G.rgb(c[1]); return b[0] * 0.3 + b[1] * 0.59 + b[2] * 0.11 < 88 ? c[0] : c[1]; }                                     // some are too dark to be seen on a bar
  function emblemArt(s) {                                                                  // until somebody has drawn them: a plain badge in its inks
    if (G.art.icons[s.symbol]) return G.icon(s.symbol);
    return cached('emblem:' + s.symbol, () => { const c = inks(s), p = new G.Px(16, 16); if (s.dir > 0) p.disc(7, 7, 5, c[1]).disc(6, 6, 3, c[0]).disc(8, 8, 3, c[1]); else p.rect(3, 2, 10, 10, c[1]).rect(4, 3, 5, 5, c[0]).rect(6, 5, 5, 5, c[2]); return p.outline().canvas(); });
  }
  UI.emblemOf = p => { const s = G.sideOf && p.side ? ask(() => G.sideOf(p)) : null; return s ? emblemArt(s) : null; };
  function ruleArt(kind) { return G.icon(K.sign('rule_' + kind, 'ui_people')); }
  function signOf(id, other) { return G.icon(K.sign(id, other)); }
  /* An hourglass, for what has been. */
  function sandArt() { return cached('sand', () => new G.Px(16, 16).rect(3, 1, 10, 2, 'c').rect(3, 13, 10, 2, 'b').poly([[4, 3], [11, 3], [8, 7], [7, 7]], 'O').poly([[7, 8], [8, 8], [11, 12], [4, 12]], 'O').rect(6, 5, 4, 1, 'v').rect(7, 6, 2, 2, 'v').rect(6, 10, 4, 1, 'x').rect(5, 11, 6, 2, 'v').set(5, 4, 'w').outline().canvas()); }

  /* A flag: two or three inks, cut in one of eight ways, and a sign in the middle. Whoever draws the flags in the world may have a better one (G._.flagArt). */
  function flagArt(f) {
    if (!f || !(f.inks || []).length) return null;
    return cached('flag:' + JSON.stringify(f), () => {
      const own = G._.flagArt ? ask(() => G._.flagArt(f, 0)) : null;
      if (own && own.canvas && own.h < 31) return own.canvas(); if (own && !own.canvas) return own;
      if (own) {                                                                             // out in the world it hangs on a long pole; here the upper end is enough, and in a small frame the cloth alone
        const c = new G.Px(own.w, 20).blit(own, 0, 0).canvas(), q = new G.Px(own.w - 5, 20).blit(own, -5, 0); for (let y = 0; y < q.h; y++) q.d[y * q.w] = q.d[y * q.w + 1] === '.' ? '.' : 'k';
        c._cloth = trimmed(q.canvas()); c._wave = k => new G.Px(own.w, 20).blit(G._.flagArt(f, k), 0, 0).canvas(); return c;
      }
      const p = new G.Px(28, 20), a = f.inks[0], b = f.inks[1] || 'w', c = f.inks[2] || b, x = 1, y = 1, w = 26, h = 18;
      p.rect(x, y, w, h, a);
      [() => p.rect(x, y + h - 5, w, 5, b), () => p.rect(x + w / 2, y, w / 2, h, b), () => p.rect(x, y + h / 2, w, h / 2, b), () => p.rect(x, y, 6, h, b).rect(x + w - 6, y, 6, h, c), () => p.rect(x, y, w, 5, b).rect(x, y + h - 5, w, 5, c),
        () => p.poly([[x, y + h - 1], [x + w - 1, y], [x + w - 1, y + h - 1]], b), () => p.rect(x + 7, y, 4, h, b).rect(x, y + 7, w, 4, b), () => p.rect(x + w / 2, y, w / 2, h / 2, b).rect(x, y + h / 2, w / 2, h / 2, c)][(f.cut || 0) % 8]();
      if (f.sign && G.art.icons[f.sign]) p.blit(G._.iconPx(f.sign), 6, 2);
      return p.outline().canvas();
    });
  }
  /* The same flag in the wind, for the few places where it is large. In lists they hang still. */
  function waving(src) { if (!src._wave) return src; if (!src._blown) { const c = src._blown = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); c.film = { n: 4, ms: 210, at: 0, all: [c], draw: src._wave }; } return src._blown; }
  UI.flagOf = t => (G.flagOf && t && t.id !== undefined ? flagArt(ask(() => G.flagOf(t))) : null);
  /* The flag of a country, and what is left of it when the country is no more: the same cloth without its colors. */
  const GRAYS = ['5', '5', '4', '3', '2', '1'];
  function faded(src, key) {
    return cached('faded:' + key, () => { const c = gray(src); if (src._cloth) c._cloth = gray(src._cloth); return c; });
  }
  function gray(src) {
    const p = new G.Px(src.width, src.height), d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
    for (let i = 0; i < p.d.length; i++) if (d[i * 4 + 3] > 99) { const l = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 256; p.d[i] = l < 0.13 ? 'k' : GRAYS[Math.floor(l * GRAYS.length)]; }
    return p.canvas();
  }
  function realmFlag(r) { const t = town(r.seat), src = r.flag ? flagArt(r.flag) : t && UI.flagOf(t); return !src ? G.icon('ui_globe') : over(r) ? faded(src, JSON.stringify(r.flag || r.id)) : src; }
  function blocArt() {
    if (G.art.icons.ui_bloc) return G.icon('ui_bloc');
    return cached('rings', () => { const p = new G.Px(16, 16), ring = (cx, a, b, side) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - cx, y - 7.5); if (d < 5 && d > 2.6 && (!side || (y < 8 ? x > 8 : x < 8) || p.get(x, y) === '.')) p.set(x, y, x + y < cx + 6 ? a : b); } }; ring(5.5, 'x', 'u', 0); ring(10, 'o', 'm', 1); return p.outline().canvas(); });
  }
  function townArt(t) { return UI.flagOf(t) || G.icon(K.TOWN()); }
  function inBadge(art, scale) { return art._cloth ? [art._cloth, 2] : [art, scale || 2]; }
  function fitted(src, w, h, most, cls) { return pic(src, K.fit(src, w, h, most), cls); }
  /* A picture without the empty air around it, so that it can be shown as large as possible. */
  const cut = new WeakMap();
  function trimmed(src) {
    if (cut.has(src)) return cut.get(src);
    const W = src.width, H = src.height, d = src.getContext('2d').getImageData(0, 0, W, H).data, c = document.createElement('canvas'); let a = W, b = H, x1 = -1, y1 = -1;
    for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 20) { const x = i % W, y = (i - x) / W; a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    if (x1 < 0) { cut.set(src, src); return src; }
    c.width = x1 - a + 1; c.height = y1 - b + 1; c.getContext('2d').drawImage(src, -a, -b); cut.set(src, c); return c;
  }

  /* ================================================================ pieces these cards share */

  /* How content somebody is, or how angry: a bar, and what it means in words. */
  function moodBar(art) {
    const b = bar(), words = el('span', 'words-only'), sign = art ? pic(art, 2) : null, n = el('div', 'mood-bar', sign, el('div', '', words, b.node));
    return { node: n, art(src) { paint(sign, src, 2); }, set(v, text, level) { b.set(v / 100); attr(b.node, 'data-level', level || (v < 43 ? 'low' : v < 58 ? 'mid' : 'good')); put(words, text); } };
  }
  const CONTENT = [[78, 'Hardly anybody would want it any other way.'], [65, 'Most people are content with it.'], [54, 'People can live with it.'], [43, 'A good many people grumble about it.'], [28, 'People have had enough of it.'], [0, 'Hardly anybody can stand it anymore.']];
  function step(list, v) { return list.find(q => v >= q[0])[1]; }

  /* An ideal is a line between two ends, and neither of them is the right one. The mark shows where somebody stands, or a whole town. list: [{k, dir, n}], voice: how strongly, in words. */
  const ALONE = [[66, 'Would not move an inch on this.'], [46, 'Feels strongly about it.'], [30, 'Thinks so.'], [0, 'Leans that way.']];
  const TOGETHER = [[42, 'Nearly everybody says so.'], [25, 'Most people say so.'], [12, 'More people say so than not.'], [0, 'Some say so, and some do not.']];
  function scales(box, list, voice) {
    keep(box, list, q => q.k, q => {
      const left = el('span', 'end'), right = el('span', 'end'), fill = el('i', 'fill'), at = el('i', 'mark-at'), said = el('p', 'said'), n = el('div', 'scale', left, el('span', 'track', el('i', 'middle'), fill, at), right, said);
      put(left, G.IDEALS[q.k][1].word); put(right, G.IDEALS[q.k][0].word);
      Object.assign(n, { _l: left, _r: right, _f: fill, _a: at, _s: said }); return n;
    }, (n, q) => {
      const far = Math.sqrt(Math.min(100, q.n) / 100) * 47, x = 50 + (q.dir > 0 ? far : -far), i = G.IDEALS[q.k][q.dir > 0 ? 0 : 1], c = color(barInk({ key: q.k, symbol: 'sd_' + q.k + (q.dir > 0 ? 1 : 2) }));
      const how = step(voice, q.n), before = list[list.indexOf(q) - 1];
      n._a.style.left = x + '%'; n._f.style.left = Math.min(50, x) + '%'; n._f.style.width = far + '%'; n._f.style.background = c;
      mark(n._r, 'on', q.dir > 0); mark(n._l, 'on', q.dir < 0); put(n._s, quoted(stop(i.text)) + (before && step(voice, before.n) === how ? '' : ' ' + how));
    });
  }

  /* A card with much to tell is a small book: a row of keys that stays in sight, and one page at a time. pages: [{id, word, art(), node, tell(all)}] */
  function book(v, pages) {
    const place = el('div', 'page-mark'), keys = {}, strip = attr(named(el('div', 'tools pages'), 'What to read about ' + v.name), 'role', 'tablist');
    pages.forEach((p, i) => {
      p.art1 = pic(p.art(), 2); mark(p.node, 'page', true);
      const b = keys[p.id] = attr(button('choice page-key', () => v.go(p.id), p.art1, el('span', 'word', p.word)), 'role', 'tab'); K.hush(p.art1, b);
      b.addEventListener('keydown', e => {                                                 // left and right turn the pages
        const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (by) { const next = pages[(i + by + pages.length) % pages.length]; e.preventDefault(); e.stopPropagation(); v.go(next.id); keys[next.id].focus(); }
      });
      strip.append(b);
    });
    const turn = id => pages.forEach(p => { const on = p.id === id; show(p.node, on); mark(keys[p.id], 'down', on); attr(keys[p.id], 'aria-selected', on); });
    v.page = pages[0].id; turn(v.page);
    v.go = id => { if (!keys[id]) return; v.page = id; turn(id); if (v.node.scrollTop > place.offsetTop) v.node.scrollTop = place.offsetTop; v.tell(true); };
    return { nodes: [place, strip, pages.map(p => p.node)], tell(force) { pages.forEach(p => paint(p.art1, p.art(), 2)); pages.find(p => p.id === v.page).tell(force); } };
  }
  /* Something this belongs to, in a few words, that opens its own card. list: [{key, art, text, go}] */
  function chips(box, list) {
    show(box, list.length > 0);
    keep(box, list, q => q.key, q => { const c = pic(q.art, 1), t = el('span', 'text'), n = q.go ? button('chip', () => n._go(), c, t) : el('span', 'chip', c, t); n._c = c; n._t = t; return n; }, (n, q) => { n._go = q.go; paint(n._c, q.art, 1); put(n._t, q.text); });
  }
  /* A row that opens something: a picture or two, a name, and up to four lines of words below. list: [{key, art, art2, scale, name, side, lines: [[words, class]], bar: {v, ink, level}, go}] */
  function rows(box, list) {
    show(box, list.length > 0);
    keep(box, list, q => q.key, q => {
      const c = pic(...inBadge(q.art, q.scale)), c2 = q.art2 ? pic(q.art2, 2) : null, nm = el('b', 'name'), side = el('span', 'dim count'), b = bar(), lines = [0, 1, 2, 3].map(() => el('span')), n = button('person rich', () => n._go(), c2 ? el('span', 'both', c, c2) : el('span', 'badge', c), el('span', 'words', el('span', 'top', nm, side), b.node, lines));
      Object.assign(n, { _c: c, _n: nm, _d: side, _b: b, _l: lines }); return attr(el('li', '', n), 'data-row', q.key);
    }, (li, q) => {
      const n = li.firstChild; n._go = q.go; paint(n._c, ...inBadge(q.art, q.scale)); put(n._n, q.name); put(n._d, q.side || ''); show(n._b.node, !!q.bar);
      if (q.bar) { n._b.set(q.bar.v); if (q.bar.level) attr(n._b.node, 'data-level', q.bar.level); n._b.node.firstChild.style.background = q.bar.ink ? color(q.bar.ink) : ''; }
      n._l.forEach((l, i) => { const w = (q.lines || []).filter(Boolean)[i]; show(l, !!w); if (w) { put(l, w[0]); l.className = w[1] || ''; } });
    });
  }
  /* A few faces, and a key for all the others when there are many. */
  function crowd(most) {
    const box = tiles([], 'small'), more = button('quiet-key', () => { most = 1e9; tell(last); }, ''), n = el('div', 'crowd', box, more);
    let last = [];
    function tell(list) { last = list; const now = list.length > most + 1 ? list.slice(0, most) : list; keep(box, now, p => p.id, p => faceTile(p)); show(more, now.length < list.length); put(more, 'And ' + count(list.length - now.length) + ' more'); }
    return { node: n, tell };
  }
  /* What the chronicle says about something, by its name: the last few entries, newest first. */
  function tales(kinds, name, f) {
    const l = Array.isArray(name) ? name : [name], end = f && endedAt(f);
    return G.S.log.filter(e => kinds.indexOf(e.kind) >= 0 && (!f || (e.t >= f.since - 2 && (end === undefined || e.t <= end + 2))) && (l.every(n => K.mentions(e.text, n)) || (f && f.name && K.mentions(e.text, f.name)))).slice(-8).reverse();
  }
  function taleList(title, kinds, name, f) {
    const box = el('ul', 'past plain-past'), n = part(title, box);
    let at = '';
    return { node: n, tell() {
      const S = G.S, key = S.log.length + ':' + (S.log.length ? K.keyOfEntry(S.log[S.log.length - 1]) : 0);
      if (key === at) return; at = key;
      const l = tales(kinds, name, f); show(n, l.length > 0);
      keep(box, l, K.keyOfEntry, e => attr(el('li', '', el('span', 'when', 'Year ' + G.date(Math.max(0, e.t)).year), el('span', 'text', e.text)), 'data-row', K.keyOfEntry(e)));
    } };
  }

  /* What a group wants in a town. The simulation makes up its mind when it is asked, so it is asked once a day at most. */
  let wants = {};
  function wantOf(s, t) {
    if (!G.sideWants || !t.rule) return '';
    const key = s.id + ':' + t.id, day = Math.floor(G.S.tick / G.C.DAY), w = wants[key];
    if (!w || w.day !== day || w.S !== G.S) wants[key] = { S: G.S, day, words: (inTown(t, () => ask(() => G.sideWants(s, t))) || {}).words || '' };
    return wants[key].words;
  }
  function wantText(s, t) { const w = wantOf(s, t); return w ? 'They want ' + stop(w) : ''; }
  function membersOf(s, t) { return G.membersOf ? ask(() => G.membersOf(s, t), []) : G.S.people.filter(p => p.side === s.id && (!t || p.town === t.id)); }
  function headOf(s, t) { return G.headOfSide ? ask(() => G.headOfSide(s, t)) : null; }
  function endOf(s) { return ((G.IDEALS || {})[s.key] || [{ word: '', text: '' }, { word: '', text: '' }])[s.dir > 0 ? 0 : 1]; }
  function groupsIn(t) { return (G.sidesIn ? ask(() => G.sidesIn(t), []) : []).map(s => ({ s, n: membersOf(s, t).length })).sort((a, b) => b.n - a.n); }

  /* ---- countries and coalitions ---- */
  function realmOf(t) { const r = G.realmOf ? ask(() => G.realmOf(t)) : one('realms', t.realm); return r && !over(r) ? r : null; }
  function blocsOf(t) { return (G.blocsOf ? ask(() => G.blocsOf(t), []) : all('blocs').filter(b => b.towns.indexOf(t.id) >= 0)).filter(b => !over(b)); }
  /* The towns of a country or a coalition; of one that is over, those that were in it. */
  function townsOf(x) { return (over(x) && x.was && x.was.length ? x.was : x.towns || []).map(town).filter(Boolean); }
  const RANK = { camp: 'camp', village: 'village', town: 'town', city: 'city' };
  function rankOf(t) { return (G.placeRank && RANK[ask(() => G.placeRank(t))]) || ''; }
  function eraOf(t) { const e = G.eraOf ? ask(() => G.eraOf(t)) : null; return !has(e) ? null : typeof e === 'object' ? e : G.ERAS.find(q => q.id === e) || null; }

  /* ================================================================ who is on which side of a quarrel */

  /* One side of a quarrel, whatever it is: {name, art, big: the portrait, for people, ink, folk: who belongs to it, go: opens its card}. */
  function party(q, t) {
    const S = G.S, p = q.k === 'house' ? G.person(q.id) : null, s = q.k === 'side' ? one('sides', q.id) : null, f = q.k === 'faith' ? one('faiths', q.id) : null;
    if (s) return { name: s.name, art: emblemArt(s), ink: inks(s)[1], folk: membersOf(s, t), go: () => openSide(s.id), says: endOf(s).text };
    if (f) return { name: f.name, art: G.icon(f.symbol), ink: 'A', folk: S.people.filter(o => o.faith && o.faith.id === f.id && (!t || o.town === t.id && !o.guest)), go: () => K.openFaith(f.id), says: (f.tenets || [])[0] || '' };
    if (q.k === 'house') return { name: q.name, art: p ? K.faceArt(p) : G.icon('ui_center'), big: p ? K.faceArt(p, 5) : null, ink: 'd', folk: p ? S.people.filter(o => (!t || o.town === t.id && !o.guest) && (o.id === p.id || o.id === p.mate || (!p.died && G.related && G.related(o, p)) || (p.kids || []).indexOf(o.id) >= 0)) : [], go: p ? () => K.openPerson(p.id) : null, says: '' };
    const h = G.person(q.id), r = t && t.rule, against = q.dir < 0, folk = r && G.approves ? grown(t).filter(o => (against ? o.id !== q.id && G.approves(o, t) < 45 : o.id === q.id || G.approves(o, t) > 55)) : [];
    return { name: q.name, art: against ? signOf('ui_speech', 'ui_question') : h && h.sex ? K.faceArt(h) : r ? ruleArt(r.kind) : G.icon('ui_people'), big: !against && h && h.sex ? K.faceArt(h, 5) : null, ink: 'v', folk, go: !against && h && h.sex ? () => K.openPerson(h.id) : t ? () => openTown(t.id, 'today') : null, says: '' };
  }
  const STATE = { words: 'So far only words', fists: 'It has come to blows', arms: 'They have taken up arms' };
  const HEAT = [[84, 'One more word, and it breaks.'], [66, 'They cannot sit at one table anymore.'], [46, 'They cross the street when they see each other.'], [24, 'They grumble about each other.'], [0, 'It has grown quiet.']];
  function endedAt(f) { return ['until', 'ended', 'over'].map(k => f[k]).find(n => typeof n === 'number'); }
  function feudsIn(t) { return all('feuds').filter(f => f.town === t.id && endedAt(f) === undefined).sort((a, b) => b.heat - a.heat); }
  /* Quarrels have a plain name as long as they are small: who against whom. Later people call them something. */
  function feudName(f) { return !f.name || /^the quarrel between /i.test(f.name) ? G.cap(f.a.name) + ' and ' + f.b.name : G.cap(f.name); }
  function feudRow(f) {
    const t = town(f.town), a = party(f.a, t), b = party(f.b, t), end = endedAt(f), name = feudName(f), who = G.cap(a.name) + ' against ' + b.name;
    return { key: 'feud' + f.id, art: a.art, art2: b.art, name, lines: [name === G.cap(f.a.name) + ' and ' + f.b.name ? null : [who, ''], end !== undefined ? ['It is over', 'dim'] : [STATE[f.state] || '', 'doing'], t && [G.cap(inText(t.name)) + (end !== undefined ? ', year ' + G.date(f.since).year + ' to ' + G.date(end).year : ', since year ' + G.date(f.since).year), 'when']], go: () => openFeud(f.id) };
  }
  /* A fight that is going on in a town right now: a war, or people of the town among themselves. */
  function frayIn(t) { return (G.fightIn && ask(() => G.fightIn(t))) || (G.frayIn && ask(() => G.frayIn(t))) || all('frays').find(q => q.to === t.id && !(q.fight || {}).over) || null; }

  /* ================================================================ the card of a town */

  /* A town that has just been in the news opens at the page where it stands. */
  const news = {};
  function inNews(page, ids) { ids.forEach(id => { if (has(id)) news[id] = { page, at: performance.now() }; }); }
  G.on('law', e => inNews('laws', [e.town.id])); G.on('rule', e => inNews('today', [e.town.id])); G.on('pact', e => inNews('others', e.league ? e.league.towns : [e.tie.a, e.tie.b])); G.on('row', e => inNews('others', [e.tie.a, e.tie.b]));
  G.on('war', e => { if (e.tie) inNews('others', [e.tie.a, e.tie.b]); }); G.on('lost', e => { if (e.id) inNews('things', [(e.town || {}).id]); }); G.on('learn', e => inNews('things', [(e.town || {}).id]));

  function openTown(id, page) {
    const t = town(id); if (!t) return;
    if (!page && news[id] && performance.now() - news[id].at < 14000) page = news[id].page;
    const v = K.openCard(townCard(t));                                                     // if it is open already, that one
    if (page && v.go) v.go(page);
  }

  /* The tab: the page of the town in view, and a row of flags to go from one to the next. js/90-ui.js */
  UI.townTab = function () {
    const row = el('div', 'town-pick'), hold = el('div', 'town-hold'), cards = {}, v = { id: 'tab:town', title: null, heading: 'This town', node: el('div', 'scroll town-tab', row, hold) }; let now = null, seen = null, all1 = null;
    function put1(t) { const c = cards[t.id] || (cards[t.id] = townCard(t)); if (now === c) return; if (now) { now.top = now.node.scrollTop; now.node.remove(); } now = c; c.id = 'tab:' + t.id; hold.append(c.node); c.node.scrollTop = c.top || 0; c.tell(true); }
    v.go = page => { if (now && now.go) now.go(page); };
    v.tell = force => {
      const l = K.towns(), here = K.townInView(); if (!here) return; if (!town(((now || {}).id || '').slice(4) * 1)) { if (now) now.node.remove(); now = null; seen = null; }
      if (seen !== here.id) { seen = here.id; put1(here); }                                 // the view has gone to another town, and the page goes along
      show(row, l.length > 1); v.heading = l.length > 1 ? l.length + ' towns' : 'Where they live';
      const few = l.length > 9 && UI.bySize ? UI.bySize(l).slice(0, 6) : l;                     // forty flags in a row are a wall: the largest ones, and a list of all of them
      if (!all1 && UI.showTowns) { all1 = button('pick all', () => UI.showTowns(), ''); row.after(all1); all1.style.margin = '0 3px 8px'; all1.style.alignSelf = 'start'; } if (all1) { show(all1, l.length > 9); put(all1, 'All ' + l.length + ' towns'); }
      keep(row, few, t => t.id, t => { const art = pic(townArt(t), 1), b = button('pick', () => { K.flyTo(t, t); }, art, el('span', 'name', t.name)); b._a = art; b.title = t.name; return b; }, (b, t) => { paint(b._a, ...inBadge(townArt(t), UI.flagOf(t) ? 1 : 2)); attr(b, 'aria-pressed', t.id === here.id); });
      now.tell(force);
    };
    return v;
  };

  function townCard(t) {
    const v = { id: 'town:' + t.id, name: t.name, title: cardTitle(t.name) }, art = pic(townArt(t), 4), about = el('p', ''), born = el('p', 'dim'), ties = el('div', 'chips'), news = el('ul', 'news'), why = UI.whyLine ? UI.whyLine(t) : null;
    const here = button('key', () => K.flyTo(t, t), icon('ui_center', 1), 'Go there'), fight = button('key', () => K.lookAt(frayIn(t)), icon('ui_war', 1), 'Go to the fight');
    const pages = book(v, [todayPage(t), UI.workPage && UI.workPage(t), groupsPage(t), lawsPage(t), thingsPage(t), othersPage(t), pastPage(t)].filter(Boolean));
    v.node = scroller('card town', el('header', 'portrait town-head', el('div', 'pole', el('span', 'frame', art), here), el('div', '', v.title, about, born, ties)), why ? why.node : null, news, fight, pages.nodes);
    const head = every(900, () => {
      const S = G.S, first = t === K.towns()[0], by = (t.founders || []).map(nameOf).filter(Boolean), n = K.folkOf(t).length, rank = rankOf(t), r = t.rule, from = town(t.from), src = waving(townArt(t)), boss = t.under && town(t.under.to);
      paint(art, src, K.fit(src, 104, 84, 5));
      put(about, rank ? 'A ' + rank + ' of ' + people(n) : plural(n, 'person lives here', 'people live here'));
      put(born, first ? 'Where it all began' : 'Founded in year ' + G.date(t.founded).year + (from ? ', from ' + inText(from.name) : t.fromName ? ', from ' + inText(t.fromName) : by.length ? ' by ' + G.list(by.slice(0, 2)) : ''));
      const l = [], realm = realmOf(t), f = r && r.kind === 'keepers' && one('faiths', r.faith);
      if (realm) l.push({ key: 'realm', art: realmFlag(realm), text: (realm.seat === t.id ? 'The seat of ' : 'Part of ') + realm.name, go: () => openRealm(realm.id) });
      blocsOf(t).forEach(b => l.push({ key: 'bloc' + b.id, art: blocArt(), text: 'A coalition: ' + b.name, go: () => openBloc(b.id) }));
      if (S.league && S.league.towns.indexOf(t.id) >= 0) l.push({ key: 'league', art: G.icon('ui_scroll'), text: 'Belongs to ' + S.league.name, go: () => v.go('others') });
      if (f) l.push({ key: 'faith', art: G.icon(f.symbol), text: G.cap(f.name) + ' and this town are one', go: () => K.openFaith(f.id) });
      if (boss) l.push({ key: 'under', art: townArt(boss), text: G.cap(inText(boss.name)) + ' decides for this town', go: () => openTown(boss.id) });
      chips(ties, l); if (why) why.tell();
      /* What nobody should miss: a war, a fight, the worst quarrel. */
      const tie = G.warOf && ask(() => G.warOf(t)), foe = tie && town(tie.a === t.id ? tie.b : tie.a), fray = frayIn(t), worst = feudsIn(t).filter(q => q.heat > 45 || q.state !== 'words')[0], bad = [];
      if (tie && tie.war && foe) bad.push({ key: 'war', art: G.icon('ui_war'), text: 'At war with ' + inText(foe.name), go: () => v.go('others') });
      if (worst) bad.push({ key: 'feud', art: signOf('ui_fist', 'ui_question'), text: G.cap(party(worst.a, t).name) + ' against ' + party(worst.b, t).name + ': ' + lower(STATE[worst.state] || ''), go: () => openFeud(worst.id) });
      show(news, bad.length > 0); show(fight, !!fray);
      keep(news, bad, q => q.key, q => { const w = el('span', 'text'), b = button('news-row', () => b._go(), pic(q.art, 2), w); b._w = w; return el('li', '', b); }, (li, q) => { li.firstChild._go = q.go; put(li.firstChild._w, q.text); });
    });
    v.tell = force => { head(force); pages.tell(force); };
    return v;
  }

  /* ---------------------------------------------------------------- what they have plenty of, and what they are short of: js/49-scarce.js */
  function stuffPart(t) {
    const much = el('div', 'chips'), few = el('ul', 'folk-rows'), more = el('p', 'dim signed', pic(signOf('ui_plenty', 'ui_box'), 2), 'Plenty of'), less = el('p', 'dim signed', pic(signOf('ui_short', 'ui_box'), 2), 'Short of'), node = part('What the ground gives', more, much, less, few);
    const tell = every(2500, () => {
      const s = G.stuffOf ? ask(() => G.stuffOf(t), null) : null, a = (s && s.rich) || [], b = (s && s.lack) || [], art = q => G.icon(q.item);
      chips(much, a.map(q => ({ key: q.item, art: art(q), text: G.cap(q.word) }))); show(more, a.length > 0);
      rows(few, b.map(q => ({ key: q.item, art: art(q), name: G.cap(q.word), lines: [[q.words, q.n > 0.6 ? '' : 'dim']], bar: { v: 1 - q.n, level: q.n > 0.7 ? 'low' : 'mid' }, go: () => K.openItem(q.item) }))); show(less, b.length > 0); show(node, a.length + b.length > 0);
    });
    return { node, tell };
  }

  /* ---------------------------------------------------------------- today: who decides, what matters, how they live */

  function todayPage(t) {
    const nobody = part('Who decides', el('p', 'dim', 'Nobody has to. There are few enough of them to simply ask each other.'));
    const sign1 = pic(G.icon('ui_people'), 3), kind = el('b', 'big-word'), since = el('span', 'when'), does = el('p'), gives = el('p', 'gives'), heads = tiles([], 'small heads'), mood = moodBar(), room = el('p', 'dim');
    const rule = part('Who decides', el('div', 'lead-row', sign1, el('div', '', kind, since)), does, gives, heads, mood.node, room);
    const polled = el('p', 'when'), voted = el('p', 'dim'), votes = el('ul', 'ballots'), election = part('The last election', polled, votes, voted);
    const what = el('div', 'scales'), taught = el('p', 'dim'), matters = part('What matters to people here', what, taught);
    const live = el('p', 'live'), chest = el('p', 'dim'), omen = el('p', 'dim'), how = part('How they live', live, chest, omen), stuff = stuffPart(t);
    if (UI.herdPart) UI.herdPart(t, stuff);                                                 // the animals: js/92-herds-ui.js
    const green = el('p', 'dim'), land = part('The land around', green, el('p', 'dim risk'), el('p', 'dim climate')), trees = el('p', 'dim');      // js/26-nature.js; the other two are filled in by js/74-disaster-view.js and js/73-weather-view.js
    const tell = every(900, () => {
      const S = G.S, r = t.rule, n = K.folkOf(t).length;
      show(nobody, !r); show(rule, !!r); stuff.tell();
      if (r) {
        const R = G.RULE[r.kind], head = G.byId(S.people, r.head), seats = r.seats.map(k => G.byId(S.people, k)).filter(Boolean), low = has(r.low) ? Math.floor((G.cal() - r.low) / G.C.DAY / G.C.YEAR) : 0, most = G.roomFor ? G.roomFor(t) : 0, trust = has(r.trust) ? r.trust : 55;
        paint(sign1, ruleArt(r.kind), 3); put(kind, r.kind === 'house' && r.house ? G.cap(r.house.name) : R.name); put(since, 'Since ' + when(r.since)); put(does, R.does); put(gives, R.gives || ''); show(gives, !!R.gives);
        const faces = r.kind === 'circle' ? [] : r.kind === 'leader' || r.kind === 'votes' || r.kind === 'house' || r.kind === 'strong' ? [head].filter(Boolean) : seats;
        show(heads, faces.length > 0); keep(heads, faces, p => p.id, p => faceTile(p, p === head && r.kind !== 'elders' && G.ruleTitle ? G.ruleTitle(t) : ''));
        mood.set(trust, step(CONTENT, trust) + (low >= 1 ? ' It has been like that for ' + (low === 1 ? 'a year.' : count(low) + ' years.') : '') + (r.refused && head ? ' They have sat down in protest, and ' + head.name + ' let them sit.' : ''));
        put(room, !most ? '' : n > most + 2 ? 'There are too many of them for it by now. It works for about ' + most + ' people.' : n > most * 0.86 ? 'There are almost too many of them for it. It works for about ' + most + ' people.' : 'It works for up to about ' + most + ' people.'); show(room, !!most);
      }
      tellVotes(r);
      const l = G.spiritRanked && grown(t).length > 3 ? ask(() => G.spiritRanked(t, 4), []).slice(0, 3) : [];
      const cul = G.cultureOf ? ask(() => G.cultureOf(t)) : null, end = q => lower(G.IDEALS[q.k][q.dir > 0 ? 0 : 1].text), learned = cul && cul.judged >= 0.7 && cul.likes.n > 0.012;      // their second nets, asked without warning: js/35-brain.js
      put(taught, learned ? 'What has happened to them has taught most people here to trust \u201c' + end(cul.likes) + '\u201d sooner than \u201c' + end(cul.mistrusts) + '\u201d.' : ''); show(taught, !!learned);
      show(matters, l.length > 0 || !!learned); scales(what, l, TOGETHER);
      const ways = G.waysOf ? ask(() => G.waysOf(t), '') : '', kept = Object.keys(t.reserve || {}).reduce((m, k) => m + t.reserve[k], 0), put1 = kept > 4 && G.law && G.law('tenth', t);
      put(live, ways); show(live, !!ways); put(chest, 'The town has put aside ' + kept + ' portions of food for bad days.'); show(chest, !!put1);
      const sign = G.omenOf ? ask(() => G.omenOf(t)) : null, seer = t.omen ? nameOf(t.omen.by) : ''; put(omen, sign ? (seer || 'Somebody') + ' has read a sign: ' + stop(sign) : ''); show(omen, !!sign); show(how, !!ways || !!put1 || !!sign);
      const grows = G.natureOf ? ask(() => G.natureOf(t)) : null; put(green, grows ? grows.words : ''); if (G.woodWords) { if (!trees.isConnected) green.after(trees); const w = ask(() => G.woodWords(t), ''); put(trees, w || ''); show(trees, !!w); } show(land, !!grows || !!G.riskWords || !!G.climateWords);
    });
    /* Who ran, for whom, and how many pebbles were in each jar. votes: [person id, name, pebbles, group id] */
    function tellVotes(r) {
      const last = r && r.kind === 'votes' && r.last ? r.last : null, l = last ? last.votes : [], most = Math.max(1, ...l.map(q => q[2])), next = r && last ? Math.max(1, Math.round((r.next - G.cal()) / G.C.DAY / G.C.YEAR)) : 0;
      show(election, l.length > 0); if (!l.length) return;
      const won = one('sides', l[0][3]), w = won && has(r.promise) ? wantOf(won, t) : '';
      keep(votes, l, q => last.tick + ':' + q[0], q => {
        const p = G.person(q[0]), s = one('sides', q[3]), b = bar(), row = button('ballot', () => K.openPerson(q[0]), p ? face(p, 2) : icon('ui_people', 2), el('span', 'words', el('b', 'name', q[1]), el('span', 'of', s ? pic(emblemArt(s), 1) : null, el('span', '', s ? 'of ' + s.name : 'for no group'))), b.node, el('b', 'n', q[2]));
        b.set(q[2] / most); if (s) b.node.firstChild.style.background = color(barInk(s)); return el('li', q === l[0] ? 'won' : '', row);
      });
      put(polled, when(last.tick)); put(voted, (w ? l[0][1] + ' had promised ' + stop(w) + ' ' : '') + 'The next one is in ' + (next === 1 ? 'a year.' : count(next) + ' years.'));
    }
    return { id: 'today', word: 'Today', art: () => G.icon('ui_sun'), node: el('div', '', nobody, rule, election, matters, stuff.node, how, land), tell };
  }

  /* ---------------------------------------------------------------- groups and quarrels */

  function groupsPage(t) {
    const list = el('ul', 'folk-rows'), none = el('p', 'dim'), loose = el('p', 'dim'), groups = part('Groups', list, none, loose), quarrels = el('ul', 'folk-rows'), two = el('ul', 'grudges'), trouble = part('Quarrels', quarrels, two), idols = tiles([], 'small'), making = el('p', 'dim'), so = bar('now'), stand = part('What they made to look up to', idols, making, so.node);
    const tell = every(1100, () => {
      const l = groupsIn(t), folk = grown(t), alone = folk.filter(p => !G.sideOf || !ask(() => G.sideOf(p))).length;
      rows(list, l.map(q => { const h = headOf(q.s, t), w = wantText(q.s, t); return { key: q.s.id, art: emblemArt(q.s), name: G.cap(q.s.name), side: people(q.n), bar: { v: q.n / Math.max(1, folk.length), ink: barInk(q.s) }, lines: [[quoted(endOf(q.s).text), ''], h && [h.name + ' speaks for them.' + (w ? ' ' + w : ''), 'dim'], !h && w && [w, 'dim']], go: () => openSide(q.s.id) }; }));
      show(none, !l.length); put(none, t.rule ? 'No groups yet. What people think, they have only told each other so far.' : 'No groups. There are few enough of them to simply talk.');
      show(loose, l.length > 0 && alone > 0); put(loose, alone > folk.length * 0.6 ? 'Most people here belong to no group.' : G.cap(count(alone)) + (alone === 1 ? ' grown person belongs to no group.' : ' grown people belong to no group.'));
      const f = feudsIn(t), g = grudgesIn(t); rows(quarrels, f.map(feudRow)); tellGrudges(two, g); show(trouble, f.length + g.length > 0);
      const i = all('idols').filter(q => q.town === t.id || (q.home === t.id && q.state === 'taken')), fig = t.figure, was = fig && one('idols', fig.idol), out = fig && STUFF[fig.mat] ? ' out of ' + STUFF[fig.mat] : '';
      show(stand, i.length > 0 || !!fig); show(idols, i.length > 0); keep(idols, i, q => q.id + ':' + q.name, q => idolTile(q)); show(making, !!fig); show(so.node, !!fig);
      if (fig) { put(making, was ? fig.byName + ' is making ' + was.name + ' again, greater' + (out && ',' + out) + '.' : fig.byName + ' is making something' + out + ', and does not say what it is going to be.'); so.set((fig.done || 0) / Math.max(1, fig.of || 1)); }
    });
    return { id: 'groups', word: 'Groups', art: () => { const l = all('sides').length && groupsIn(t)[0]; return l ? emblemArt(l.s) : G.icon('ui_company'); }, node: el('div', '', groups, trouble, stand), tell };
  }
  /* Two people who cannot stand each other: {a, b, heat, words}. */
  function grudgesIn(t) {
    return all('grudges').map(g => ({ g, a: G.byId(G.S.people, g.a), b: G.byId(G.S.people, g.b) })).filter(q => q.a && q.b && q.a.town === t.id && q.b.town === t.id && q.g.heat > 14).sort((x, y) => y.g.heat - x.g.heat).slice(0, 5)
      .map(q => { const w = (ask(() => G.grudgesOf(q.a), []) || []).find(o => K.idOf(o.who) === q.b.id); return Object.assign(q, { words: w && w.words ? q.a.name + ' ' + lower(w.words) : '' }); });
  }
  function tellGrudges(box, list) {
    show(box, list.length > 0);
    keep(box, list, q => q.g.id, q => { const w = el('span', 'text'), b = bar(), li = el('li', '', named(button('face-key', () => K.openPerson(q.a.id), face(q.a, 2)), q.a.name), named(button('face-key', () => K.openPerson(q.b.id), face(q.b, 2)), q.b.name), el('span', 'words', el('b', 'name', q.a.name + ' and ' + q.b.name), w, b.node)); li._w = w; li._b = b; attr(b.node, 'data-level', 'low'); return attr(li, 'data-row', 'grudge' + q.g.id); },
      (li, q) => { put(li._w, q.words ? stop(q.words) : ''); show(li._w, !!q.words); li._b.set(q.g.heat / 100); });
  }

  /* ---- wrongs that others know about ---- */
  function casesIn(t) { return all('cases').filter(c => c.town === t.id && c.state !== 'over' && G.person(c.who)).slice().sort((a, b) => b.t - a.t).slice(0, 5); }
  function verdictText(c, p) {
    const w = she(p), now = G.S.tick;
    return { forgiven: 'It was forgiven.', amends: p.owe ? 'It has to be made good.' : 'It has been made good.', work: p.toil > 0 ? G.cap(w.she) + ' is working it off, a few days for the town.' : 'It has been worked off.', shunned: p.shunned > now ? 'Nobody talks to ' + w.them + ' at the moment.' : 'Nobody talked to ' + w.them + ' for some days.', 'sent away': G.cap(w.she) + ' had to leave.' }[c.verdict] || 'It has been settled.';
  }
  /* What was done, in the words of the one who did it (G.moralsOf), as long as it is among the last things they did. */
  function deedText(c, p) {
    const l = p.deeds || [], i = l.findIndex(d => d.t === c.t && d.k === c.k), m = i >= 0 && G.moralsOf ? ask(() => G.moralsOf(p)) : null, q = has(c.to) && G.person(c.to); if (m && m.deeds && m.deeds[l.length - 1 - i]) return m.deeds[l.length - 1 - i];
    const d = G._morals && G._morals.deeds && G._morals.deeds[c.k], x = !has(c.x) ? 'something' : G.item(c.x) ? lower(G.nameOf(c.x, 2)) : String(c.x);
    return d && d.did ? d.did.replace(/\{(\w+)\}/g, (a, k) => ({ q: q ? q.name : 'somebody', x: x, him: she(p).them, his: she(p).her, he: she(p).she })[k] || '') : '';
  }
  function caseText(c) {
    const p = G.person(c.who), q = has(c.to) && G.person(c.to), by = has(c.by) && c.by !== p.id ? nameOf(c.by) : '', said = c.words || deedText(c, p);
    return { what: said || (q ? 'Something ' + p.name + ' did to ' + q.name + '.' : 'Something ' + p.name + ' did.'), how: c.state === 'judged' ? verdictText(c, p) : c.state === 'known' ? (by ? by + ' has brought it up. ' : '') + 'They will talk about it by the fire.' : 'People only whisper about it so far.' };
  }
  function tellCases(box, list) {
    keep(box, list, c => c.id, c => { const p = G.person(c.who), a = el('span', ''), b = el('span', 'dim'), row = button('person rich', () => K.openPerson(c.who), face(p, 2), el('span', 'words', el('span', 'top', el('b', 'name', p.name)), a, b, el('span', 'when', when(c.t)))); row._a = a; row._b = b; return attr(el('li', '', row), 'data-row', 'case' + c.id); },
      (li, c) => { const w = caseText(c); put(li.firstChild._a, stop(w.what)); put(li.firstChild._b, w.how); });
  }

  /* ---------------------------------------------------------------- laws */

  function lawsPage(t) {
    const sum = el('p', 'dim'), list = el('ul', 'laws'), none = el('p', 'dim', 'No laws yet. They settle things as they come.'), held = el('p', 'held'), wrongs = el('ul', 'cases'), right = part('Right and wrong', held, wrongs), node = el('div', '', right, part('Laws', sum, none, list));
    /* What most people here hold to be right, each for themselves: no law says so. */
    function tellRight() {
      const O = G.OUTLOOK, n = {}, folk = grown(t).filter(p => p.outlook && O && O[p.outlook]); folk.forEach(p => { n[p.outlook] = (n[p.outlook] || 0) + 1; });
      const l = Object.keys(n).sort((a, b) => n[b] - n[a]), top = l[0], share = top ? n[top] / folk.length : 0, key = top + ':' + (share > 0.5 ? 2 : share > 0.3 ? 1 : 0) + ':' + l[1]; show(held, !!top); if (!top || held._key === key) return; held._key = key;
      swap(held, pic(signOf(O[top].icon, 'ui_heart'), 2), el('span', '', quoted(stop(O[top].text)) + (share > 0.5 ? ' Most people here live by that, and no law says so.' : share > 0.3 ? ' More people here live by that than by anything else.' : ' There is no one answer here, but this one is given most often.') + (l[1] && share <= 0.5 ? ' Others say: ' + lower(stop(O[l[1]].text)) : '')));
    }
    const tell = every(900, () => {
      const c = casesIn(t); tellRight(); tellCases(wrongs, c); show(wrongs, c.length > 0); show(right, c.length > 0 || !held.hidden);
      const l = t.rule ? t.rule.laws.slice().reverse() : [], own = l.filter(q => q.own).length;
      show(none, !l.length); show(list, l.length > 0); show(sum, l.length > 2);
      put(sum, G.cap(count(l.length)) + ' laws. ' + (own === l.length ? 'They thought of every one of them on their own.' : own > 1 ? G.cap(count(own)) + ' of them exist nowhere else.' : own ? 'One of them exists nowhere else.' : ''));
      keep(list, l, q => q.id + ':' + q.tick, q => lawRow(q));
    });
    return { id: 'laws', word: 'Laws', art: () => G.icon('ui_scroll'), node, tell };
  }
  function lawRow(l) {
    const q = G.lawOf(l), p = has(l.by) && G.person(l.by), s = one('sides', l.side), who = el('div', 'chips');
    chips(who, [p && { key: 'by', art: K.faceArt(p), text: p.name + ' asked for it', go: () => K.openPerson(p.id) }, s && { key: 'side', art: emblemArt(s), text: 'with ' + s.name, go: () => openSide(s.id) }].filter(Boolean));
    return el('li', l.own ? 'own-law' : '', el('span', 'law-head', el('b', 'name', q.name), l.own ? el('span', 'tag', pic(signOf('ui_idea', 'ui_star'), 1), 'Their own') : null), el('span', '', q.text), q.does ? el('span', 'does', q.does) : null, who,
      el('span', 'when', when(l.tick) + (l.by === null ? ', for all of ' + (l.name || 'them') + '.' : !p && l.name ? ', asked for by ' + l.name + '.' : '.') + (l.own ? ' There had never been such a law anywhere.' : '')));
  }

  /* ---------------------------------------------------------------- things: what they know how to make, and what they have never seen */

  function thingsPage(t) {
    const sum = el('p'), along = el('p', 'dim'), fewMore = el('p', 'dim'), onlyBox = tiles([], 'small'), onlyMore = el('p', 'dim'), only = part('Only they can make this', onlyBox, onlyMore), fewBox = el('ul', 'folk-rows'), few = part('Hanging by a thread', el('p', 'dim', 'Hardly anybody here knows how. If nobody learns it in time, it is gone.'), fewBox, fewMore), fromBox = el('ul', 'folk-rows'), from = part('What came from others', fromBox), farBox = tiles([], 'small'), farMore = el('p', 'dim'), far = part('What nobody here has ever seen', farBox, farMore), oddBox = tiles([], 'small'), odd = part('Here, but nobody knows how it is made', oddBox, el('p', 'dim', 'Once it breaks, that is the end of it.')), lostBox = el('ul', 'folk-rows'), lost = part('What they have forgotten', lostBox);
    const all1 = button('quiet-key', () => { const v = K.tabView('inventions'); v.where = String(t.id); K.openTab('inventions'); }, icon('ui_book', 1), 'See everything they know');
    const tell = every(2500, () => {
      const mine = t.known || G.S.known, world = K.allKnown(), ids = Object.keys(world).filter(id => G.item(id)), n = ids.filter(id => mine[id]).length, age = eraOf(t);
      put(sum, (age ? G.cap(inText(t.name)) + ' lives in ' + lower(age.name) + '. ' : '') + (n >= ids.length ? 'They know how to make everything that anybody has thought of so far.' : 'They know ' + n + ' of the ' + ids.length + ' things that anybody has thought of so far.'));
      const o = (G.onlyHere ? ask(() => G.onlyHere(t), []) : []).filter(id => G.item(id)).sort((a, b) => ((mine[b] || {}).tick || 0) - ((mine[a] || {}).tick || 0));
      show(only, o.length > 0); keep(onlyBox, o.slice(0, 12), id => id, id => tile(id, { scale: 2 })); show(onlyMore, o.length > 12); put(onlyMore, 'And ' + count(o.length - 12) + ' more.');
      const can = id => (mine[id].who || []).map(k => G.byId(G.S.people, k)).filter(Boolean), thin = Object.keys(mine).filter(id => mine[id].who && G.item(id)).map(id => ({ id, who: can(id) })).filter(q => q.who.length && q.who.length < 4).sort((a, b) => a.who.length - b.who.length || mine[b.id].tick - mine[a.id].tick);
      show(few, thin.length > 0); rows(fewBox, thin.slice(0, 6).map(q => ({ key: q.id, art: G.icon(q.id), name: G.item(q.id).name, lines: [['Only ' + G.list(q.who.map(p => p.name)) + ' can make ' + (/^an? /.test(K.an(q.id)) ? 'one.' : 'it.'), 'dim']], go: () => K.openItem(q.id) }))); show(fewMore, thin.length > 6); put(fewMore, 'The same goes for ' + count(thin.length - 6) + (thin.length === 7 ? ' other thing.' : ' other things.'));
      const src = {}, day1 = t.founded + G.C.DAY; let bundle = 0;
      Object.keys(mine).forEach(id => { const k = mine[id]; if (!k.how || k.how === 'made' || !G.item(id) || !town(k.from) || k.from === t.id) return; if (k.how === 'brought' && k.tick <= day1) { bundle++; return; } (src[k.from] = src[k.from] || []).push(id); });
      put(along, 'When they came from ' + inText((town(t.from) || {}).name || 'far away') + ', they brought ' + (bundle === 1 ? 'one of them' : bundle + ' of them') + ' along in their heads.'); show(along, bundle > 0);
      const l = Object.keys(src).map(k => ({ t: town(+k), ids: src[k].sort((a, b) => mine[b].tick - mine[a].tick) })).sort((a, b) => b.ids.length - a.ids.length);
      show(from, l.length > 0); rows(fromBox, l.map(q => ({ key: q.t.id, art: townArt(q.t), scale: UI.flagOf(q.t) ? 1 : 2, name: q.t.name, side: plural(q.ids.length, 'thing', 'things'), lines: [[G.cap(G.list(q.ids.slice(0, 4).map(id => lower(G.nameOf(id))).concat(q.ids.length > 4 ? [count(q.ids.length - 4) + ' more'] : []))) + '.', 'dim']], go: () => openTown(q.t.id, 'things') })));
      const strange = Object.keys(t.odd || {}).filter(id => !mine[id] && G.item(id)); show(odd, strange.length > 0); keep(oddBox, strange.slice(0, 12), id => id, id => tile(id, { scale: 2 }));
      const l2 = Object.keys(t.lost || {}).filter(id => !mine[id] && G.item(id)).sort((a, b) => t.lost[b].tick - t.lost[a].tick).slice(0, 6); show(lost, l2.length > 0);
      rows(lostBox, l2.map(id => ({ key: id, art: K.ghostArt(id, 0), name: G.item(id).name, lines: [[(t.lost[id].byName && t.lost[id].byName !== 'Somebody' ? t.lost[id].byName + ' was the last one who knew' : 'The last one who knew is gone') + ', until year ' + G.date(t.lost[id].tick).year + '.', 'dim']], go: () => K.openItem(id) })));
      const gone = ids.filter(id => !mine[id] && !(t.odd || {})[id] && !(t.lost || {})[id]).sort((a, b) => world[a].tick - world[b].tick); show(far, gone.length > 0); keep(farBox, gone.slice(-12).reverse(), id => id, id => button('tile', () => K.openItem(id), el('span', 'plinth', pic(K.ghostArt(id, 0), 2)), el('span', 'name', K.fold(G.nameOf(id))))); show(farMore, gone.length > 12); put(farMore, 'And ' + count(gone.length - 12) + ' more.');
      show(all1, K.manyTowns() && !!t.known);
    });
    return { id: 'things', word: 'Things', art: () => signOf('ui_idea', 'ui_box'), node: el('div', '', part('What they know', sum, along, all1), only, few, lost, odd, from, far), tell };
  }

  /* ---------------------------------------------------------------- the others: country, friends, neighbors, war and peace */

  function othersPage(t) {
    const S0 = K.towns, lands = el('ul', 'folk-rows'), feel = el('ul', 'deeds'), friends = el('p', 'dim'), league = el('p', 'league'), belong = part('Where they belong', lands, feel, league, friends);
    const fight = el('p', 'war-now'), tired = el('ul', 'votes tired'), fights = el('p', ''), past = el('ul', 'laws'), under = el('p', 'league'), look = button('key', () => K.lookAt(frayIn(t)), icon('ui_war', 1), 'Go to the fight'), warPart = part('War and peace', under, fight, fights, tired, look, past);
    const ties = el('ul', 'ties'), tiesPart = part('Neighbors', ties), diplo = UI.diploPart ? UI.diploPart(t) : null, field = UI.fieldPart ? UI.fieldPart(t) : null, alone = el('p', 'dim', 'They know of nobody else. There is only the horizon.');
    if (field) past.before(field.node);          // whom they have met on the way: js/92-meeting-ui.js
    const goal = el('p', 'dim'); fight.after(goal);                                        // what a war is about: js/49-scarce.js
    const tell = every(900, () => {
      const S = G.S, r = realmOf(t), l = [], help = (G.allies ? ask(() => G.allies(t), []) : []).map(q => (typeof q === 'object' ? q : town(q))).filter(q => q && q !== t);
      const m = r && r.seat !== t.id && G.belongs ? ask(() => G.belongs(t)) : null, why = (m && m.why) || [];
      if (r) l.push({ key: 'realm' + r.id, art: realmFlag(r), scale: 1, name: G.cap(r.name), bar: m ? { v: m.mood / 100, level: moodLevel(m.mood) } : null, lines: [m && [moodWord(m.mood), ''], [(r.seat === t.id ? 'It is decided here, for ' : 'With ') + (r.seat === t.id ? count(townsOf(r).length) + ' towns.' : G.list(townsOf(r).filter(q => q !== t).map(q => inText(q.name))) + '.'), 'dim']], go: () => openRealm(r.id) });
      show(feel, why.length > 0); keep(feel, why, w => w, w => el('li', '', stop(w)));
      blocsOf(t).forEach(b => l.push({ key: 'bloc' + b.id, art: blocArt(), name: G.cap(b.name), lines: [[has(b.against) && town(b.against) ? 'Against ' + inText(town(b.against).name) + '.' : 'They stand by each other.', 'dim']], go: () => openBloc(b.id) }));
      rows(lands, l); show(friends, help.length > 0); put(friends, 'If somebody attacked them, ' + G.list(help.map(q => inText(q.name))) + ' would come.');
      const inLeague = S.league && S.league.towns.indexOf(t.id) >= 0; show(league, !!inLeague); if (inLeague) put(league, 'Belongs to ' + S.league.name + ' since ' + when(S.league.since) + '.'); show(belong, l.length > 0 || help.length > 0 || !!inLeague);
      tellWar();
      const others = S0().filter(o => o !== t).map(o => ({ o, tie: (S.ties || {})[Math.min(o.id, t.id) + '|' + Math.max(o.id, t.id)] })).filter(q => q.tie).sort((a, b) => b.tie.warmth - a.tie.warmth);
      show(tiesPart, others.length > 0); show(alone, !others.length && !l.length); if (diplo) diplo.tell();          // treaties, envoys, borders: js/92-diplo-ui.js
      const digs = q => [q.tie.row && G.aboutStuff ? ask(() => G.aboutStuff(q.tie), '') : '', G.digWords ? ask(() => G.digWords(q.tie), '') : ''].filter(Boolean).join(' ');
      keep(ties, others, q => q.o.id, q => { const b = bar(''), word = el('span', 'dim'), row = el('p', 'row-text'), pacts = el('span', 'dim'), think = el('span', 'dim'), art = pic(townArt(q.o), 1), li = el('li', '', button('person', () => openTown(q.o.id), el('span', 'badge', art), el('span', 'words', el('b', 'name', q.o.name), word, b.node, row, pacts, think))); Object.assign(li, { _b: b, _w: word, _r: row, _p: pacts, _a: art, _t: think }); return li; },
        (li, q) => { paint(li._a, ...inBadge(townArt(q.o), UI.flagOf(q.o) ? 1 : 2)); li._b.set(q.tie.warmth / 100); attr(li._b.node, 'data-level', q.tie.closed || q.tie.warmth < 30 ? 'low' : q.tie.row || q.tie.warmth < 50 ? 'mid' : ''); put(li._w, G.tieWord(q.tie)); const far = G.mindsApart ? ask(() => G.mindsApart(t, q.o), 0) : 0; put(li._t, far > 0.2 ? 'They have come to think differently over there.' : far > 0 && far < 0.1 ? 'They think much as people do here.' : ''); show(li._t, far > 0.2 || (far > 0 && far < 0.1)); put(li._r, q.tie.row ? q.tie.row.text : ''); show(li._r, !!q.tie.row); put(li._p, q.tie.pacts.map((p, i) => (i ? lower : String)(G.PACTS[p.id].name)).join(', ')); show(li._p, q.tie.pacts.length > 0); });
      others.forEach((q, i) => { const li = ties.children[i], w = li && li.querySelector('.words'); if (!w) return; if (!li._d) w.append(li._d = el('span', 'dim')); put(li._d, digs(q)); show(li._d, !!li._d.textContent); });
    });
    /* At war with whom, how it stands, how tired both sides are; and the wars that are over. */
    function tellWar() {
      const S = G.S, tie = G.warOf ? ask(() => G.warOf(t)) : null, w = tie && tie.war, foe = tie && town(tie.a === t.id ? tie.b : tie.a), old = (S.wars || []).filter(q => q.a === t.id || q.b === t.id).reverse().slice(0, 12), mine = S0().filter(q => q.under && q.under.to === t.id), above = t.under && town(t.under.to);
      if (field) field.tell(); show(warPart, !!(w || old.length || mine.length || above || (field && !field.node.hidden))); show(fight, !!w); show(fights, !!w); show(tired, !!w); show(past, old.length > 0); show(under, !!(above || mine.length)); show(look, !!w && !!frayIn(t));
      put(under, above ? G.cap(inText(above.name)) + ' decides for this town since ' + when(t.under.since) + ', and gets a cart of food every autumn.' : mine.length ? 'Decides for ' + G.list(mine.map(q => inText(q.name))) + ' as well.' : '');
      const about = w && G.aboutStuff ? ask(() => G.aboutStuff(tie), '') : ''; put(goal, about); show(goal, !!about);
      if (w && foe) {
        const here = w.lost[t.id] || 0, there = w.lost[foe.id] || 0, n = w.fights.length;
        put(fight, 'At war with ' + inText(foe.name) + ' since ' + when(w.since) + ': ' + w.name + '.');
        put(fights, (n ? plural(n, 'fight', 'fights') + ' so far. ' : 'Nobody has struck a blow yet. ') + (here + there ? 'Lost here: ' + here + '. Lost there: ' + there + '.' : n ? 'Nobody has died.' : ''));
        keep(tired, [[t.id, G.cap(inText(t.name))], [foe.id, G.cap(inText(foe.name))]], q => q[0], q => { const b = bar(''), li = named(el('li', '', el('span', 'name', q[1]), b.node, el('span', 'dim', '')), 'How tired of it'); li._b = b; return li; }, (li, q) => { const m = w.tired[q[0]] || 0; li._b.set(Math.min(1, m / 100)); put(li.lastChild, m > 80 ? 'worn out' : m > 50 ? 'tired of it' : m > 25 ? 'less sure' : 'angry'); });
      }
      keep(past, old, q => q.id, q => { const o = town(q.a === t.id ? q.b : q.a), dead = Object.keys(q.lost || {}).reduce((n, k) => n + q.lost[k], 0); return el('li', '', el('b', 'name', G.cap(q.name)), el('span', '', 'Against ' + inText(o ? o.name : 'a town that is gone') + ', year ' + G.date(q.since).year + (G.date(q.until).year > G.date(q.since).year ? ' to ' + G.date(q.until).year : '') + '. ' + (q.fights ? plural(q.fights, 'fight', 'fights') + (dead ? ', ' + plural(dead, 'life', 'lives') + '.' : ', and nobody died.') : 'Nobody ever struck a blow.')), el('span', 'when', q.won ? (q.won === t.id ? 'Won.' : 'Lost.') : 'It ended with a handshake.')); });
    }
    return { id: 'others', word: 'Others', art: () => signOf('ui_globe', 'ui_land'), node: el('div', '', belong, warPart, tiesPart, diplo ? diplo.node : null, alone), tell };
  }

  /* ---------------------------------------------------------------- the past: how they came to be who they are */

  function pastPage(t) {
    const list = el('ul', 'past'), more = button('quiet-key', () => { long = !long; at = ''; tell(true); }, ''), strip = el('ol', 'reigns'), ways = part('How they have decided things', strip), node = el('div', '', ways, part('How they came to be who they are', list, more));
    let long = false, at = '';
    const tell = every(1800, () => {
      const S = G.S, key = [S.log.length, S.log.length ? K.keyOfEntry(S.log[S.log.length - 1]) : 0, all('realms').length, all('blocs').length, (S.wars || []).length, long].join(); if (key === at) return; at = key;
      const w = waysOf(t); show(ways, w.length > 1);
      keep(strip, w, q => q.key, q => attr(named(el('li', '', pic(ruleArt(q.kind), 2), el('span', 'when', q.from)), G.RULE[q.kind].name + ', from year ' + q.from), 'title', G.RULE[q.kind].name + ', from year ' + q.from), (li, q) => { li.style.flexGrow = Math.max(1, q.years); mark(li, 'now', q.now); });
      const h = historyOf(t), short = h.slice().sort((a, b) => b.w - a.w || a.t - b.t).slice(0, 14), now = long ? h : h.filter(q => short.indexOf(q) >= 0);
      show(more, h.length > short.length); put(more, long ? 'Only what mattered most' : 'Show all of it');
      keep(list, now, q => q.key, q => { const kids = [el('span', 'when', 'Year ' + G.date(Math.max(0, q.t)).year), el('span', 'mark', fitted(q.art, 40, 32, 2)), el('span', 'words', el('b', 'name', q.head), q.text ? el('span', 'text', q.text) : null)]; return attr(el('li', q.w > 80 ? 'turn' : '', q.go ? button('entry', q.go, kids) : el('div', 'entry', kids)), 'data-row', q.key); });
    });
    return { id: 'past', word: 'Past', art: sandArt, node, tell };
  }
  /* Which way of deciding a sentence of the chronicle tells about: found by the words that only that sentence has. {kind, text: the sentence without what came before it} */
  function ruleIn(text) {
    for (const k in G.RULE || {}) for (const s of G.RULE[k].start || []) {
      const bits = s.split(/\{\w+\}/), long = bits.map(b => b.trim()).filter(b => b.length > 12).sort((a, b) => b.length - a.length)[0], i = long ? text.indexOf(long) : -1; if (i < 0) continue;
      const first = bits[0].trim(), j = first.length > 3 ? text.lastIndexOf(first, i) : text.lastIndexOf('. ', i) + 1; return { kind: k, text: text.slice(Math.max(0, j)).trim() };
    }
    return null;
  }
  /* Every way of deciding a town has had, and for how many years: [{key, kind, from: year, years, now}]. The last seven, if there were more. */
  function waysOf(t) {
    const out = [], y = tick => G.date(Math.max(0, tick)).year;
    G.S.log.forEach(e => { if (e.kind !== 'rule' || !e.big || !K.mentions(e.text, t.name)) return; const r = ruleIn(e.text); if (r) out.push({ key: K.keyOfEntry(e), kind: r.kind, from: y(e.t) }); });
    if (t.rule && (!out.length || out[out.length - 1].kind !== t.rule.kind)) out.push({ key: 'now' + t.rule.since, kind: t.rule.kind, from: y(t.rule.since) });
    out.forEach((q, i) => { q.years = (out[i + 1] ? out[i + 1].from : y(G.S.tick)) - q.from; q.now = i === out.length - 1; }); return out.slice(-7);
  }
  /* What made a town what it is, oldest first: {key, t: tick, art, head, text, go, w: how much it mattered}. Most of it stands in the chronicle; groups, wars and countries keep their own dates. */
  function historyOf(t) {
    const S = G.S, out = [], first = t === K.towns()[0], says = e => K.mentions(e.text, t.name), push = (key, tick, art, head, text, w, go) => out.push({ key, t: tick, art, head, text, w, go });
    const start = S.log.find(e => (first ? e.kind === 'start' : e.kind === 'town' && says(e) && Math.abs(e.t - t.founded) < 3)), home = town(t.from), by = (t.founders || []).map(nameOf).filter(Boolean);
    push('born', first ? 0 : t.founded, G.icon(K.TOWN()), first ? 'Where it all began' : 'The first night here', (start ? start.text : by.length ? G.list(by) + ' came here and stayed.' : '') + (t.left ? ' They had left ' + inText(home ? home.name : 'their old town') + ' because of ' + inText(t.left.name) + '.' : home ? ' They came from ' + inText(home.name) + '.' : ''), 100);
    let laws = 0;
    S.log.forEach(e => {
      const id = e.kind + K.keyOfEntry(e);
      if (e.kind === 'rule' && e.big && says(e)) { const r = ruleIn(e.text); push(id, e.t, r ? ruleArt(r.kind) : /pebble|election|elected/.test(e.text) ? ruleArt('votes') : G.icon('ui_people'), r ? G.RULE[r.kind].name : /pebble|election|elected/.test(e.text) ? 'An election' : 'Who decides', r ? r.text : e.text, r ? 90 : 34, () => openTown(t.id, 'today')); }
      else if (e.kind === 'law' && e.big && says(e)) {
        const yes = /It is a law in [^:]+ now: (.+?)\.?$/.exec(e.text) || /in one evening: (.+?)\.?$/.exec(e.text), no = !yes && /not a law in [^:]+ anymore: (.+?)\.?$/.exec(e.text), what = yes || no || /: ([^:]+?)\.?$/.exec(e.text);
        if (what) push(id, e.t, G.icon('ui_scroll'), no ? 'One law less' : laws++ ? 'A new law' : 'The first law', stop(G.cap(what[1])), no ? 22 : laws === 1 ? 62 : 38, () => openTown(t.id, 'laws'));
      } else if (e.kind === 'lost' && says(e)) push(id, e.t, e.what && G.item(e.what) ? K.ghostArt(e.what, 0) : G.icon('ui_question'), 'Something was forgotten', e.text, 48, e.what ? () => K.openItem(e.what) : null);
      else if (e.kind === 'town' && says(e) && /It is a (town|city)\b/.test(e.text)) { const city = /It is a city\b/.test(e.text); push(id, e.t, townArt(t), city ? 'A city' : 'A town', e.text, city ? 83 : 65); }
      else if (e.kind === 'era' && says(e)) { const a = e.text.split(' has reached ')[0]; push(id, e.t, e.what && G.item(e.what) ? G.icon(e.what) : G.icon('ui_star'), a.length < 40 ? a : 'A new age', e.text, 44, () => openTown(t.id, 'things')); }
      else if (e.kind === 'peace' && e.big && says(e) && /decides for itself/.test(e.text)) push(id, e.t, G.icon('ui_peace'), 'On their own again', e.text, 84);
    });
    all('sides').filter(s => s.town === t.id).forEach(s => push('side' + s.id, s.born, emblemArt(s), G.cap(s.name), s.founderName + ' said it out loud: ' + quoted(stop(endOf(s).text)), 56, () => openSide(s.id)));
    K.towns().filter(o => o.from === t.id).forEach(o => push('town' + o.id, o.founded, townArt(o), 'Some of them left', o.left ? 'Because of ' + inText(o.left.name) + ', and for good. They built ' + inText(o.name) + '.' : 'They founded ' + inText(o.name) + '.', o.left ? 82 : 46, () => openTown(o.id)));
    (S.wars || []).filter(w => w.a === t.id || w.b === t.id).forEach(w => { const o = town(w.a === t.id ? w.b : w.a), dead = Object.keys(w.lost || {}).reduce((n, k) => n + w.lost[k], 0); push('war' + w.id, w.since, G.icon('ui_war'), G.cap(w.name), 'Against ' + inText(o ? o.name : 'a town that is gone') + '. ' + (w.won ? (w.won === t.id ? 'They won it.' : 'They lost it.') : 'It ended with a handshake.') + (dead ? ' It cost ' + (dead === 1 ? 'one life.' : count(dead) + ' lives.') : ''), 86, () => openTown(t.id, 'others')); });
    const tie = G.warOf && ask(() => G.warOf(t)); if (tie && tie.war) push('war' + tie.war.id, tie.war.since, G.icon('ui_war'), G.cap(tie.war.name), 'Against ' + inText(town(tie.a === t.id ? tie.b : tie.a).name) + '. It is not over.', 96, () => openTown(t.id, 'others'));
    if (t.under && town(t.under.to)) push('under', t.under.since, townArt(town(t.under.to)), 'Under ' + inText(town(t.under.to).name), G.cap(inText(town(t.under.to).name)) + ' decides for them since then.', 92, () => openTown(t.under.to));
    all('realms').filter(r => townsOf(r).indexOf(t) >= 0 || (r.was || []).indexOf(t.id) >= 0).forEach(r => push('realm' + r.id, r.since, realmFlag(r), G.cap(r.name), over(r) ? (r.seat === t.id ? 'It was decided here' : 'They belonged to it') + ', until it fell apart in year ' + G.date(r.ended).year + '.' : r.seat === t.id ? 'It is decided here.' : r.towns.indexOf(t.id) < 0 ? 'They belonged to it once.' : 'They belong to it.', 88, () => openRealm(r.id)));
    all('blocs').filter(b => townsOf(b).indexOf(t) >= 0).forEach(b => push('bloc' + b.id, b.since, blocArt(), G.cap(b.name), 'With ' + G.list(townsOf(b).filter(o => o !== t).map(o => inText(o.name))) + (over(b) ? ', until year ' + G.date(b.ended).year + '.' : '.'), 60, () => openBloc(b.id)));
    if (S.league && S.league.towns.indexOf(t.id) >= 0) push('league', S.league.since, G.icon('ui_scroll'), G.cap(S.league.name), 'What concerns all of them, all of them decide.', 66);
    all('idols').filter(i => i.home === t.id).forEach(i => push('idol' + i.id, i.made, idolArt(i), G.cap(i.name), (i.byName ? i.byName + ' made it.' : '') + (i.state === 'taken' ? ' It is somewhere else now.' : ''), 52, () => openIdol(i.id)));
    all('feudsOver').concat(all('feuds')).filter(f => f.town === t.id && f.state === 'arms').forEach(f => push('feud' + f.id, f.since, signOf('ui_fist', 'ui_war'), feudName(f), G.cap(party(f.a, t).name) + ' against ' + party(f.b, t).name + ', in their own streets.', 78, () => openFeud(f.id)));
    return out.sort((a, b) => a.t - b.t || b.w - a.w);
  }

  /* ================================================================ the card of a group */

  function openSide(id) {
    const s = one('sides', id); if (!s) return;
    const v = { id: 'side:' + id, name: s.name, title: cardTitle(G.cap(s.name)) }, end = endOf(s), other = (G.IDEALS[s.key] || [])[s.dir > 0 ? 1 : 0] || { word: '', text: '' }, have = el('p', 'have'), quote = el('div', 'thought');
    const score = el('div', 'score', el('i', 'won'), el('i', 'lost')), luck = el('p'), where = el('div', 'by-town'), foes = el('ul', 'folk-rows'), against = part('Who sees it the other way', el('p', 'dim', 'They say: ' + quoted(stop(other.text))), foes), gotBox = el('ul', 'got'), got = part('Laws that exist because of them', gotBox), tale = taleList('What is told about them', ['side', 'feud'], s.name);
    const st = stage([pic(emblemArt(s), 6, 'thing'), stamp(['Begun ' + when(s.born), 'by ' + s.founderName], 2)]); st.style.setProperty('--ribbon', color(inks(s)[1])); mark(st, 'ribboned', true);
    v.node = scroller('card side-card', st, v.title, have, quote, part('What they stand for', el('p', 'big-word', end.word), el('p', '', stop(end.text))), part('Won and lost', score, luck), where, against, got, tale.node);
    let said = '';
    v.tell = every(1200, () => {
      const n = membersOf(s).length, ts = K.towns().map(t => ({ t, folk: membersOf(s, t) })).filter(q => q.folk.length).sort((a, b) => b.folk.length - a.folk.length), top = ts[0] && headOf(s, ts[0].t);
      put(have, over(s) || !n ? 'Nobody belongs to it anymore' + (over(s) ? '. It ended in year ' + G.date(s.ended).year + '.' : '.') : plural(n, 'person belongs', 'people belong') + ' to it' + (ts.length > 1 ? ', in ' + count(ts.length) + ' towns.' : ts.length ? ', all of them in ' + inText(ts[0].t.name) + '.' : '.'));
      show(quote, !!top); if (top && said !== top.id && G.sideSays) { said = top.id; swap(quote, face(top, 2), el('p', 'bubble', ask(() => G.sideSays(s, top), quoted(end.text)))); }
      const sum = s.won + s.lost; score.firstChild.style.width = (sum ? s.won / sum * 100 : 0) + '%'; score.lastChild.style.width = (sum ? s.lost / sum * 100 : 0) + '%';
      put(luck, !sum ? 'They have not asked for anything yet.' : !s.won ? 'They have never got their way so far, and were told no ' + times(s.lost) + '.' : !s.lost ? 'They got their way ' + times(s.won) + ', and nobody has told them no so far.' : 'They got their way ' + times(s.won) + ', and were told no ' + times(s.lost) + '.'); show(score, sum > 0);
      keep(where, ts, q => q.t.id, q => { const c = crowd(8), w = el('p'), want = el('p', 'want'), art = pic(townArt(q.t), 1), num = el('span', 'dim count'), n1 = el('section', 'part', button('person town-key', () => openTown(q.t.id, 'groups'), art, el('b', 'name', q.t.name), num), w, want, c.node); Object.assign(n1, { _c: c, _w: w, _q: want, _n: num, _a: art }); return n1; },
        (n1, q) => { const h = headOf(s, q.t), w = wantText(s, q.t), all2 = grown(q.t).length; paint(n1._a, townArt(q.t), UI.flagOf(q.t) ? 1 : 2); put(n1._n, people(q.folk.length)); put(n1._w, (h ? h.name + ' speaks for them here.' : '') + (q.folk.length > all2 / 2 ? ' That is more than half the town.' : '')); show(n1._w, !!h || q.folk.length > all2 / 2); put(n1._q, w); show(n1._q, !!w); n1._c.tell(h ? [h].concat(q.folk.filter(p => p !== h)) : q.folk); });
      const f = all('sides').filter(o => !over(o) && o.key === s.key && o.dir !== s.dir).map(o => ({ key: 'side' + o.id, art: emblemArt(o), name: G.cap(o.name), side: people(membersOf(o).length), lines: [], go: () => openSide(o.id) }));
      const q = all('feuds').concat(all('feudsOver')).filter(o => [o.a, o.b].some(x => x.k === 'side' && x.id === s.id)).map(feudRow);
      rows(foes, f.concat(q)); show(against, f.length + q.length > 0);
      const laws = []; K.towns().forEach(t => t.rule && t.rule.laws.forEach(l => { if (l.side === s.id) laws.push({ t, l }); })); show(got, laws.length > 0);
      keep(gotBox, laws, o => o.t.id + ':' + o.l.id, o => el('li', '', button('entry', () => openTown(o.t.id, 'laws'), el('span', 'words', el('b', 'name', G.lawOf(o.l).name), el('span', 'dim', G.cap(inText(o.t.name)) + ', year ' + G.date(o.l.tick).year)))));
      tale.tell();
    });
    K.openCard(v);
  }

  /* ================================================================ the card of a quarrel */

  function aboutText(f) {
    const n = f.n || {};
    if (/^vein/.test(f.about)) return 'It is about the ' + (n.x || 'stone') + ' here: who it belongs to, and who may dig for it.';
    return f.about === 'faith' ? 'It is about what they believe. Each of them has looked up at the same sky.' : f.about === 'blood' ? (n.x && n.y ? n.x + ' was hurt, and ' + n.y + ' had done it. Since then two families walk around each other.' : 'It is about something one family did to another, and nobody has forgotten it.')
      : f.about === 'rule' ? 'It is about ' + (n.h ? n.h + ', and about ' : '') + 'who should decide. Some have had enough of it, and some stand behind it.' : f.about === 'idol' ? (n.i ? G.cap(n.i) + ' was pushed over' : 'Something that is dear to one side was pushed over') + ', and each side knows exactly why. They know different things.'
        : 'It is about ' + (n.z || 'how people should live') + ', and neither of them is simply wrong.';
  }
  function endText(f, t) {
    const by = nameOf(f.by), w = f.won ? party(f[f.won], t).name : '', l = f.lost && f.lost.name ? f.lost.name : f.won ? party(f[f.won === 'a' ? 'b' : 'a'], t).name : '';
    return { talked: (by || 'Somebody both of them trust') + ' went back and forth between them until it was over.', tired: 'They grew tired of it in the same week.', silent: G.cap(l) + ' lost, and has stopped saying it out loud.', left: G.cap(l) + ' lost, and some of them have left for good.', power: G.cap(w) + ' won, and decided things from then on.',
      war: 'Something worse came from outside, and they forgot that they were enemies.', gone: 'There was nobody left who wanted to go on with it.', stays: 'Nothing changed. ' + G.cap(w) + ' won.' }[f.how] || '';
  }
  function openFeud(id) {
    const f = one('feuds', id) || one('feudsOver', id); if (!f) return;
    const t = town(f.town), a = party(f.a, t), b = party(f.b, t), v = { id: 'feud:' + id, name: f.name && !/^the quarrel between /i.test(f.name) ? f.name : 'the quarrel', title: cardTitle(feudName(f)) };
    const state = el('p', 'doing'), ended = el('p'), between = el('p', 'dim'), heat = moodBar(), hot = part('How angry they are', heat.node), sides = el('div', 'two-sides'), fightsBox = el('ul', 'laws'), fights = part('Blow by blow', fightsBox), tale = taleList('What is told about it', ['feud', 'grudge', 'rule'], [f.a.name, f.b.name], f), look = button('key', () => K.lookAt(frayIn(t)), icon('ui_war', 1), 'Go to the fight');
    v.node = scroller('card feud-card', stage([el('div', 'versus', fitted(a.big || a.art, 96, 96, 5), pic(signOf('ui_fist', 'ui_war'), 3), fitted(b.big || b.art, 96, 96, 5)), stamp([when(f.since), t ? 'in ' + inText(t.name) : ''].filter(Boolean), 2)]), v.title, state, ended, look,
      part('What it is about', el('p', '', aboutText(f))), hot, sides, between, fights, tale.node, t ? button('quiet-key', () => openTown(t.id, 'groups'), pic(townArt(t), 1), 'More about ' + inText(t.name)) : null);
    v.tell = every(1000, () => {
      const q = one('feuds', id) || one('feudsOver', id) || f, end = endedAt(q), done = end !== undefined || !one('feuds', id);
      put(state, done ? 'It is over' + (end !== undefined ? ', since year ' + G.date(end).year : '') + '.' : stop(STATE[q.state] || '')); const how = done ? endText(q, t) : ''; put(ended, how); show(ended, !!how); show(hot, !done); heat.set(q.heat, step(HEAT, q.heat), q.heat > 65 ? 'low' : q.heat > 40 ? 'mid' : 'good'); show(look, !done && !!t && !!frayIn(t));
      const A = party(q.a, t).folk, B = party(q.b, t).folk, both = done ? [] : A.filter(p => B.indexOf(p) >= 0); show(between, both.length > 0); put(between, both.length === 1 ? both[0].name + ' belongs to both, and stays out of it.' : G.list(both.slice(0, 4).map(p => p.name)) + (both.length > 4 ? ' and others' : '') + ' belong to both, and stay out of it.');
      keep(sides, [['a', q.a], ['b', q.b]], o => o[0], o => { const p = party(o[1], t), c = crowd(6), num = el('span', 'dim count'), n = el('section', 'part', p.go ? button('person town-key', p.go, fitted(p.art, 40, 40, 2), el('b', 'name', G.cap(p.name)), num) : el('div', 'person', fitted(p.art, 40, 40, 2), el('b', 'name', G.cap(p.name)), num), p.says ? el('p', 'dim', quoted(p.says)) : null, c.node); n._c = c; n._n = num; return n; },
        (n, o) => { const l = done ? [] : (o[0] === 'a' ? A : B).filter(p => both.indexOf(p) < 0); put(n._n, l.length ? people(l.length) : ''); show(n._c.node, l.length > 0); n._c.tell(l); });
      const l = (q.fights || []).slice().reverse(); show(fights, l.length > 0);
      keep(fightsBox, l, o => o.tick, o => el('li', '', el('b', 'name', o.won ? G.cap(party(o.won === 'a' ? q.a : q.b, t).name) + ' had the better of it' : 'Nobody won'), el('span', '', (o.hurt ? G.cap(count(o.hurt)) + (o.hurt === 1 ? ' was hurt' : ' were hurt') : 'Nobody was hurt') + (o.dead ? ', and ' + (o.dead === 1 ? 'one did not get up again.' : count(o.dead) + ' did not get up again.') : '.')), el('span', 'when', when(o.tick))));
      tale.tell();
    });
    K.openCard(v);
  }

  /* ================================================================ the card of an idol */

  const STUFF = { log: 'wood', stick: 'sticks', clay: 'clay', bone: 'bone', stone: 'stone', bronze: 'bronze', gold: 'white stone and a little gold' };
  const SIZE = ['small enough to be carried under one arm', 'taller than whoever made it', 'so tall that it looks over the roof of the stores', 'taller than anything else anybody has put up here'];
  function madeOf(i) { const m = STUFF[i.mat], s = SIZE[i.stage]; return m && s ? 'It is made of ' + m + ', and ' + s + '.' : m ? 'It is made of ' + m + '.' : s ? 'It is ' + s + '.' : ''; }
  const THEME = { tree: 'It is made in the shape of the old tree.', star: 'It holds up a star.', moon: 'It has the face of the moon.', sun: 'It has the face of the sun.', river: 'It has something of water about it, although it is dry.', flame: 'It is made around a flame.', hand: 'It is an open hand.', dream: 'Its eyes are closed. It is dreaming, or listening.', grain: 'It carries a sheaf of grain.', bird: 'It has wings.' };
  function idolArt(i) {
    const own = G._.idolPic && i.look ? cached('idolpic:' + JSON.stringify(i.look), () => { const p = ask(() => G._.idolPic(i.look)); return p && p.canvas ? p.canvas() : p; }) : null, f = one('faiths', i.faith);
    return own || G.icon(G.art.icons.ui_idol ? 'ui_idol' : f ? f.symbol : 'ui_star');
  }
  function idolTile(i) { return button('tile', () => openIdol(i.id), el('span', 'plinth', fitted(idolArt(i), 40, 40, 2)), el('span', 'name', G.cap(i.name))); }
  function openIdol(id) {
    const i = one('idols', id); if (!i) return;
    const v = { id: 'idol:' + id, name: i.name, title: cardTitle(G.cap(i.name)) }, state = el('p', 'have'), shows = el('p'), size = el('p', 'dim'), gifts = el('p', 'dim'), of1 = el('ul', 'folk-rows'), wasBox = el('ul', 'past plain-past'), was = part('What stood there before it', wasBox), taleBox = el('ul', 'past plain-past'), tale = part('Its story', taleBox), tale2 = taleList('What is told about it', ['idol'], i.name);
    const b = () => one('builds', i.build), src = () => { const q = b(); return trimmed(q && G.art.builds.idol ? K.buildPicture(q) : idolArt(one('idols', id) || i)); }, first = src(), art = fitted(first, 220, 150, 7, 'thing'), look = button('key', () => { const t = town(i.town), q = b(); if (!q || !t) return; if (G.focusTown) G.focusTown(t.id); if (G.view && G.view.goTo) G.view.goTo(q.x + q.w / 2, q.y + q.h / 2, { ms: 500 }); if (G.view && G.view.select) G.view.select({ type: 'build', id: q.id }); }, icon('ui_center', 1), 'Go there');
    v.mark = has(i.build) ? { type: 'build', id: i.build } : null;
    v.node = scroller('card idol-card', stage([art, stamp(['Made ' + when(i.made), 'by ' + (i.byName || 'somebody')], 2)], 'night'), v.title, state, look, part('What it shows', shows, size, gifts), part('Whose it is', of1), was, tale, tale2.node);
    v.tell = every(1000, () => {
      const q = one('idols', id) || i, t = town(q.town), home = town(q.home), f = one('faiths', q.faith), by = G.person(q.by), at = t ? inText(t.name) : 'a place nobody remembers', gone = q.state === 'taken' && home && home !== t, s2 = src();
      paint(art, s2, K.fit(s2, 220, 150, 7)); show(look, !!b());
      put(state, q.state === 'toppled' ? 'It lies in the grass in ' + at + '. ' + (has(q.pushed) && nameOf(q.pushed) ? nameOf(q.pushed) + ' pushed it over.' : 'It fell over.') + (q.up && q.up.done ? ' They are getting it back on its feet.' : '') : has(q.trip) ? 'It is on the road to ' + at + ', on somebody\u2019s shoulders.' : gone ? 'It belongs to ' + inText(home.name) + ', and stands in ' + at + ' now.' : 'It stands in ' + at + '.' + (q.forgot ? ' Nobody knows anymore whom it was for.' : ''));
      const theme = (q.look || {}).theme, who = has(q.who) ? q.who : (q.look || {}).who; put(shows, q.words || [THEME[theme] || '', who === 'f' ? 'Whoever looks closely sees a woman.' : who === 'm' ? 'Whoever looks closely sees a man.' : ''].filter(Boolean).join(' ')); show(shows, !!shows._text); put(size, madeOf(q)); show(size, !!size._text);
      const w = (q.was || []).slice().reverse(); show(was, w.length > 0); keep(wasBox, w, o => o.t, o => el('li', '', el('span', 'when', 'Year ' + G.date(Math.max(0, o.t)).year), el('span', 'text', G.cap(o.name) + ', by ' + (o.byName || 'somebody') + (STUFF[o.mat] ? ', made of ' + STUFF[o.mat] : '') + '.')));
      const n = q.gifts || (q.look || {}).gifts || 0; put(gifts, n > 4 ? 'It hardly has room for all the things people bring.' : n > 1 ? 'People leave things in front of it: a flower, some bread, a stone they liked.' : n ? 'Somebody has left something in front of it.' : 'Nobody has left anything in front of it lately.');
      rows(of1, [f && !q.forgot && { key: 'f', art: G.icon(f.symbol), name: G.cap(f.name), lines: [['The faith it was made for', 'dim']], go: () => K.openFaith(f.id) }, home && { key: 'h', art: townArt(home), scale: UI.flagOf(home) ? 1 : 2, name: home.name, lines: [[gone ? 'Made here, and missed here' : 'Made here', 'dim']], go: () => openTown(home.id, 'groups') }, gone && t && { key: 't', art: townArt(t), scale: UI.flagOf(t) ? 1 : 2, name: t.name, lines: [['Carried it off', 'doing']], go: () => openTown(t.id, 'groups') }, by && { key: 'b', art: K.faceArt(by), name: by.name, lines: [['Made it with ' + she(by).her + ' own hands', 'dim']], go: () => K.openPerson(by.id) }].filter(Boolean));
      const l = (q.story || []).slice().reverse(); show(tale, l.length > 0); keep(taleBox, l, o => o.t + ':' + o.text, o => el('li', '', el('span', 'when', 'Year ' + G.date(Math.max(0, o.t)).year), el('span', 'text', o.text)));
      if (l.length) show(tale2.node, false); else tale2.tell();
    });
    K.openCard(v);
  }

  /* ================================================================ the card of a country */

  const HOW = { grown: 'It grew. These towns come from one another, and one day somebody drew a line around all of them.', treaty: 'They sat down at one table, and signed one sheet of paper.', won: 'It was won in a war. Not every town in it was asked.' };
  UI.townLine = t => townRow(t); UI.rowsOf = (box, list) => rows(box, list);
  function townRow(t, more) { const r = t.rule, n = K.folkOf(t).length, rank = rankOf(t); return Object.assign({ key: 't' + t.id, art: townArt(t), scale: UI.flagOf(t) ? 1 : 2, name: t.name, side: people(n), lines: [[(rank ? 'A ' + rank + '. ' : '') + (r ? G.RULE[r.kind].name + '. ' + step(CONTENT, has(r.trust) ? r.trust : 55) : 'Nobody has to decide anything there.'), 'dim']], bar: r ? { v: (has(r.trust) ? r.trust : 55) / 100, level: r.trust < 43 ? 'low' : r.trust < 58 ? 'mid' : 'good' } : null, go: () => openTown(t.id) }, more || {}); }
  function spiritOf(ts) { const v = {}; let n = 0; ts.forEach(t => { const s = ask(() => G.spirit(t)), m = grown(t).length; if (!s || !m) return; n += m; for (const k in s) v[k] = (v[k] || 0) + s[k] * m; }); return !n ? [] : Object.keys(v).map(k => ({ k, dir: v[k] >= 0 ? 1 : -1, n: Math.abs(v[k] / n) })).filter(q => q.n >= 4).sort((a, b) => b.n - a.n).slice(0, 3); }
  /* How a town feels about the country it belongs to. */
  function moodWord(m) { return m > 74 ? 'Proud to belong to it.' : m > 57 ? 'Glad to belong to it.' : m > 43 ? 'They do not think about it much.' : m > 30 ? 'They belong to it, with a sigh.' : 'They would rather decide for themselves.'; }
  function moodLevel(m) { return m < 38 ? 'low' : m < 54 ? 'mid' : 'good'; }
  /* The story a country or a coalition keeps of itself, newest first, without how it began. */
  function ownTale(title, x) {
    const box = el('ul', 'past plain-past'), n = part(title, box);
    return { node: n, tell() { const l = (x.story || []).filter(s => s.t > x.since + 5).reverse(); show(n, l.length > 0); keep(box, l, s => s.t + ':' + s.text, s => el('li', '', el('span', 'when', 'Year ' + G.date(Math.max(0, s.t)).year), el('span', 'text', s.text))); } };
  }
  function began(x) { const s = (x.story || [])[0]; return s && s.t <= x.since + 5 ? s.text : ''; }
  function openRealm(id) {
    const r = one('realms', id); if (!r) return;
    if (G.sound && G.sound.tell) G.sound.tell(over(r) ? 'anthem_end' : 'anthem', { how: { seed: id }, g: 0.6 });          // its own eight notes: js/76-life-sounds.js
    const v = { id: 'realm:' + id, name: r.name, title: cardTitle(G.cap(r.name)) }, flag = waving(realmFlag(r)), art = fitted(flag, 200, 130, 6, 'thing'), have = el('p', 'have'), seat = el('div'), ts = el('ul', 'folk-rows'), lawsBox = el('ul', 'got'), laws = part('Laws for all of them', lawsBox), what = el('div', 'scales'), matters = part('What matters to people there', what), blocs = el('ul', 'folk-rows'), friends = part('Who stands with them', blocs), tale = r.story ? ownTale('How it went', r) : taleList('How it went', ['realm', 'bloc'], r.name);
    v.node = scroller('card realm-card', stage([art, stamp(['Since ' + when(r.since)], 2)], 'night'), v.title, have, part('How it came about', el('p', '', began(r) || HOW[r.how] || 'Nobody can say exactly when it began. One day it was there.')), seat, part('Its towns', ts), laws, matters, friends, tale.node);
    if (G.lands && G.lands.card && !over(r)) have.after(G.lands.card(r.id));                  // a small map of it: js/77-lands-view.js
    let sat = '';
    v.tell = every(1200, () => {
      const q = one('realms', id) || r, l = townsOf(q), s = town(q.seat), n = l.reduce((m, t) => m + K.folkOf(t).length, 0), head = s && s.rule && G.byId(G.S.people, s.rule.head);
      paint(art, waving(realmFlag(q)), art._scale); put(have, over(q) ? 'It does not exist anymore. It fell apart in year ' + G.date(q.ended).year + '.' : G.cap(count(l.length)) + (l.length === 1 ? ' town' : ' towns') + ' and ' + people(n) + '.');
      const key = [q.seat, s && s.rule && s.rule.kind, head && head.id].join(); show(seat, !!s && !over(q));
      if (s && key !== sat) { sat = key; swap(seat, part('Where it is decided', el('ul', 'folk-rows', el('li', '', button('person rich', () => openTown(s.id), el('span', 'badge', pic(s.rule ? ruleArt(s.rule.kind) : townArt(s), 2)), el('span', 'words', el('b', 'name', s.name), el('span', 'dim', s.rule ? G.RULE[s.rule.kind].name + (head ? ': ' + head.name : '') : 'Everybody asks everybody.')))), head ? el('li', '', button('person rich', () => K.openPerson(head.id), face(head, 2), el('span', 'words', el('b', 'name', head.name), el('span', 'dim', G.ruleTitle ? G.cap(G.ruleTitle(s)) : '')))) : null))); }
      rows(ts, l.slice().sort((a, b) => (b === s) - (a === s) || K.folkOf(b).length - K.folkOf(a).length).map(t => {
        const m = !over(q) && t !== s && G.belongs ? ask(() => G.belongs(t)) : null; if (over(q) || !t.rule) return townRow(t);
        return townRow(t, m ? { art: ruleArt(t.rule.kind), scale: 2, bar: { v: m.mood / 100, level: moodLevel(m.mood) }, lines: [[moodWord(m.mood), ''], (m.why || []).length && [(m.why || []).slice(0, 2).map(stop).join(' '), 'dim']] } : { art: ruleArt(t.rule.kind), scale: 2 });
      }));
      /* What the seat has made a law everywhere, and what all of them have come to on their own. And who would have liked to be asked. */
      const with1 = l.filter(t => t.rule), same = {}; if (with1.length > 1) with1.forEach(t => t.rule.laws.forEach(o => { if (o.realm === q.id || with1.every(x => x.rule.laws.some(m => m.id === o.id))) same[o.id] = same[o.id] || o; }));
      const list = Object.keys(same).map(k => same[k]), cross = o => l.filter(t => ((t.belong || {}).forced || []).some(x => x.id === o.id)).map(t => inText(t.name)); show(laws, list.length > 0 && !over(q));
      keep(lawsBox, list, o => o.id, o => { const w = el('span', 'doing'), li = el('li', '', button('entry', () => openTown((s || l[0]).id, 'laws'), el('span', 'words', el('b', 'name', G.lawOf(o).name), el('span', 'dim', G.lawOf(o).text), w))); li._w = w; return li; }, (li, o) => { const c = cross(o); show(li._w, c.length > 0); put(li._w, 'They would have liked to be asked in ' + G.list(c) + '.'); });
      const sp = G.spirit ? spiritOf(l) : []; show(matters, sp.length > 0 && !over(q)); scales(what, sp, TOGETHER);
      const bl = all('blocs').filter(b => !over(b) && l.some(t => b.towns.indexOf(t.id) >= 0)); show(friends, bl.length > 0); rows(blocs, bl.map(blocRow)); tale.tell();
    });
    K.openCard(v);
  }

  /* ================================================================ the card of a coalition */

  function blocRow(b) { const foe = has(b.against) && town(b.against); return { key: 'bloc' + b.id, art: blocArt(), name: G.cap(b.name), lines: [[G.cap(G.list(townsOf(b).map(t => inText(t.name)))) + '.', 'dim'], [over(b) ? 'Until year ' + G.date(b.ended).year : foe ? 'Against ' + inText(foe.name) : 'Since year ' + G.date(b.since).year, 'when']], go: () => openBloc(b.id) }; }
  function openBloc(id) {
    const b = one('blocs', id); if (!b) return;
    const v = { id: 'bloc:' + id, name: b.name, title: cardTitle(G.cap(b.name)) }, flags = el('div', 'flags'), have = el('p', 'have'), foeBox = el('ul', 'folk-rows'), foePart = part('Against whom', foeBox), ts = el('ul', 'folk-rows'), warm = el('p', 'dim'), tale = b.story ? ownTale('How it went', b) : taleList('How it went', ['bloc'], b.name), why = b.why && b.why.words ? (over(b) ? 'They stood together ' : 'They stand together ') + stop(b.why.words) : '';
    v.node = scroller('card bloc-card', stage([flags, stamp(['Since ' + when(b.since)], 2)], 'night'), v.title, have, part('What they promised', el('p', '', 'Whoever attacks one of them has to deal with all of them.'), why ? el('p', '', why) : null, warm), foePart, part('Who is in it', ts), tale.node);
    v.tell = every(1200, () => {
      const q = one('blocs', id) || b, l = townsOf(q), foe = has(q.against) && town(q.against), n = l.reduce((m, t) => m + K.folkOf(t).length, 0); let sum = 0, pairs = 0;
      keep(flags, l.slice(0, 5), t => t.id, t => { const src = townArt(t); return fitted(src, l.length > 3 ? 70 : 100, 70, 4); });
      put(have, over(q) ? 'It does not hold anymore. It ended in year ' + G.date(q.ended).year + '.' : G.cap(count(l.length)) + ' towns and ' + people(n) + '.');
      l.forEach((x, i) => l.slice(i + 1).forEach(y => { const tie = (G.S.ties || {})[Math.min(x.id, y.id) + '|' + Math.max(x.id, y.id)]; if (tie) { sum += tie.warmth; pairs++; } })); show(warm, pairs > 0 && !over(q));
      put(warm, sum / Math.max(1, pairs) > 62 ? 'They mean it. They like each other.' : sum / Math.max(1, pairs) > 45 ? 'They get along well enough for it.' : 'They do not even like each other much. They like somebody else less.');
      show(foePart, !!foe); if (foe) rows(foeBox, [townRow(foe, { bar: null })]);
      rows(ts, l.map(t => townRow(t))); tale.tell();
    });
    K.openCard(v);
  }

  /* ================================================================ what somebody holds to be right: for the card of a person */

  const WEIGHT = [[60, 'Something weighs on {her} conscience, day and night.'], [30, 'There is something {she} would rather not have done.'], [9, 'A small thing nags at {them} now and then.'], [0, 'Has a light conscience.']];
  UI.rightPart = function (p) {
    const w = she(p), fill = s => s.replace('{her}', w.her).replace('{she}', w.she).replace('{them}', w.them);
    const look = el('p', 'held'), second = el('p', 'dim'), light = el('p'), deeds = el('ul', 'deeds'), moral = part('Right and wrong', look, second, light, deeds);
    const line = el('div', 'scales'), group = el('ul', 'folk-rows'), mood = moodBar(G.icon('ui_people')), learned = el('p', 'learned'), right = part('What ' + p.name + ' thinks is right', line, group, mood.node, learned);
    const foes = el('ul', 'folk-rows'), cannot = part('Whom ' + w.she + ' cannot stand', foes), sore = cannot.firstChild, onlyBox = tiles([], 'small'), onlyText = el('p', 'dim'), only = part('What hardly anybody else can make', onlyBox, onlyText);
    const tell = every(1500, () => {
      const t = G.townOf ? G.townOf(p) : null, m = G.moralsOf ? ask(() => G.moralsOf(p)) : null, O = G.OUTLOOK || {};
      show(moral, !!m && !!(m.outlook || m.words || (m.deeds || []).length));
      if (!moral.hidden) {
        const o = O[m.outlook] || {}, o2 = m.second && (typeof m.second === 'object' ? m.second : O[m.second]), key = [m.outlook, m.text].join(), text = m.text || o.text || '';
        show(look, !!text); if (text && look._key !== key) { look._key = key; swap(look, pic(signOf(m.icon || o.icon, 'ui_heart'), 2), el('span', '', el('b', 'name', G.cap(m.word || o.word || '')), el('span', 'block', quoted(stop(text))))); }
        show(second, !!o2); if (o2) put(second, 'And a little ' + lower(o2.word) + ', too: ' + quoted(stop(o2.text)));
        const heavy = /^(Sleeps badly|Has something on)/.test(m.words || ''), twice = !m.words || (text && m.words.toLowerCase().indexOf(text.toLowerCase()) >= 0);                 // not the same thing twice
        put(light, (twice ? '' : stop(m.words) + ' ') + (heavy ? '' : fill(step(WEIGHT, m.guilt || 0)))); keep(deeds, (m.deeds || []).slice(0, 3).map((d, i) => ({ d: d.text || d, i })), q => q.d + q.i, q => el('li', '', stop(q.d))); show(deeds, (m.deeds || []).length > 0);
      }
      const q = G.politicsOf ? ask(() => G.politicsOf(p)) : null, s = q && q.side, l = (q && q.ideals) || [];
      show(right, !!q && (l.length > 0 || !!s || !!q.words));
      if (!right.hidden) {
        show(line, l.length > 0); scales(line, l, ALONE);
        rows(group, s ? [{ key: s.id, art: emblemArt(s), name: G.cap(s.name), lines: [[s.founder === p.id ? 'Began it, in year ' + G.date(s.born).year : t && (headOf(s, t) || {}).id === p.id ? 'Speaks for them' + (K.manyTowns() ? ' in ' + inText(t.name) : '') : 'Belongs to them', 'dim']], go: () => openSide(s.id) }] : []);
        show(mood.node, !!q.words); if (q.words) { mood.art(ruleArt(t && t.rule ? t.rule.kind : '')); mood.set(q.content, stop(q.words)); }
        const words = learnedText(p); show(learned, !!words); put(learned, words);
      }
      const g = (G.grudgesOf ? ask(() => G.grudgesOf(p), []) : []).map(o => ({ p: G.person(K.idOf(o.who)), heat: o.heat, words: o.words })).filter(o => o.p).sort((a, b) => b.heat - a.heat).slice(0, 4);
      show(cannot, g.length > 0); put(sore, g.length && g[0].heat < 55 ? 'Whom ' + w.she + ' is cross with' : 'Whom ' + w.she + ' cannot stand'); rows(foes, g.map(o => ({ key: o.p.id, art: K.faceArt(o.p), name: o.p.name, lines: [o.words && [stop(o.words), '']], bar: { v: o.heat / 100, level: 'low' }, go: () => K.openPerson(o.p.id) })));
      const k = (G.skillsOf ? ask(() => G.skillsOf(p), []) : []).filter(id => G.item(id)); show(only, k.length > 0); keep(onlyBox, k.slice(0, 8), id => id, id => tile(id, { scale: 2 }));
      put(onlyText, 'If ' + p.name + ' does not show anybody how, nobody' + (t ? ' in ' + inText(t.name) : '') + ' will know one day.' + (k.length > 8 ? ' There are ' + count(k.length - 8) + ' more.' : ''));
    });
    return { node: el('div', 'rights', moral, right, cannot, only), tell };
  };
  /* What living with laws has taught somebody, which is not always what they say out loud. */
  function learnedText(p) {
    const l = G.learnedOf ? ask(() => G.learnedOf(p)) : null, I = G.IDEALS; if (!l || !l.likes || !l.mistrusts) return '';
    const w = she(p), said = q => quoted(I[q.k][q.dir > 0 ? 0 : 1].text), mine = (ask(() => G.idealsOf(p)) || {})[l.likes.k] * l.likes.dir;
    return 'After living through ' + (l.judged === 1 ? 'one law' : count(l.judged) + ' laws') + ', ' + w.she + ' has come to trust whoever says ' + said(l.likes) + ' and to mistrust whoever says ' + said(l.mistrusts) + '.' + (mine < -20 ? ' That is not what ' + w.she + ' says out loud.' : mine > 40 ? ' It has only made ' + w.them + ' surer.' : '');
  }

  /* ================================================================ for the card of a faith: which way it leans, its idols, the towns that are one with it */

  const LEANS = {
    divine: 'It leans toward the divine: something good watches over them, and it is awake.', hidden: 'It leans toward the hidden: signs, omens, a knot in a string. They meet later at night than others, and do not tell everybody.',
    whole: 'It leans toward the whole: everything belongs together, and whoever pulls at one end moves the other.', care: 'It leans toward others: first look who needs something, and then look up.'
  };
  UI.faithPart = function (f) {
    const lean = el('p', 'held'), leanPart = part('Which way it leans', lean), idols = tiles([], 'small'), idolPart = part('What they made to look up to', idols), ones = el('ul', 'folk-rows'), onePart = part('Where faith and town are one', ones);
    return { node: el('div', 'rights', leanPart, idolPart, onePart), tell() {
      const o = (G.OUTLOOK || {})[f.leans]; show(leanPart, !!o && !!LEANS[f.leans]); if (o && !lean.firstChild) swap(lean, pic(signOf(o.icon, f.symbol), 2), el('span', '', LEANS[f.leans] || ''));
      const i = all('idols').filter(q => q.faith === f.id), t = K.towns().filter(q => q.rule && q.rule.kind === 'keepers' && q.rule.faith === f.id);
      show(idolPart, i.length > 0); keep(idols, i, q => q.id, idolTile); show(onePart, t.length > 0); rows(ones, t.map(q => townRow(q)));
    } };
  };

  /* ================================================================ for the card of an invention: who thought of it first, who knows it, where it was thought of again */

  UI.knowPart = function (id) {
    const list = el('ul', 'folk-rows'), none = el('p', 'dim'), node = part('Who knows how', list, none);
    return { node, tell: every(2000, () => {
      const ts = K.towns(), first = K.known(id), can = ts.filter(t => t.known && t.known[id]); show(node, ts.length > 1 && can.length > 0); if (node.hidden) return;
      const start = first && has(first.town) ? first.town : null, sorted = can.sort((a, b) => (b.id === start) - (a.id === start) || a.known[id].tick - b.known[id].tick);
      rows(list, sorted.map(t => {
        const k = t.known[id], src = town(k.from), y = 'year ' + G.date(Math.max(0, k.tick)).year, few = (k.who || []).map(q => G.byId(G.S.people, q)).filter(Boolean), by = k.byName || 'Somebody', where = src ? inText(src.name) : 'somewhere else', own = t.id === start;
        const how = own ? by + ' thought of it first, in ' + y + '.' : k.how === 'brought' ? 'Somebody brought one from ' + where + ' in ' + y + '.' : k.how === 'learned' ? 'Learned it from ' + where + ' in ' + y + '.' : k.how === 'taken' ? 'Took it from ' + where + ' in ' + y + '.' : k.how === 'made' && start !== null ? by + ' thought of it again in ' + y + '. Nobody here knew that it already existed.' : 'Known here since ' + y + '.';
        return { key: t.id, art: townArt(t), scale: UI.flagOf(t) ? 1 : 2, name: t.name, lines: [[how, own ? 'when' : k.how === 'made' && start !== null ? 'doing' : 'dim'], few.length && [G.list(few.slice(0, 4).map(p => p.name)) + (few.length === 1 ? ' is the only one here who can make ' : ' are the only ones here who can make ') + (/^an? /.test(K.an(id)) ? 'one.' : 'it.'), '']], go: () => openTown(t.id, 'things') };
      }));
      const not = ts.filter(t => t.known && !t.known[id]); show(none, not.length > 0); put(none, 'Nobody in ' + G.list(not.map(t => inText(t.name))) + ' has ever seen ' + (/^an? /.test(K.an(id)) ? 'one.' : 'it.'));
    }) };
  };

  /* ================================================================ the lists in the people tab */

  UI.lists = [
    () => {
      const now = el('ul', 'folk-rows'), quarrels = el('ul', 'folk-rows'), qPart = part('Quarrels', quarrels), gone = el('ul', 'folk-rows'), gPart = part('Groups that are no more', gone);
      return { id: 'groups', word: 'Groups', node: el('div', 'list', now, qPart, gPart), any: () => all('sides').length + all('feuds').length > 0, heading: () => 'Who stands together', tell: every(1500, () => {
        const seek = (UI.seek || '').toLowerCase(), l = all('sides').filter(s => !over(s) && (!seek || s.name.toLowerCase().includes(seek))).map(s => ({ s, n: membersOf(s).length })).sort((a, b) => b.n - a.n), sum = Math.max(1, G.S.people.filter(p => G.age(p) >= 16).length);
        rows(now, l.map(q => ({ key: q.s.id, art: emblemArt(q.s), name: G.cap(q.s.name), side: people(q.n), bar: { v: q.n / sum, ink: barInk(q.s) }, lines: [[quoted(endOf(q.s).text), ''], ['Begun by ' + q.s.founderName + ', year ' + G.date(q.s.born).year, 'when']], go: () => openSide(q.s.id) })));
        const f = all('feuds').filter(q => !seek || q.name.toLowerCase().includes(seek)).sort((a, b) => b.heat - a.heat); rows(quarrels, f.map(feudRow)); show(qPart, f.length > 0);
        const old = all('sides').filter(over); rows(gone, old.map(s => ({ key: s.id, art: emblemArt(s), name: G.cap(s.name), lines: [['Year ' + G.date(s.born).year + ' to ' + G.date(s.ended).year, 'when']], go: () => openSide(s.id) }))); show(gPart, old.length > 0);
      }) };
    },
    () => {
      const now = el('ul', 'folk-rows'), nPart = part('Countries', now), blocs = el('ul', 'folk-rows'), bPart = part('Coalitions', blocs), free = el('ul', 'folk-rows'), fPart = part('Towns on their own', free), gone = el('ul', 'folk-rows'), gPart = part('What fell apart', gone); let more1 = null;
      return { id: 'countries', word: 'Countries', node: el('div', 'list', nPart, bPart, fPart, gPart), any: () => all('realms').length + all('blocs').length > 0, heading: () => 'Countries and coalitions', tell: every(1500, () => {
        const r = all('realms').filter(q => !over(q)), b = all('blocs').filter(q => !over(q)), alone = (UI.bySize ? UI.bySize(K.towns()) : K.towns()).filter(t => !realmOf(t)), old = all('realms').filter(over).concat(all('blocs').filter(over));
        const n1 = UI.heads ? UI.heads() : {}, seek = (UI.seek || '').toLowerCase(), hit = q => !seek || q.name.toLowerCase().includes(seek) || (q.towns || []).some(id => { const t = town(id); return t && t.name.toLowerCase().includes(seek); }); [r, b, old].forEach(l => { for (let i = l.length - 1; i >= 0; i--) if (!hit(l[i])) l.splice(i, 1); }); r.sort((p, q) => townsOf(q).reduce((m, t) => m + (n1[t.id] || 0), 0) - townsOf(p).reduce((m, t) => m + (n1[t.id] || 0), 0));
        const lone = alone.filter(hit), few = seek || lone.length < 13 ? lone : lone.slice(0, 10); if (!more1) { more1 = button('quiet-key', () => UI.showTowns && UI.showTowns(), ''); free.after(more1); } show(more1, few.length < lone.length && !!UI.showTowns); put(more1, 'and ' + (lone.length - few.length) + ' more');
        rows(now, r.map(q => { const ts = townsOf(q); return { key: q.id, art: realmFlag(q), scale: 1, name: G.cap(q.name), side: people(ts.reduce((n, t) => n + K.folkOf(t).length, 0)), lines: [[G.cap(G.list(ts.map(t => inText(t.name)))) + '.', 'dim'], ['Since year ' + G.date(q.since).year, 'when']], go: () => openRealm(q.id) }; })); show(nPart, r.length > 0);
        rows(blocs, b.map(blocRow)); show(bPart, b.length > 0); rows(free, few.map(t => townRow(t))); show(fPart, few.length > 0 && (r.length > 0 || !!seek));
        rows(gone, old.map(q => ({ key: q.id, art: q.seat !== undefined ? realmFlag(q) : blocArt(), scale: q.seat !== undefined ? 1 : 2, name: G.cap(q.name), lines: [['Year ' + G.date(q.since).year + ' to ' + G.date(q.ended).year, 'when']], go: () => (q.seat !== undefined ? openRealm(q.id) : openBloc(q.id)) }))); show(gPart, old.length > 0);
      }) };
    }
  ];

  /* The tab: everything people belong to, the largest first: countries, coalitions, groups, faiths. js/90-ui.js */
  UI.factionTab = function () {
    const made = UI.lists.map(f => f()), lands = made.find(q => q.id === 'countries'), groups = made.find(q => q.id !== 'countries'), faiths = el('ul', 'folk-rows'), fPart = part('Faiths', faiths), find = named(el('input'), 'Look for a country, a group or a faith'), seekBox = el('div', 'search', find), none = el('p', 'dim', 'Nobody belongs to anything yet, except to each other. When there are more of them, they will begin to agree with some and not with others.');
    const v = { id: 'factions', name: 'factions', heading: 'What they belong to', node: scroller('factions', seekBox, none, lands && lands.node, groups && groups.node, fPart) };
    find.type = 'search'; find.id = 'find-faction'; find.placeholder = 'Search'; find.autocomplete = 'off'; find.maxLength = 40; find.addEventListener('input', () => { UI.seek = find.value.trim(); v.tell(true); }); seekBox.style.marginBottom = '8px'; UI.seek = '';
    v.tell = force => {
      const seek = (UI.seek || '').toLowerCase(); show(seekBox, !!seek || all('realms').length + all('sides').length + all('faiths').length > 9);
      const f = all('faiths').filter(q => !over(q) && (!seek || q.name.toLowerCase().includes(seek))).map(q => ({ q, n: K.followers(q).length })).filter(x => x.n > 0).sort((a, b) => b.n - a.n), a = !!(lands && lands.any()), b = !!(groups && groups.any());
      if (lands) { show(lands.node, a); if (a) lands.tell(force); } if (groups) { show(groups.node, b); if (b) groups.tell(force); }
      rows(faiths, f.map(x => ({ key: x.q.id, art: G.icon(x.q.symbol), name: G.cap(x.q.name), side: people(x.n), lines: [[(x.q.founderName ? 'Begun by ' + x.q.founderName : 'Begun') + (x.q.born !== undefined ? ', year ' + G.date(x.q.born).year : ''), 'when']], go: () => K.openFaith(x.q.id) }))); show(fPart, f.length > 0); show(none, !a && !b && !f.length);
      const n = (a ? all('realms').filter(q => !over(q)).length + all('blocs').filter(q => !over(q)).length : 0) + (b ? all('sides').filter(q => !over(q)).length : 0) + f.length; v.heading = n ? plural(n, 'faction', 'factions') : 'What they belong to';
    };
    return v;
  };

  /* ================================================================ the chronicle: pictures for the newer kinds of entries, and where a click leads */

  function named1(kinds, text) { return kinds.reduce((r, k) => r || all(k).find(q => q.name && K.mentions(text, q.name)) || null, null); }
  function townIn(e) { return K.towns().find(t => K.mentions(e.text, t.name)) || (e.who && e.who.length ? town((G.person(e.who[0]) || {}).town) : null); }
  UI.entryArt = function (e) {
    const k = e.kind; let x;
    if (k === 'side') return pic((x = named1(['sides'], e.text)) ? emblemArt(x) : signOf('ui_speech', 'ui_people'), 2);
    if (k === 'rule') return (x = ruleIn(e.text)) ? pic(ruleArt(x.kind), 2) : /pebble|election|elected/.test(e.text) ? pic(ruleArt('votes'), 2) : null;
    if (k === 'grudge') return pic(signOf('ui_grudge', 'ui_question'), 2);
    if (k === 'feud') return pic(signOf('ui_fist', 'ui_question'), 2);
    if (k === 'short') return pic(signOf('ui_short', 'ui_box'), 2);
    if (k === 'idol') return pic((x = named1(['idols'], e.text)) ? idolArt(x) : signOf('ui_idol', 'ui_star'), 2);
    if (k === 'realm') return (x = named1(['realms'], e.text)) ? fitted(inBadge(realmFlag(x))[0], 40, 36, 2) : pic(signOf('ui_realm', 'ui_globe'), 2);
    if (k === 'bloc') return pic(blocArt(), 2);
    if (k === 'moral') { x = e.who && e.who.length ? G.person(e.who[0]) : null; return pic(signOf(x && x.outlook ? 'mo_' + x.outlook : 'ui_ideal', 'ui_heart'), 2); }
    if (k === 'lost') return e.what && G.item(e.what) ? pic(K.ghostArt(e.what, 0), 2) : icon('ui_question', 2);
    if (k === 'learn') return icon(e.what && G.item(e.what) ? e.what : 'ui_book', 2);
    return null;
  };
  UI.entryGo = function (e) {
    const k = e.kind; let x;
    if (k === 'side') return (x = named1(['sides'], e.text)) ? () => openSide(x.id) : null;
    if (k === 'feud') { x = named1(['feuds', 'feudsOver'], e.text); if (x) return () => openFeud(x.id); }
    if (k === 'idol') return (x = named1(['idols'], e.text)) ? () => openIdol(x.id) : null;
    if (k === 'realm') return (x = named1(['realms'], e.text)) ? () => openRealm(x.id) : null;
    if (k === 'bloc') return (x = named1(['blocs'], e.text)) ? () => openBloc(x.id) : null;
    if (k === 'faith') return (x = named1(['faiths'], e.text)) ? () => K.openFaith(x.id) : null;
    const page = { rule: 'today', law: 'laws', feud: 'groups', row: 'others', war: 'others', peace: 'others', pact: 'others', town: 'today' }[k];
    return page && (x = townIn(e)) ? () => openTown(x.id, page) : null;
  };

  /* ================================================================ notices, for what matters */

  function when1(type, fn) { G.on(type, e => { if (!K.playing()) return; try { fn(e); } catch (err) { if (!told[err.message]) { told[err.message] = 1; console.error(err); } } }); }
  function Town(t) { return G.cap(inText(t.name)); }
  /* How a new way of deciding came about, in one line. {T} the town, {R} the new way, {N} who has the last word now. */
  const CAME = {
    first: '{T} has found a way to decide things: {R}.', grow: '{T} has grown, and decides things differently now: {R}.', talk: '{T} has changed its mind about who decides: {R}.', faith: 'Faith and town are one in {t} now.', sit: 'They sat down in {t} and did not work, and it helped. It is {R} now.',
    gone: '{T} had to find a new way to decide things: {R}.', heir: 'In {t} it stays in the family. {N} decides now.', force: '{N} has the last word in {t} now. Nobody was asked.', revolt: 'There was an uprising in {t}. It is {R} now.', vote: '{N} has won the election in {t}.'
  };
  when1('rule', e => {
    const t = e.town, r = t.rule, line = CAME[e.how], h = r && has(r.head) ? nameOf(r.head) : '', s = e.how === 'vote' && r ? one('sides', r.side) : null; if (!r || !line) return;
    const R = { house: r.house ? r.house.name : 'one family', keepers: 'those who keep the faith', crafts: 'the trades', strong: 'whoever is strongest' }[r.kind] || lower(G.RULE[r.kind].name);
    note(line.replace('{T}', Town(t)).replace('{t}', inText(t.name)).replace('{R}', R).replace('{N}', (h || G.cap(R)) + (s && h ? ' of ' + s.name : '')), { kind: e.how === 'vote' ? 'vote' : 'rule', art: ruleArt(r.kind), gold: e.how !== 'force', ms: 8500, act: () => openTown(t.id, 'today') });
  });
  when1('side', e => { if (e.what === 'new') note('A new group in ' + inText(e.town.name) + ': ' + e.side.name + '. They say: ' + lower(stop(endOf(e.side).text)), { kind: 'side', art: emblemArt(e.side), gold: true, ms: 8500, act: () => openSide(e.side.id) }); });
  when1('feud', e => {
    const f = e.feud, t = e.town && typeof e.town === 'object' ? e.town : town(f.town), a = party(f.a, t).name, b = party(f.b, t).name, at = t ? ' in ' + inText(t.name) : '', go = () => { const q = t && frayIn(t); if (q) K.lookAt(q); else openFeud(f.id); };
    if (e.what === 'blows') note('A brawl' + at + ': ' + a + ' against ' + b + '.', { kind: 'brawl', art: signOf('ui_fist', 'ui_war'), ms: 8000, act: go });
    else if (e.what === 'arms') note('There is fighting in the streets' + (t ? ' of ' + inText(t.name) : '') + '. ' + G.cap(a) + ' against ' + b + '.', { kind: 'arms', art: signOf('ui_war', 'ui_fist'), ms: 10000, act: go });
    else if (e.what === 'over' && (f.fights || []).length) note('It is quiet again' + at + ', between ' + a + ' and ' + b + '.', { kind: 'calm', art: signOf('ui_peace', 'ui_heart'), gold: true, ms: 8000, act: () => openFeud(f.id) });
  });
  when1('idol', e => {
    const i = e.idol, t = town(i.town), home = town(i.home), n = G.cap(i.name), opt = (kind, gold) => ({ kind, art: idolArt(i), gold, ms: 8500, act: () => openIdol(i.id) });
    if (e.what === 'made') note(n + ' stands in ' + inText(t ? t.name : 'the town') + ' now. ' + (i.byName || 'Somebody') + ' made it.', opt('idol', true));
    else if (e.what === 'taken') note((t ? Town(t) : 'Somebody') + ' has carried off ' + i.name + (home ? ' from ' + inText(home.name) : '') + '.', opt('idol-gone'));
    else if (e.what === 'toppled') note('Somebody has pushed over ' + i.name + (t ? ' in ' + inText(t.name) : '') + '.', opt('idol-gone'));
    else if (e.what === 'back') note(n + ' is home again' + (home ? ' in ' + inText(home.name) : '') + '.', opt('idol', true));
  });
  when1('lost', e => { const t = e.town && typeof e.town === 'object' ? e.town : town(e.town); if (G.item(e.id)) note('Nobody in ' + inText(t ? t.name : 'the town') + ' knows how to make ' + K.an(e.id) + ' anymore.', { kind: 'lost', art: K.ghostArt(e.id, 0), ms: 8500, act: () => K.openItem(e.id) }); });
  when1('realm', e => {
    const r = e.realm, t = e.town && typeof e.town === 'object' ? e.town : town(e.town), opt = gold => ({ kind: 'realm', art: realmFlag(r), gold, ms: 10000, act: () => openRealm(r.id) });
    if (e.what === 'born') note('A new country: ' + r.name + '. ' + G.cap(G.list(townsOf(r).map(q => inText(q.name)))) + ' belong to it.', opt(true));
    else if (e.what === 'ended') note(G.cap(r.name) + ' has fallen apart.', opt()); else if (e.what === 'left' && t) note(Town(t) + ' does not belong to ' + r.name + ' anymore.', opt());
  });
  when1('bloc', e => {
    const b = e.bloc, foe = has(b.against) && town(b.against); if (/end|left|over|joined/.test(e.what || '')) return;
    note(G.cap(G.list(townsOf(b).map(q => inText(q.name)))) + ' stand together now' + (foe ? ' against ' + inText(foe.name) : '') + ': ' + b.name + '.', { kind: 'bloc', art: blocArt(), gold: true, ms: 9500, act: () => openBloc(b.id) });
  });
  /* Being sent away for good is the hardest thing a town can decide about somebody. */
  when1('moral', e => { const c = e.what === 'verdict' && (e.case || all('cases').filter(q => e.p && q.who === e.p.id).pop()); if (c && c.verdict === 'sent away') { const p = G.person(c.who), t = town(c.town); if (p) note(p.name + ' had to leave' + (t ? ' ' + inText(t.name) : '') + ' for good.', { kind: 'sent', who: p.id, ms: 8500 }); } });

  G.on('loaded', () => { wants = {}; });
  Object.assign(UI, { town: openTown, side: openSide, feud: openFeud, idol: openIdol, realm: openRealm, bloc: openBloc });
})();
