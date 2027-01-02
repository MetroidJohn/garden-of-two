/* Garden of Two — everything laid over the world: the title, the clock, the book of inventions, the cards, the big moment
   and the menu.

   The look is a ripe fig: plum skin for the housing, pink flesh for the one main action and for what is happening now,
   gold seeds for dates, leaf green for what they have, night purple for dreams.

   How it stays calm while the world runs at 30x: nothing is rebuilt that has not changed. A list keeps one element per
   thing for good (see `keep`), words are only written when they differ, and a reader's place in a list is held when
   something new arrives above it (see `steady`).

   Names and sentences that come from people or from Claude always go in as text, never as HTML. */
(function () {
  'use strict';
  const UI = G.ui = {};
  const doc = document;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 819px)');       // the side panel becomes a sheet from the bottom
  const phone = window.matchMedia('(max-width: 599px)');        // the top row shrinks as well
  const touch = window.matchMedia('(pointer: coarse)');
  const FONT = '"Pixelify Sans", ui-monospace, monospace';

  /* ================================================================ elements */

  function add(n, kid) {
    if (Array.isArray(kid)) kid.forEach(k => add(n, k));
    else if (kid !== null && kid !== undefined && kid !== false) n.append(kid);          // a string becomes a text node
    return n;
  }
  function el(tag, cls, ...kids) {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    return add(n, kids);
  }
  function button(cls, act, ...kids) {
    const b = el('button', cls, kids);
    b.type = 'button';
    b.addEventListener('click', act);
    return b;
  }
  function attr(n, k, v) { v = String(v); if (n.getAttribute(k) !== v) n.setAttribute(k, v); return n; }
  function named(n, words) { return attr(n, 'aria-label', words); }
  function put(n, text) { text = String(text); if (n._text !== text) { n._text = text; n.textContent = text; } return n; }
  function show(n, on) { if (n.hidden === !!on) n.hidden = !on; return n; }
  function mark(n, cls, on) { if (n.classList.contains(cls) !== !!on) n.classList.toggle(cls, !!on); return n; }
  function swap(box, ...kids) { box.textContent = ''; return add(box, kids); }

  /* Keeps the children of `box` in step with `list` without rebuilding. Each thing has one row, made once and only moved
     when the order really changes, so nothing flickers and nothing loses its focus. */
  function keep(box, list, keyOf, make, update) {
    const rows = box._rows || (box._rows = new Map()), used = new Set(), had = doc.activeElement;
    list.forEach(d => used.add(keyOf(d)));
    rows.forEach((row, k) => { if (!used.has(k)) { row.remove(); rows.delete(k); } });
    let at = box.firstElementChild;
    list.forEach(d => {
      const k = keyOf(d);
      let row = rows.get(k);
      if (!row) rows.set(k, row = make(d));
      if (update) update(row, d);
      if (at === row) at = at.nextElementSibling; else box.insertBefore(row, at);
    });
    if (had && had !== doc.activeElement && box.contains(had)) had.focus({ preventScroll: true });
    return box;
  }
  /* Runs a change inside a scroller, then puts the row somebody was looking at back where it was. */
  function steady(scroller, change) {
    if (!scroller || scroller.scrollTop < 4) return change();
    const top = scroller.getBoundingClientRect().top;
    const seen = Array.prototype.find.call(scroller.querySelectorAll('[data-row]'), r => r.getBoundingClientRect().bottom > top + 1);
    const was = seen && seen.getBoundingClientRect().top;
    change();
    if (seen && seen.isConnected) scroller.scrollTop += seen.getBoundingClientRect().top - was;
  }

  /* ================================================================ pictures */

  /* Any small canvas at 1x, 2x, 3x... as an element of its own. */
  function paint(c, src, scale) {
    if (c._src === src && c._scale === scale) return c;
    c._src = src; c._scale = scale; c._now = null;
    c.width = src.width; c.height = src.height;
    c.getContext('2d').drawImage(src, 0, 0);
    c.style.width = src.width * scale + 'px';
    c.style.height = src.height * scale + 'px';
    if (src.film) watch(c);
    return c;
  }
  /* Items move in the panels as well (js/60-art.js). Only what can be seen right now is drawn again, a few times in a second, and nothing at all for whoever has asked their computer for less motion. */
  const films = new Set(), eyes = 'IntersectionObserver' in window ? new IntersectionObserver(l => l.forEach(q => { q.target._seen = q.isIntersecting; }), { rootMargin: '30px' }) : null; let filmAt = 0;
  function watch(c) { if (films.has(c)) return; films.add(c); c._seen = !eyes; c._since = performance.now(); if (eyes) eyes.observe(c); }
  function playFilms(now) {
    if (now - filmAt < 60 || calm.matches) return; filmAt = now; if (rising.size) tickUp();
    films.forEach(c => {
      const src = c._src; if (c._hush && src.film && c._seen) { const on = c._hush.matches(':hover, :focus-visible'); if (!on) { c._from = 0; if (c._now && c._now !== src) { c._now = src; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0); } return; } if (!c._from) c._from = now; }
      if (!src.film || !c._seen) { if (!src.film || (!c.isConnected && now - c._since > 5000)) { films.delete(c); if (eyes) eyes.unobserve(c); } return; }
      const f = G._.nowOf(src, c._from ? now - c._from + (1 - src.film.at) * src.film.n * src.film.ms : now); if (c._now === f) return; c._now = f; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(f, 0, 0);
    });
  }
  /* A picture on a key keeps still until the pointer is on that key, and then plays from its beginning. */
  function hush(c, key) { c._hush = key; return key; }
  function pic(src, scale, cls) { return attr(paint(el('canvas', 'px' + (cls ? ' ' + cls : '')), src, scale), 'aria-hidden', 'true'); }
  function icon(id, scale, cls) { return pic(G.icon(id), scale || 2, cls); }
  /* The largest whole scale at which a picture fits a box. */
  function fit(src, w, h, most) { return G.clamp(Math.floor(Math.min(w / src.width, h / src.height)), 1, most || 9); }

  const drawn = {};                                                                        // pictures worked out from others
  function cached(key, make) { return drawn[key] || (drawn[key] = make()); }

  function plainFace(p) {                                                                  // only until js/62-people-art.js is there
    return cached('plainface:' + p.id, () => new G.Px(20, 20).disc(10, 9, 6, 'd').rect(5, 3, 10, 4, 'b').rect(7, 9, 1, 2, 'k').rect(12, 9, 1, 2, 'k').rect(4, 16, 12, 4, 'e').outline().canvas());
  }
  /* A face, 20 x 20, and from a scale of 4 on the portrait, 48 x 48, as large as the face would have been: js/62-heads.js. Both blink and breathe by themselves (watch). */
  function faceArt(p, scale) {
    const draw = scale >= 4 && G._.portraitArt || G._.faceArt; if (!draw) return plainFace(p);
    try { return draw(p.wear ? p : Object.assign({ wear: { id: 'woven_clothes', since: 0 }, pose: 'stand', dir: 0, sick: 0 }, p)); } catch (e) { return plainFace(p); }
  }
  function paintFace(c, p, scale) { const art = faceArt(p, scale); return paint(c, art, art.width > 20 ? Math.max(1, Math.round(scale * 20 / art.width)) : scale); }
  function face(p, scale, cls) { return attr(paintFace(el('canvas', 'px face' + (cls ? ' ' + cls : '')), p, scale || 2), 'aria-hidden', 'true'); }

  /* The picture in outline, filling with colour from the bottom as the parts come together. rows: 0 to 16 filled. */
  function ghostArt(id, rows) {
    return cached('ghost:' + id + ':' + rows, () => {
      const p = G._.iconPx(id), g = new G.Px(16, 16);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const c = p.get(x, y), edge = p.get(x - 1, y) === '.' || p.get(x + 1, y) === '.' || p.get(x, y - 1) === '.' || p.get(x, y + 1) === '.';
        if (c !== '.') g.set(x, y, y >= 16 - rows ? c : edge ? 'A' : 'K');
      }
      return g.canvas();
    });
  }
  /* Something nobody has thought of yet: only its shadow. */
  function shadowArt(id) {
    return cached('shadow:' + id, () => { const p = G._.iconPx(id); p.d = p.d.map(c => c === '.' ? '.' : 'k'); return p.canvas(); });
  }
  /* How many empty rows lie under a picture, so that things can stand on a shelf. */
  function footroom(id) {
    return cached('foot:' + id, () => {
      const p = G._.iconPx(id);
      let y = 15;
      while (y > 0 && p.d.slice(y * 16, y * 16 + 16).every(c => c === '.')) y--;
      return { rows: 15 - y };
    }).rows;
  }

  /* Words as true pixels. The font is drawn on a grid of 11 pixels to the em, so a large drawing of a letter is looked at once
     in the middle of each of those pixels: no smoothing, no guessing. rows run from accents down to the tails of y and g. */
  const INK = { up: 10, rows: 13 };
  function inkLetter(ch) {
    return cached('ink:' + ch, () => {
      const c = doc.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), u = 0.11, on = [];
      x.font = '400 110px ' + FONT;
      const wide = x.measureText(ch).width, w = Math.max(1, Math.round(wide / 10) - 1);
      c.width = Math.ceil(wide) + 24; c.height = 160;
      x.font = '400 110px ' + FONT;
      x.fillText(ch, 0, 118);
      const d = x.getImageData(0, 0, c.width, 160).data;
      for (let r = 0; r < INK.rows; r++) for (let i = 0; i < w; i++) on.push(d[(Math.round(118 - (38 + 90.6 * (INK.up - r - 1)) * u) * c.width + Math.round((110 + 91 * i) * u)) * 4 + 3] > 128);
      return { w, on };
    });
  }
  function inkWord(text) {
    const letters = [];
    let at = 0;
    for (const ch of text) { if (ch === ' ') { at += 3; continue; } const l = inkLetter(ch); letters.push({ x: at, w: l.w, on: l.on }); at += l.w + 1; }
    return { w: Math.max(1, at - 1), letters };
  }
  /* Breaks a line at its spaces when it would be wider than `most` pixels. */
  function inkLines(lines, most) {
    const out = [];
    lines.forEach(line => {
      let now = '';
      line.split(' ').forEach(w => { const next = now ? now + ' ' + w : w; if (now && inkWord(next).w > most) { out.push(now); now = w; } else now = next; });
      out.push(now);
    });
    return out;
  }

  /* The date stamp. It climbs from left to right in whole pixel steps, and the ink is worn in places. */
  function stampArt(lines, color) {
    const text = lines.map(inkWord), step = 16, line = 12, padX = 8;
    const w = Math.max(...text.map(t => t.w)) + padX * 2, h = lines.length * line + 9, rise = Math.floor((w - 1) / step), c = doc.createElement('canvas'), x = c.getContext('2d');
    c.width = w; c.height = h + rise;
    x.fillStyle = color;
    const dot = (i, j, wear) => { if (G.hash(i, j, w) >= wear) x.fillRect(i, j + rise - Math.floor(i / step), 1, 1); };
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
      const ex = Math.min(i, w - 1 - i), ey = Math.min(j, h - 1 - j);
      if (ex + ey < 2) continue;                                                           // stepped corners
      if (ex === 0 || ey === 0 || ex + ey === 2) dot(i, j, 0.05);
      else if ((ex === 2 && ey >= 2) || (ey === 2 && ex >= 2)) dot(i, j, 0.35);
    }
    text.forEach((t, n) => {
      const left = Math.round((w - t.w) / 2);
      t.letters.forEach(l => {                                                             // a letter stays whole; only its place climbs
        const lift = rise - Math.floor((left + l.x + l.w / 2) / step), top = 6 + n * line - (INK.up - 7);
        for (let k = 0; k < l.on.length; k++) if (l.on[k]) x.fillRect(left + l.x + k % l.w, top + Math.floor(k / l.w) + lift, 1, 1);
      });
    });
    return c;
  }
  function stamp(lines, scale, cls, most) {
    const c = pic(stampArt(inkLines(lines, most || 150), G.PAL.v), scale || 2, 'stamp' + (cls ? ' ' + cls : ''));
    c.removeAttribute('aria-hidden');
    return named(attr(c, 'role', 'img'), lines.join(' '));
  }

  /* The cut fig on the first page of the book: every seed is one of the things there are to invent, and turns gold when it
     is. Their own ideas and Claude's are seeds in the rind. */
  function figArt(total, found, extra) {
    const w = 58, h = 64, cx = 28.5, cy = 37, px = new G.Px(w, h), n = Math.max(total, 1);
    const body = (r, c) => px.oval(cx, cy, r, r - 1, c).poly([[cx - r * 0.8, cy - r * 0.52], [cx - 3, cy - r - 6], [cx + 3, cy - r - 6], [cx + r * 0.8, cy - r * 0.52]], c);
    body(25, 'z'); body(23, 'y'); body(21, 'E'); body(19, 's');
    px.oval(cx, cy + 1, 14, 13, 'r').oval(cx, cy + 2, 6, 5, 'q');
    px.rect(26, 1, 5, 6, 'h').rect(26, 1, 2, 6, 'i').rect(24, 6, 9, 1, 'g');
    px.outline();
    for (let i = 0; i < n; i++) {                                                          // sunflower order: from the middle outwards
      const r = 2 + 15.6 * Math.sqrt((i + 0.5) / n), a = i * 2.39996;
      px.set(cx + r * Math.cos(a), cy + 1 + r * 0.95 * Math.sin(a), i < found ? 'x' : 'p');
    }
    for (let i = 0; i < Math.min(extra, 40); i++) { const a = -1.1 + i * 0.157; px.set(cx + 20.4 * Math.cos(a), cy + 19.4 * Math.sin(a), 'u'); }
    return px.canvas();
  }

  /* ================================================================ words */

  /* The first time anybody thought of it, anywhere. Not every town knows the same things: what one of them knows is in town.known, and G.S.known is that of the town in view. */
  function known(id) { return (G.S.firsts && G.S.firsts[id]) || G.S.known[id] || null; }
  function allKnown() { return G.S.firsts ? Object.assign({}, G.S.known, G.S.firsts) : G.S.known; }
  function name(id, n) { return G.nameOf(id, n); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function lower(s) { return /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  const MASS = ['cord', 'pitch', 'flour', 'flatbread', 'cheese', 'bread', 'charcoal', 'glass', 'leather', 'yarn', 'cloth', 'soap', 'ink', 'paper', 'copper', 'bronze', 'iron', 'steel', 'concrete', 'plastic', 'penicillin', 'wire', 'plumbing'];
  /* "a basket", "an iron pot", "cloth", "the internet" */
  function an(id) {
    if (G.an) return G.an(id);
    const it = G.item(id), s = lower(it ? it.name : id);
    if (/^the /.test(s) || MASS.indexOf(id) >= 0 || /[^su]s$/.test(s)) return s;
    return (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s;
  }
  function she(p) { return p && p.sex === 'm' ? { she: 'he', her: 'his', them: 'him' } : { she: 'she', her: 'her', them: 'her' }; }
  function when(tick) { return G.stamp(Math.max(0, tick || 0)); }
  function idOf(who) { return who && typeof who === 'object' ? who.id : who; }
  function maker(id) { const k = known(id); return k ? G.person(k.by) : null; }
  function years(p) { return Math.max(0, Math.floor(G.age(p))); }
  function calling(p) { return p.calling || (G.calling ? G.calling(p) : ''); }
  function about(p) { const c = calling(p), y = years(p); return (y < 1 ? 'Under a year old' : y) + (c && y >= 1 ? ', ' + lower(c) : ''); }
  function doing(p) { return (G.doing && G.doing(p)) || ''; }
  function isPlace(it) { return it.kind === 'place' || it.kind === 'home'; }
  function standing(k) { return G.S.builds.filter(b => b.k === k); }
  function askOf(p) { return (G.stuck && G.stuck(p)) || null; }
  function stuck(p) { const a = askOf(p); return a && !a.answer ? a : null; }
  function eraName(n) { return (G.ERAS.find(e => e.id === n) || G.ERAS[0]).name; }

  const SKILL = { gather: 'Gathering', craft: 'Making things', build: 'Building', farm: 'Growing food', hunt: 'Hunting', fish: 'Fishing', cook: 'Cooking', care: 'Caring for others', art: 'Music and art', study: 'Learning' };
  const TRAIT = { curious: 'Curious', hardy: 'Hardy', kind: 'Kind', playful: 'Playful', careful: 'Careful' };
  const NEEDS = [['food', 'Food', 'ui_food'], ['water', 'Water', 'ui_water'], ['rest', 'Rest', 'ui_rest'], ['warm', 'Warmth', 'ui_warmth'], ['company', 'Company', 'ui_company'], ['joy', 'Joy', 'ui_joy']];
  const ROLE = { cut: 'a sharp edge', chop: 'an axe', dig: 'a digging tool', mine: 'a pick', smoke: 'smoke, to calm the bees', fish: 'a spear, a hook or a net', hunt: 'a spear or a bow' };
  const BEAST = { deer: 'Deer', rabbit: 'Rabbit', boar: 'Wild boar', goat: 'Wild goat', duck: 'Duck', hen: 'Hen', bird: 'Songbird', butterfly: 'Butterfly', bear: 'Bear', wolf: 'Wolf', cougar: 'Cougar', snake: 'Snake' };
  const SEASON = ['ui_spring', 'ui_summer', 'ui_autumn', 'ui_winter'];

  /* What an invention does for them, in one plain line. */
  function doesText(it) {
    if (it.does) return it.does;
    const list = Object.keys(it.fx || {}).map(d => G.DOMAINS[d]).filter(Boolean);
    if (it.food) list.unshift('Good to eat');
    if (it.warm && it.kind === 'wear') list.unshift('Keeps the cold out');
    if (it.beds) list.unshift('Sleeps ' + it.beds);
    if (!list.length) return it.kind === 'part' ? 'Good for making other things.' : 'Makes life a little better.';
    return G.list(list.map((p, i) => i ? lower(p) : p)) + '.';
  }
  function haveText(id) {
    const it = G.item(id), n = G.S.stock[id] || 0;
    if (it.kind === 'works') return 'It belongs to the whole ' + (manyTowns() ? 'town.' : 'village.');
    if (isPlace(it)) { const b = standing(id).length; return b ? (b === 1 ? 'One stands' : b + ' stand') + ' in the ' + (manyTowns() ? 'world' : 'village') + ' now.' : 'None is standing now.'; }
    const worn = G.S.people.filter(p => (p.wear && p.wear.id === id) || p.head === id || p.feet === id).length;
    if (worn) return plural(worn, 'person wears', 'people wear') + ' one now' + (n ? ', and ' + n + ' more in the stores.' : '.');
    const out = UI.outWith ? UI.outWith(id) : ''; if (out) return (n ? n + ' in the stores now, ' : 'None left in the stores now, ') + out + '.';
    return n ? n + ' in the stores now.' : 'None left in the stores now.';
  }
  /* Whose idea it was, when it was not one of the inventions of our own world. */
  function originText(id) {
    const it = G.item(id), by = maker(id);
    if (!it || !it.from) return '';
    if (it.from === 'claude') return 'Dreamed up by Claude';
    return 'Thought up by ' + (by ? by.name : (known(id) || {}).byName || 'one of them') + ', all on ' + she(by).her + ' own';
  }
  function originIcon(id) { const it = G.item(id); return !it || !it.from ? null : it.from === 'claude' ? 'ui_claude' : 'ui_idea'; }

  /* 'fish|meat' as one part of a recipe: the one they have or know best stands for all. */
  function partOf(key, n) {
    const ids = G.either(key), best = ids.find(id => G.S.stock[id]) || ids.find(id => G.RAW[id] || known(id)) || ids[0];
    const words = ids.map((id, i) => i ? lower(name(id, n)) : name(id, n));
    return { id: best, n, words: words.length < 2 ? words[0] : words.slice(0, -1).join(', ') + ' or ' + words[words.length - 1] };
  }
  function partsOf(it) { return Object.keys(it.uses || {}).map(k => partOf(k, it.uses[k])); }

  /* Everything an invention rests on, and everything known that rests on it. */
  function roots(it) {
    const ids = [];
    Object.keys(it.uses || {}).forEach(k => G.either(k).forEach(id => ids.push(id)));
    (it.with || []).concat(it.at || [], it.needs || []).forEach(id => ids.push(id));
    return ids.filter((id, i) => ids.indexOf(id) === i);
  }
  function ledTo(id) {
    return (G.leadsTo ? G.leadsTo(id) : []).filter(x => known(x) && x !== id).sort((a, b) => known(a).tick - known(b).tick);
  }
  /* The way here: from a thing back to the last piece that made it possible, and on, down to bare hands. */
  function wayTo(id) {
    const way = [id];
    for (let it = G.item(id); it && way.length < 60; it = G.item(way[0])) {
      const back = roots(it).filter(x => known(x) && way.indexOf(x) < 0 && known(x).tick <= known(way[0]).tick).sort((a, b) => known(b).tick - known(a).tick)[0];
      if (!back) break;
      way.unshift(back);
    }
    return way;
  }

  /* The next few things within their reach: every part, tool and piece of know-how is already there. */
  function nextUp(most, have) {
    const can = {};
    Object.keys(have).forEach(id => { const t = (G.item(id) || {}).tool || {}; Object.keys(t).forEach(r => { can[r] = Math.max(can[r] || 0, t[r]); }); });
    const reach = id => {
      if (!G.RAW[id]) return !!have[id];
      if (id === 'wool' || id === 'milk') return !!have.pen;
      if (id === 'ash') return !!have.campfire;
      return (can.hunt && Object.keys(G.GAME).some(a => G.GAME[a][id])) ||
        Object.keys(G.NODE).some(k => { const g = G.NODE[k].gives[id]; return g && (!g.role || (can[g.role] || 0) >= (g.power || 0.1)); });
    };
    return Object.keys(G.INV).map(id => G.INV[id]).filter(it => !have[it.id] && !it.war && Object.keys(it.uses).every(k => G.either(k).some(reach)) &&
      it.with.every(reach) && (!it.at || have[it.at]) && it.needs.every(id => have[id])).sort((a, b) => a.era - b.era).slice(0, most).map(it => it.id);
  }

  /* ================================================================ towns and ships: none of this shows while there is only the garden */

  function towns() { return G.S.towns || []; }
  function byName(l) { return l.length < 9 ? l : l.slice().sort((a, b) => a.name.replace(/^The /, '').localeCompare(b.name.replace(/^The /, ''))); }          // in a long list to choose from one looks for the letter
  function ships() { return (G.S.trips || []).filter(q => q.st !== 'gather' && !q.inn); }
  function manyTowns() { return towns().length > 1; }
  /* How long a year takes just now, measured and not promised. */
  function tellPace() {
    if (!clock.pace) { clock.pace = attr(el('span', 'pace-say dim'), 'aria-hidden', 'true'); clock.age.after(clock.pace); }
    const g = G.game, r = g && g.rate ? g.rate() : 0, s = r > 0 ? 365 / r : 0; put(clock.pace, !s || (g && !g.speed && !g.trip) ? '' : G.steps() > 1 && !g.trip ? hourWord() + '. A day takes ' + time(1 / r) : s > 5400 ? 'A day takes ' + time(1 / r) : 'A year takes ' + time(s));
  }
  /* On a long day one likes to know how far it has come. */
  function hourWord() { const t = G.S.tick % 480; return t < 14 || t >= G.C.NIGHT ? 'Night' : t < 62 ? 'Early' : t < 150 ? 'Morning' : t < 200 ? 'Noon' : t < G.C.DUSK ? 'Afternoon' : 'Evening'; }
  function time(s) { return s < 2 ? 'a second' : s < 55 ? Math.round(s) + ' seconds' : s < 90 ? 'a minute' : s < 540 ? (Math.round(s / 30) / 2 + ' minutes').replace('.5', '\u00bd') : s < 5400 ? Math.round(s / 60) + ' minutes' : Math.round(s / 3600) + ' hours'; }
  function townInView() { return towns().find(t => t.id === G.focus) || towns()[0] || null; }
  function townOf(p) { return (G.townOf && G.townOf(p)) || towns().find(t => t.id === p.town) || towns()[0] || null; }
  /* The ship somebody is away with, or null. */
  /* What somebody on a journey is doing: "At sea, on the way to Goldmead". */
  function onTheWay(q) { const say = shipDoing(q).replace(/\.$/, ''); return !say ? 'On a journey' : q.sea && !q.camp && (q.st === 'out' || q.st === 'back') && G._.travel.where(q) ? G._.travel.where(q) + ', ' + lower(say) : say; }
  function shipOf(p) { return ships().find(q => q.st !== 'docked' && (q.crew || []).indexOf(p.id) >= 0) || null; }
  function atHome(t) { return G.S.people.filter(p => !shipOf(p) && (townOf(p) || {}).id === t.id); }
  /* Everybody who belongs to a town, also those who are away for a while. Nobody who is only a guest there, or worse. */
  function folkOf(t) { return G.peopleOf ? G.peopleOf(t) : atHome(t); }
  function headCount(t) { const n = folkOf(t).length, away = n - atHome(t).length; return plural(n, 'person', 'people') + (away > 0 ? ', ' + away + ' of them away' : ''); }
  /* Those who are in a town right now without living there, one list for every party: a heading that says where they are from and what they are there as. */
  function visitors(t) {
    return ships().filter(q => (q.st === 'stay' || q.st === 'pack') && (q.crew || []).length && q.home !== t.id).map(q => {
      const who = q.crew.map(id => G.byId(G.S.people, id)).filter(p => p && !p.at && p.town === t.id), from = towns().find(o => o.id === q.home), foe = who.some(p => G.isFoe && G.isFoe(p));
      return { id: 'v' + q.id, trip: q.id, who, title: 'From ' + (from ? inText(from.name) : 'somewhere else') + (foe ? ', and not as guests' : q.why === 'war' && q.word && q.word.k === 'guard' ? ', to stand beside them' : ', as ' + (who.length === 1 ? 'a guest' : 'guests')) };
    }).filter(g => g.who.length);
  }
  function inText(words) { return String(words).replace(/^The /, 'the '); }
  function sign(id, other) { return G.art.icons[id] ? id : other; }
  const TOWN = () => sign('ui_town', 'ui_center'), ANCHOR = () => sign('ui_anchor', 'ui_traveler'), LAND = () => sign('ui_land', 'ui_star');
  function flyTo(place, town) {
    const o = town ? G.P.originOf(town.id) : { x: 0, y: 0 }, c = town ? town.camp : place;
    if (town && G.focusTown) G.focusTown(town.id);
    if (panel.follow) follow(null);
    if (G.view && G.view.flyTo) G.view.flyTo(o.x + c.x + 0.5, o.y + c.y + 0.5);
  }

  /* ================================================================ the clock */

  /* The window of the clock: the sky of the hour with its weather, and the hill with the old tree and the village as far as it has come. js/90-ui-art.js paints it. */
  const dial = { node: null, w: 0, h: 0, key: '', step: 40, at: 0 };
  function sizeDial() {
    const small = phone.matches, w = small ? 28 : 52, h = small ? 18 : 32; if (w === dial.w) return;
    dial.w = w; dial.h = h; dial.key = ''; paint(dial.node, new G.Px(w, h).canvas(), 2);
  }
  function sunAngle(tick) {                                                                // half a turn by day, half a turn by night
    const C = G.C, t = G.date(tick).t, up = 8, night = C.DAY - C.NIGHT + up;
    return t >= up && t < C.NIGHT ? Math.PI * (1 - (t - up) / (C.NIGHT - up)) : -Math.PI * ((t - C.NIGHT + C.DAY) % C.DAY) / night;
  }
  function drawDial(tick, now) {
    const A = G._.uiArt; if (!A) return; const g = G.game || {}, beat = Math.floor(now / 140); if (beat !== dial.at) { if (g.speed && !calm.matches) dial.step++; dial.at = beat; }      // while the world stands still, so do its clouds
    const kind = (G.S.sky || { kind: 'clear' }).kind, d = G.date(tick), sun = sunAngle(tick), up = G.skyNow ? G.skyNow() : {}, swift = !!g.trip || (g.speed || 0) * (g.flow || 1) >= 30, palm = !!G.climateOf && G.climateOf(G.hereTown()).zone === 'equator', age = G.era ? G.era().id || 0 : 0;
    const key = [Math.round(sun * 24), d.season, kind, dial.step, swift, palm, age, up.eclipse > 0.6].join(); if (key === dial.key) return; dial.key = key;
    const px = A.sky(new G.Px(dial.w, dial.h), { sun, season: d.season, kind, step: dial.step, age, swift, palm, moon: up.moon, red: up.redmoon > 0.4, gone: up.eclipse > 0.6, comet: !!up.comet, lights: !!up.lights, shower: up.shower > 0.3 });
    if (G._.skyDial) G._.skyDial(px, dial.w, dial.h, kind, dial.step, Math.sin(sun) < -0.16);      // storms, fog, wind, and a palm where no old tree can stand: js/73-weather-view.js
    A.show(dial.node.getContext('2d'), px);
  }

  const clock = { node: null };
  function makeClock() {
    dial.node = attr(el('canvas', 'px dial'), 'aria-hidden', 'true');
    sizeDial();
    clock.date = el('b', 'date'); clock.season = el('span', 'word'); clock.pic = icon('ui_spring', 1); clock.people = el('span', 'word'); clock.age = el('span', 'age');
    clock.node = el('div', 'clock plate', el('span', 'window', dial.node), el('span', 'facts', clock.date,
      el('span', 'line', clock.pic, clock.season, el('span', 'gap'), icon('ui_people', 1), clock.people), clock.age));
    clock.townPic = icon('ui_center', 1); clock.town = el('b', ''); clock.folk = el('span', 'dim');
    clock.sign = button('sign chained', () => { const t = townInView(); if (t) openTown(t.id); }, clock.townPic, clock.town, clock.folk, pic(arrowArt('right'), 2, 'go-on')); clock.sign.title = 'The page of this town (T)';
    return [clock.node, makeJourney(), show(clock.sign, false)];
  }
  function tellClock() {
    const d = G.calShown ? G.dateAt(G.calShown() * G.C.DAY) : G.date();                                     // the pages turn one by one, also when years fly by
    put(clock.date, 'Year ' + d.year + ', Day ' + d.day); mark(clock.date, 'long', clock.date._text.length > 15); tellPace();
    put(clock.season, G.seasonWord ? G.seasonWord() : G.C.SEASONS[d.season]);
    paint(clock.pic, G.icon(G.climateOf && G.climateOf(G.hereTown()).zone === 'equator' ? (G.wetNow(G.hereTown()) ? 'ui_rain' : 'ui_sun') : SEASON[d.season]), 1);
    put(clock.people, plural(G.S.people.length, 'person', 'people'));
    put(clock.age, G.era ? G.era().name : '');
    const t = manyTowns() || (townInView() || {}).rule ? townInView() : null;
    show(clock.sign, !!t);
    if (t) { paint(clock.townPic, (UI.flagOf && UI.flagOf(t)) || G.icon(TOWN()), 1); put(clock.town, t.name); put(clock.folk, plural(folkOf(t).length, 'lives here', 'live here')); }
  }

  /* ================================================================ off to another year */

  const journey = { node: null, whole: false };
  function lasts(s) { return s < 12 ? 'a few seconds' : 'about ' + (s < 45 ? 'half a minute' : s < 90 ? 'a minute' : s < 3300 ? Math.round(s / 60) + ' minutes' : s < 5400 ? 'an hour' : Math.round(s / 3600) + ' hours'); }
  function makeJourney() {
    const f = journey.field = named(el('input', 'year-field'), 'Go to year'); [['inputmode', 'numeric'], ['maxlength', 4], ['autocomplete', 'off'], ['spellcheck', 'false']].forEach(q => attr(f, q[0], q[1]));
    f.addEventListener('input', () => { f.value = f.value.replace(/\D/g, ''); tellJourney(true); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); setOff(); } if (e.key === 'Escape') { f.blur(); if (G.game.trip) G.game.stay(); } e.stopPropagation(); });
    journey.go = button('key go-key', setOff, el('span', 'word', 'Go')); journey.stop = button('key stop-key', () => { if (G.game.trip) G.game.stay(); }, el('span', 'word', 'Stop'));
    journey.every = button('key every-key', () => { journey.whole = !journey.whole; tellJourney(true); }, el('span', 'word', 'Every day')); journey.every.title = 'On: every single day of every year is lived, which takes about 45 times as long. Off: eight days of every year are lived, and the rest is passed over.';
    journey.say = attr(el('span', 'journey-say'), 'aria-live', 'polite'); journey.bar = bar('');
    journey.node = el('div', 'journey plate chained', el('span', 'journey-row', el('label', 'word', 'Go to year'), f, journey.go, journey.stop, journey.every), el('span', 'journey-row low', journey.bar.node, journey.say));
    return journey.node;
  }
  function setOff() {
    const g = G.game, y = +journey.field.value; if (!g || g.trip || !playing()) return;
    if (!(y > G.date().year)) { put(journey.say, y ? 'That year has already been.' : 'Type a year that is still to come.'); journey.said = performance.now(); return; }
    if (g.travel(y, journey.whole)) { journey.field.blur(); tellJourney(true); }
  }
  function tellJourney(now) {
    const g = G.game, t = g && g.trip, y = +journey.field.value, d = G.date();
    show(journey.node, playing()); mark(journey.node, 'on', !!t); attr(journey.field, 'placeholder', Math.ceil((d.year + 6) / 10) * 10); mark(journey.every, 'down', t ? t.whole : journey.whole); attr(journey.every, 'aria-pressed', t ? t.whole : journey.whole);
    journey.go.disabled = !!t || !(y > d.year); journey.stop.disabled = !t; journey.field.readOnly = !!t; journey.every.disabled = !!t; show(journey.bar.node, !!t);
    if (t) {
      const all = t.at - t.from, left = Math.max(0, t.at - G.cal() / G.C.DAY); if (journey.field.value !== String(t.to)) journey.field.value = t.to; journey.bar.set(1 - left / all);
      put(journey.say, left < 1 ? 'Almost there.' : (left > 400 ? plural(Math.round(left / 365), 'year', 'years') + ' to go' : 'Slowing down') + ', ' + lasts(g.guess(t.to, t.whole)));
    } else if (now || performance.now() - (journey.said || 0) > 5000) put(journey.say, y > d.year ? 'Takes ' + lasts(g.guess(y, journey.whole)) + '.' : '');
    mark(journey.node, 'tall', !!t || !!journey.say.textContent);
  }
  /* What happened on the way, once they are there. */
  function tripReport(t) {
    const S = G.S, d = G.date(), then = new Set(t.people), gone = S.gone.filter(p => p.died > t.tick), born = S.people.concat(S.gone).filter(p => p.born > t.tick && p.from === 'born'), came = S.people.concat(gone).filter(p => p.from === 'traveler' && (p.arrived || 0) > t.tick);
    const lost = gone.filter(p => then.has(p.id)), made = Object.keys(S.firsts || S.known).filter(k => (S.firsts || S.known)[k].tick > t.tick && G.item(k)).sort((a, b) => (S.firsts || S.known)[b].tick - (S.firsts || S.known)[a].tick), big = S.log.filter(e => e.t > t.tick && e.big && e.kind !== 'start');
    const v = { id: 'trip:' + t.tick, name: 'On the way', title: cardTitle('Year ' + d.year + ', Day ' + d.day) }, n = d.year - t.year, story = el('ul', 'laws trip-story');
    big.slice(-40).forEach(e => story.append(el('li', '', el('b', 'name', when(e.t)), el('span', '', e.text))));
    v.node = scroller('card trip-card', v.title, el('p', 'doing', n < 1 ? 'A little time has passed.' : G.cap(plural(n, 'year has', 'years have') + ' passed since Year ' + t.year + ', Day ' + t.day + '.')),
      el('p', '', G.cap(born.length ? plural(born.length, 'child was', 'children were') : 'no children were') + ' born, ' + (came.length ? plural(came.length, 'stranger', 'strangers') : 'no strangers') + ' came to stay, and ' + (gone.length ? plural(gone.length, 'person', 'people') : 'nobody') + ' died. ' + plural(S.people.length, 'person lives', 'people live') + ' in the world now' + (S.towns.length > 1 ? ', in ' + S.towns.length + ' towns.' : '.')),
      lost.length ? part('You will not see them again', tiles(lost.slice(-12).map(p => faceTile(p)), 'small')) : null,
      made.length ? part(plural(made.length, 'thing was', 'things were') + ' invented', tiles(made.slice(0, 12).map(k => tile(k, { scale: 2, when: (S.firsts || S.known)[k].tick })), 'dated'), made.length > 12 ? el('p', 'dim', 'And ' + (made.length - 12) + ' more. You find them all under Inventions.') : null) : null,
      big.length ? part('What people will remember', story) : null);
    openCard(v);
  }

  /* ================================================================ speed */

  const SPEEDS = [
    { n: 0, pic: 'ui_pause', word: 'Pause', say: 'Pause (Space)' },
    { n: 1, pic: 'ui_play', word: '1x', say: 'Normal speed (1)' },
    { n: 3, pic: 'ui_fast', word: '3x', say: 'Three times as fast (2)' },
    { n: 10, pic: 'ui_faster', word: '10x', say: 'Ten times as fast (3)' },
    { n: 30, pic: 'ui_fastest', word: '30x', say: 'Thirty times as fast (4)' },
    { n: 30, flow: 7, pic: 'ui_weeks', word: 'Weeks', say: 'Weeks fly by, and every single day is lived (5)' }
  ];
  const speed = { node: null, keys: [], last: SPEEDS[1] };
  function speedNow() { const g = G.game; return !g ? SPEEDS[1] : g.speed ? SPEEDS.find(s => s.n === g.speed && (s.flow || 1) === (g.flow || 1)) || SPEEDS.find(s => s.n === g.speed) || SPEEDS[1] : SPEEDS[0]; }
  /* Four arrows for the fastest speed, in the manner of the other three. */
  function speedArt(s) {
    if (s.pic !== 'ui_fastest' || G.art.icons.ui_fastest) return G.icon(s.pic);
    return cached('fastest', () => new G.Px(16, 16).stamp(0, 2, ['w...', 'ww..', 'ww..', 'www.', 'www.', 'wwww', 'wwww', 'www.', 'www.', 'ww..', 'ww..', 'w...'].map(r => r.repeat(4))).canvas());
  }
  /* The same picture in ink, for keys that are lit. */
  function inked(src, key) {
    return cached('inked:' + key, () => {
      const c = doc.createElement('canvas'), x = c.getContext('2d');
      c.width = src.width; c.height = src.height;
      x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = G.PAL.k; x.fillRect(0, 0, c.width, c.height);
      return c;
    });
  }
  function makeZoom() {
    const key = (pic1, words, title, act) => { const b = named(button('key', act, icon(pic1, 2)), words); b.title = title; return b; };
    const up = G.view && G.view.skyView ? key('ui_star', 'Look up at the sky', 'Look up (U)', () => G.view.skyView()) : null; if (up) mark(up, 'star-key', true);
    return named(attr(el('div', 'zoom plate', up, key('ui_plus', 'Closer', 'Closer (+)', () => zoom(1)), key('ui_minus', 'Farther away', 'Farther away (\u2212)', () => zoom(-1))), 'role', 'group'), 'How close to look');
  }
  function setSpeed(s) { if (!G.game) return; if (s.n) speed.last = s; G.game.setSpeed(s.n, s.flow); mark(speed.node, 'open', false); tellSpeed(); }
  function togglePause() { setSpeed(G.game && G.game.speed ? SPEEDS[0] : speed.last); }
  function makeSpeed() {
    speed.keys = SPEEDS.map(s => {
      const word = el('span', 'word', s.word), art = pic(speedArt(s), 2), b = named(button('key' + (s.n ? ' pace' : ' pause'), () => s.n ? setSpeed(s) : togglePause(), art, word), s.say);
      b.title = s.say;
      return { s, node: b, word, art };
    });
    speed.now = button('key now-key', () => { const o = !speed.node.classList.contains('open'); mark(speed.node, 'open', o); attr(speed.now, 'aria-expanded', o); }, speed.nowArt = pic(G.icon('ui_play'), 2), speed.nowWord = el('span', 'word', '1x'));
    attr(speed.now, 'aria-expanded', 'false');
    const home = named(button('key find', findThem, icon('ui_center', 2), el('span', 'word', 'Find')), 'Find them');
    home.title = 'Bring them back into view';
    const menu = button('key menu-key', () => openMenu(), icon('ui_menu', 2), el('span', 'word', 'Menu'));
    speed.node = el('div', 'speed plate', speed.keys[0].node, speed.now, el('div', 'paces', speed.keys.slice(1).map(k => k.node)), home, menu);
    return attr(named(speed.node, 'Speed and menu'), 'role', 'toolbar');
  }
  function tellSpeed() {
    const now = speedNow(), n = now.n;
    if (n) speed.last = now;
    speed.keys.forEach((k, i) => {
      const on = k.s === now && !(G.game && G.game.trip), art = i || n ? speedArt(SPEEDS[i]) : G.icon('ui_play');
      mark(k.node, 'down', on); attr(k.node, 'aria-pressed', on);
      paint(k.art, on ? inked(art, i || n ? SPEEDS[i].pic : 'ui_play') : art, 2);
    });
    const s = n ? now : speed.last;
    paint(speed.nowArt, speedArt(s), 2); put(speed.nowWord, s.word); named(speed.now, 'Speed: ' + s.word + '. Change it');
    put(speed.keys[0].word, n ? 'Pause' : 'Go on');
    named(speed.keys[0].node, n ? 'Pause (Space)' : 'Go on (Space)');
    mark(ui, 'paused', !n);
  }
  const found = { at: -1, ms: 0, been: {} };
  function findThem() {
    if (panel.follow) follow(null);
    if (!G.view) return;
    const stops = towns().map(t => ({ t })), now = performance.now();
    if (stops.length < 2) return G.view.home && G.view.home();
    const here = stops.findIndex(o => o.t && o.t.id === (townInView() || {}).id);
    if (now - found.ms > 20000) { found.at = Math.max(0, here); found.been = {}; } else if (stops.length < 9 || !G.P) found.at = (found.at + 1) % stops.length;
    else {                                                                   // many towns: always to the nearest one that has not had its turn yet
      const spot = t => ({ x: (t.cx || 0) * G.P.CW, y: (t.cy || 0) * G.P.CH }), a = spot(stops[Math.max(0, here)].t); let left = stops.filter(o => !found.been[o.t.id]); if (!left.length) { found.been = { [stops[Math.max(0, here)].t.id]: 1 }; left = stops.filter(o => !found.been[o.t.id]); }
      found.at = stops.indexOf(left.map(o => { const q = spot(o.t); return [G.P.dist(a.x, a.y, q.x, q.y), o]; }).sort((p, q) => p[0] - q[0])[0][1]);
    }
    found.ms = now; const o = stops[found.at]; (found.been = found.been || {})[o.t.id] = 1;
    if (o.t) { flyTo(o.t, o.t); note(o.t.name, { pic: TOWN(), ms: 2200 }); } else { if (G.view.follow) G.view.follow(o.q.id); note(shipName(o.q) + ', ' + lower(shipDoing(o.q)), { pic: ANCHOR(), ms: 2600 }); }
  }

  /* ================================================================ ideas in progress */

  const TICK = ['........hh', '.......hii', 'hh....hiih', 'hiih.hiih.', '.hiihiih..', '..hiiih...', '...hih....'];
  function tick(scale) { return pic(cached('tick', () => G.Px.rows(TICK).swap({ h: 'h' }).canvas()), scale || 2, 'tick'); }
  /* "another basket", "more cord" */
  function another(id) { const s = an(id); return /^an? /.test(s) ? s.replace(/^an? /, 'another ') : 'more ' + s; }
  function bar(cls) { const fill = el('i'); return { node: el('span', 'bar' + (cls ? ' ' + cls : ''), fill), set(v) { const w = Math.round(G.clamp(v, 0, 1) * 100) + '%'; if (fill._w !== w) fill.style.width = fill._w = w; } }; }

  const ideas = { node: null, line: null, cards: new Map() };
  function makeIdeas() {
    ideas.list = el('div', 'idea-list'); ideas.asks = el('div', 'idea-list');
    ideas.node = named(attr(el('section', 'ideas', ideas.list, ideas.asks), 'role', 'group'), 'Ideas in progress');
    ideas.linePic = pic(ghostArt('basket', 0), 2); ideas.lineText = el('span', 'text');
    ideas.line = button('idea-line plate', () => ideas.lineGo && ideas.lineGo(), ideas.linePic, ideas.lineText);
    return [ideas.node, ideas.line];
  }
  /* One part of a recipe with how much of it is there. */
  function partCell() {
    const c = { art: pic(G.icon('stick'), 2), count: el('span', 'count'), ok: tick(2) };
    c.node = el('span', 'cell', c.art, c.count, c.ok);
    return c;
  }
  function tellPart(c, id, have, need) {
    const full = have >= need;
    paint(c.art, G.icon(id), 2);
    show(c.count, !full); show(c.ok, full);
    put(c.count, have + ' of ' + need);
    c.node.title = name(id, 2) + ': ' + (full ? 'all there' : have + ' of ' + need);
  }
  function ideaCard(pr) {
    const c = { id: pr.id, what: pr.what, by: pr.by, first: pr.first, born: performance.now(), done: 0 }, p = G.person(pr.by) || { id: pr.by, name: 'Somebody' }, it = G.item(pr.what) || { name: pr.what };
    const go = () => openPerson(c.by, { goTo: true });
    c.progress = bar('now');
    if (!pr.first) {
      c.node = button('idea slim plate', go, icon(pr.what, 2), el('span', 'text', p.name + ': ' + another(pr.what)), c.progress.node);
      return c;
    }
    c.art = pic(ghostArt(pr.what, 0), 4); c.parts = el('span', 'parts'); c.state = el('span', 'state');
    c.node = button('idea plate', go,
      el('span', 'ghost', c.art),
      el('span', 'words', el('b', 'name', it.name), el('span', 'who', face(p, 1), p.name + (/s$/.test(p.name) ? '\u2019 idea' : '\u2019s idea'))),
      el('span', 'why', pr.why || pr.spark || ''),
      pr.toward && G.item(pr.toward) ? el('span', 'toward', icon(pr.toward, 1), 'A first step toward ' + an(pr.toward)) : null,
      c.parts, el('span', 'foot', c.progress.node, c.state));
    c.node.title = 'Follow ' + p.name;
    return c;
  }
  function tellIdea(c, pr) {
    const made = !pr, was = pr ? G.progress(pr) : null, share = made ? 1 : was.share;
    c.progress.set(made ? 1 : c.first ? share * 0.94 : share);
    if (!c.first) return;
    paint(c.art, ghostArt(c.what, made ? 16 : Math.min(14, Math.floor(share * 14))), 4);
    put(c.state, made ? 'Made' : pr.stage === 'make' ? 'Making it now' : 'Gathering');
    mark(c.node, 'made', made);
    if (made) { for (const n of c.parts.children) { show(n._cell.count, false); show(n._cell.ok, true); } return; }      // when time runs, the last look may be from before the parts were brought
    tellParts(c.parts, was);
  }
  /* The parts as pictures with how many are there, then the tool that shapes them and the place it is made at. */
  function tellParts(box, was) {
    const cells = was.parts.map(q => ({ k: 'u:' + q.key, id: q.id, have: q.have, need: q.need }));
    was.tools.forEach((t, i) => cells.push({ k: 'w:' + t.id, id: t.id, have: t.ok ? 1 : 0, need: 1, word: i ? '' : 'with' }));
    if (was.place) cells.push({ k: 'p:' + was.place.id, id: was.place.id, have: was.place.ok ? 1 : 0, need: 1, word: 'at' });
    keep(box, cells, q => q.k, q => { const cell = partCell(), n = q.word ? el('span', 'with', el('span', 'link', q.word), cell.node) : cell.node; n._cell = cell; return n; },
      (n, q) => tellPart(n._cell, q.id, q.have, q.need));
  }
  /* A card stays long enough to be read, even when at 30x the work itself takes a blink. */
  function tellIdeas() {
    const now = performance.now(), list = G.S.projects.slice().sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0) || a.since - b.since), lost = G.S.people.filter(stuck).slice(0, 2), max = G.clamp(Math.floor((window.innerHeight - 124 - lost.length * 66) / 236), 1, 3);      // never up into the clock
    ideas.cards.forEach((c, id) => {
      const pr = list.find(q => q.id === id);
      if (pr) return tellIdea(c, pr);
      if (!c.done) { c.done = now; if (G.S.known[c.what]) tellIdea(c, null); else c.born = 0; }
      if (now - c.born > 2600 && now - c.done > 1600) ideas.cards.delete(id);
    });
    list.forEach(pr => {
      if (ideas.cards.has(pr.id)) return;
      if (ideas.cards.size >= max) {                                                       // a new idea may take the place of repeat work
        const spare = Array.from(ideas.cards.values()).find(c => !c.first);
        if (!pr.first || !spare) return;
        ideas.cards.delete(spare.id);
      }
      const c = ideaCard(pr);
      ideas.cards.set(pr.id, c); tellIdea(c, pr);
    });
    const cards = Array.from(ideas.cards.values()).sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0) || a.id - b.id);
    keep(ideas.list, cards, c => c.id, c => c.node);

    const help = canHelp();
    keep(ideas.asks, lost, p => p.id, p => {
      const t = el('span', 'text'), n = button('idea slim ask plate', () => openPerson(p.id, { goTo: true, help: true }), icon('ui_question', 2), t);
      n._t = t; return n;
    }, (n, p) => put(n._t, p.name + ' is stuck.' + (help ? ' Click to help.' : '')));

    const top = cards[0], sad = lost[0];                                                   // on a phone it is all one line
    show(ideas.line, !!(top || sad));
    if (sad && !(top && top.first)) {
      paint(ideas.linePic, G.icon('ui_question'), 2); put(ideas.lineText, sad.name + ' is stuck.' + (help ? ' Tap to help.' : '')); ideas.lineGo = () => openPerson(sad.id, { goTo: true, help: true });
    } else if (top) {
      const pr = list.find(q => q.id === top.id), by = G.person(top.by), share = pr ? G.progress(pr).share : 1;
      paint(ideas.linePic, top.first ? ghostArt(top.what, pr ? Math.min(14, Math.floor(share * 14)) : 16) : G.icon(top.what), 2);
      put(ideas.lineText, (by ? by.name + ': ' : '') + (top.first ? an(top.what) + (pr ? ', ' + (pr.stage === 'make' ? 'making it now' : 'gathering parts') : ', made!') : another(top.what)));
      ideas.lineGo = () => openPerson(top.by, { goTo: true });
    }
  }

  /* ================================================================ small notices */

  const notes = { node: null, wait: [], up: 0, last: {} };                                  // last: when there was one of each kind. Never two of a kind within a few seconds
  function makeNotes() { return notes.node = attr(attr(el('div', 'notes'), 'role', 'status'), 'aria-live', 'polite'); }
  function note(text, opt) {
    opt = opt || {}; if (G.game && G.game.trip) return;                                     // on the way to another year nobody could read them: the report at the end does
    if (notes.wait.length > 5) notes.wait.shift();                                         // the story keeps them all; nobody can read ten at once
    const kind = opt.kind || (/^ui_(scroll|idea|question)$/.test(opt.pic) ? opt.pic : ''), now = performance.now(); if (kind && now - (notes.last[kind] || -1e9) < 7000) return; notes.last[kind] = now;
    notes.wait.push({ text, who: opt.who, pic: opt.pic, art: opt.art, gold: opt.gold, ms: opt.ms, act: opt.act, go: opt.go, cls: opt.cls });
    showNotes();
  }
  function showNotes() {
    while (notes.up < 3 && notes.wait.length) {
      const q = notes.wait.shift(), fast = G.game && G.game.speed >= 10, p = q.who ? G.person(q.who) : null;
      const n = el(q.act || p ? 'button' : 'div', 'note plate' + (q.gold ? ' gold' : '') + (q.cls ? ' ' + q.cls : ''), q.art ? pic(q.art, 2) : p ? face(p, 2) : q.pic ? icon(q.pic, 2) : null, el('span', 'text', q.text), q.go ? el('span', 'note-go', q.go) : null);          // go: what a click on it does, for places one can go to
      if (q.act || p) { n.type = 'button'; n.addEventListener('click', q.act || (() => openPerson(p.id, { goTo: true }))); }
      notes.up++;
      notes.node.append(n);
      setTimeout(() => { n.classList.add('go'); setTimeout(() => { n.remove(); notes.up--; showNotes(); }, calm.matches ? 0 : 240); }, q.ms || (fast ? 3200 : 5500));
    }
  }

  /* ================================================================ the big moment */

  const moment = { node: null, wait: [], card: null, left: 0 };
  function makeMoment() { return moment.node = attr(attr(el('div', 'moment'), 'role', 'status'), 'aria-live', 'polite'); }
  function celebrate(id) {
    if (!G.item(id) || moment.wait.indexOf(id) >= 0 || (G.game && G.game.trip)) return;
    moment.wait.push(id);
    if (!moment.card) nextMoment();
  }
  /* Small pictures in a row: what it was made from, then what shaped it, then where. */
  function recipeRow(it) {
    const row = el('span', 'recipe-row'), cell = (id, n) => el('span', 'bit', icon(id, 2), n > 1 ? el('b', null, n) : null);
    add(row, partsOf(it).map(q => cell(q.id, q.n)));
    if ((it.with || []).length) add(row, [el('span', 'link', 'shaped with'), it.with.map(id => cell(id, 1))]);
    if (it.at) add(row, [el('span', 'link', 'at'), cell(it.at, 1)]);
    return row;
  }
  function momentCard(id, quick) {
    const it = G.item(id), k = known(id) || { tick: G.S.tick, byName: '' }, age = G.ERAS.find(e => e.by === id), from = originIcon(id);
    /* A picture behind a curtain, and rays that turn slowly behind it. */
    const burst = el('span', 'burst', pic(G._.uiArt.rays(quick ? 34 : 60, quick ? 34 : 100, quick ? 17 : 30, quick ? 17 : 50, 'pqtv', { n: quick ? 7 : 9, glow: quick ? 12 : 23, ms: 130 }), 3, 'rays'), icon(id, quick ? 4 : 6, 'thing'), el('i', 'curtain'), el('i', 'curtain right'), quick ? null : el('i', 'swag'));
    const words = quick
      ? el('span', 'words', el('b', 'name', it.name), el('span', 'when', when(k.tick)), el('span', 'by', 'by ' + k.byName))
      : el('span', 'words', el('b', 'name', it.name), stamp(['Invented ' + when(k.tick), 'by ' + k.byName], 2, '', 138),
        from ? el('span', 'origin', icon(from, 1), originText(id)) : null, recipeRow(it), el('span', 'does', doesText(it)), age ? el('span', 'age-turn', icon('ui_star', 1), 'So begins ' + lower(age.name) + '.') : null);
    return named(button('moment-card panel' + (quick ? ' quick' : ''), () => { openItem(id); endMoment(); }, burst, words), it.name + '. Invented ' + when(k.tick) + ' by ' + k.byName + '. Open its page');
  }
  function nextMoment() {
    const id = moment.wait.shift();
    if (!id) { moment.card = null; return; }
    const quick = !!G.game && G.game.speed >= 10, crowd = moment.wait.length > 1;
    moment.card = momentCard(id, quick);
    moment.left = quick ? (crowd ? 1500 : 2400) : crowd ? 4000 : 6200;
    moment.node.append(moment.card);
  }
  function endMoment() {
    const c = moment.card;
    if (!c || c.classList.contains('go')) return;
    c.classList.add('go');
    setTimeout(() => { c.remove(); nextMoment(); }, calm.matches ? 0 : 260);
  }
  /* Counted here and not with a timer, so that it waits while somebody is reading it. */
  function tickMoment(ms) {
    const c = moment.card;
    if (!c || c.matches(':hover') || c.matches(':focus-visible')) return;
    if ((moment.left -= ms) <= 0) endMoment();
  }

  /* ================================================================ the side panel: tabs, and cards laid on top of them */

  const TABS = [
    { id: 'inventions', word: 'Inventions', pic: 'ui_book', key: 'i' },
    { id: 'people', word: 'People', pic: 'ui_people', key: 'p' },
    { id: 'town', word: 'Town', pic: 'ui_town', key: 't' },
    { id: 'factions', word: 'Factions', pic: 'ui_realm', key: 'f' },
    { id: 'stores', word: 'Stores', pic: 'ui_box', key: 'g' },
    { id: 'story', word: 'Story', pic: 'ui_scroll', key: 'l' }
  ];
  /* stack: the cards opened one from another; Back takes them off again. A view is { id, title, node, tell(), dirty } */
  const panel = { node: null, tabs: {}, body: null, open: false, tab: 'inventions', stack: [], views: {}, view: null, follow: null };

  function makePanel() {
    const tabs = attr(named(el('div', 'tabs'), 'The village'), 'role', 'tablist');
    TABS.forEach(t => {
      const b = button('tab', () => clickTab(t.id), icon(t.pic, 2), el('span', 'word', t.word)); hush(b.firstChild, b);
      b.id = 'tab-' + t.id; b.title = t.word + ' (' + t.key.toUpperCase() + ')';
      attr(attr(b, 'role', 'tab'), 'aria-controls', 'panel-body');
      b.addEventListener('keydown', e => {                                                 // left and right walk along the tabs
        const by = !panel.open ? 0 : e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;      // with the panel shut, the arrows are for looking around
        if (by) { e.preventDefault(); e.stopPropagation(); tabs.children[(TABS.indexOf(t) + by + TABS.length) % TABS.length].focus(); }
      });
      panel.tabs[t.id] = b; tabs.append(b);
    });
    panel.heading = attr(el('h2', 'heading'), 'tabindex', '-1');
    panel.backWord = el('span', 'word');
    panel.back = button('strip-key back', () => back(), pic(arrowArt('left'), 2), panel.backWord);
    panel.close = named(button('strip-key shut', () => closePanel(), pic(G.icon('ui_close'), 1)), 'Close');
    panel.close.title = 'Close (Esc)';
    panel.strip = el('div', 'strip', panel.heading, panel.back, el('span', 'grip'), panel.close);
    panel.body = attr(attr(el('div', 'body'), 'role', 'tabpanel'), 'id', 'panel-body');
    panel.frame = el('div', 'panel sheet', panel.strip, panel.body);
    panel.node = el('div', 'side', tabs, panel.frame);
    dragSheet(panel.strip);
    return panel.node;
  }
  function arrowArt(way, ink) {
    return cached('arrow:' + way + (ink || ''), () => {
      const p = G.Px.rows(way === 'left' ? ['....k', '...kw', '..kww', '.kwww', '..kww', '...kw', '....k'] : ['w....', 'ww...', 'www..', 'wwww.', 'www..', 'ww...', 'w....']);
      p.d = p.d.map(c => c === 'k' ? '.' : c === 'w' && ink ? ink : c);
      return p.canvas();
    });
  }
  /* On a phone the strip is a handle: pull it up for a taller sheet, down to put it away. */
  function dragSheet(handle) {
    let from = null;
    handle.addEventListener('pointerdown', e => { if (narrow.matches && !e.target.closest('button')) { from = e.clientY; handle.setPointerCapture(e.pointerId); } });
    handle.addEventListener('pointermove', e => { if (from !== null) panel.frame.style.transform = 'translateY(' + Math.max(0, e.clientY - from) + 'px)'; });
    const done = e => {
      if (from === null) return;
      const by = e.clientY - from; from = null; panel.frame.style.transform = '';
      if (by > 90) { if (panel.frame.classList.contains('tall')) { mark(panel.frame, 'tall', false); tellCover(); } else closePanel(); } else if (by < -40) { mark(panel.frame, 'tall', true); tellCover(); }
    };
    handle.addEventListener('pointerup', done); handle.addEventListener('pointercancel', done);
  }

  function clickTab(id) {
    if (panel.open && panel.tab === id && !panel.stack.length) closePanel(); else openTab(id);
  }
  function openTab(id) {
    dropCards();
    panel.tab = id; panel.open = true;
    remember('tab', id); remember('shut', '');
    showView(tabView(id));
  }
  function tabView(id) { return panel.views[id] || (panel.views[id] = { inventions: inventionsView, people: peopleView, town: () => UI.townTab ? UI.townTab() : peopleView(), factions: () => UI.factionTab ? UI.factionTab() : peopleView(), stores: storesView, story: storyView }[id]()); }
  function closePanel() {
    const had = panel.node.contains(doc.activeElement);
    const last = panel.view && panel.view.node; if (panel.view) { panel.view.top = last.scrollTop; if (calm.matches) last.remove(); panel.view = null; }
    dropCards();
    panel.open = false; remember('shut', narrow.matches ? '' : '1');
    if (last && !calm.matches) { folded(); folding = { node: last, t: setTimeout(folded, 150) }; mark(panel.frame, 'fold', true); }
    tellPanel();
    if (had) panel.tabs[panel.tab].focus({ preventScroll: true });
  }
  /* Leaves every card: whoever was followed is let go, whatever was marked in the world is unmarked. */
  function dropCards() {
    panel.stack = [];
    follow(null);
    if (G.view && G.view.select) G.view.select(null);
  }
  function follow(id) {
    if (panel.follow === id) return;
    panel.follow = id;
    if (G.view && G.view.follow) G.view.follow(id);
  }
  function openCard(view) {
    const top = panel.stack[panel.stack.length - 1];
    if (panel.open && top && top.id === view.id) return top;
    if (!panel.open) panel.stack = [];
    if (panel.stack.length > 24) panel.stack.shift();
    panel.stack.push(view); panel.open = true;
    showView(view, true);
    return view;
  }
  function back() {
    panel.stack.pop();
    showView(panel.stack[panel.stack.length - 1] || tabView(panel.tab), false, true);
  }
  function closeCard(all) { if (panel.stack.length) { if (all) panel.stack.length = 1; back(); } }

  /* What has just been opened arrives line by line, as far as one can see it. Only then, and never while one reads. */
  const LINE = '[data-row], .folk-rows > li, .laws > li, .beasts, .card > *, .scroll > *, .page > *';
  function arrive(node) {
    if (calm.matches) return; const low = panel.body.getBoundingClientRect().bottom, l = []; for (const q of node.querySelectorAll(LINE)) { if (l.length > 44) break; if (q.querySelector(LINE)) continue; const r = q.getBoundingClientRect(); if (!r.height || r.top > low) continue; l.push(q); }
    const pace = Math.min(17, 320 / Math.max(1, l.length)); l.forEach((q, i) => { q.style.animationDelay = Math.round(i * pace) + 'ms'; q.classList.add('come'); }); setTimeout(() => l.forEach(q => { q.classList.remove('come'); q.style.animationDelay = ''; }), 620);
  }
  /* A number that has grown ticks up to where it is now, while one looks at it. One that has fallen is simply there. */
  const rising = new Set();
  function rise(n, v) {
    const was = n._v; if (was === v) return n; n._v = v; if (was === undefined || v < was || calm.matches || fast() || !n.isConnected) { rising.delete(n); mark(n, 'rise', false); n._s = v; return put(n, v); }
    rising.add(n); mark(n, 'rise', true); return n;
  }
  function tickUp() { rising.forEach(n => { n._s = Math.min(n._v, n._s + Math.max(1, Math.ceil((n._v - n._s) / 5))); put(n, n._s); if (n._s === n._v) { rising.delete(n); setTimeout(() => { if (!rising.has(n)) mark(n, 'rise', false); }, 260); } }); }
  /* The panel rolls down from its bookmarks and up again. What was in it stays in it until it is up. */
  let folding = null;
  function folded() { if (!folding) return; clearTimeout(folding.t); if (folding.node && folding.node !== (panel.view || {}).node) folding.node.remove(); folding = null; mark(panel.frame, 'fold', false); if (!panel.open) show(panel.frame, false); }
  function unfold() { if (calm.matches) return; mark(panel.frame, 'unfold', true); setTimeout(() => mark(panel.frame, 'unfold', false), 220); }
  /* Everybody has a page in the album: from one to the next the leaf turns, and back again. */
  const ALBUM = /^(person|late):/;
  function turnPage(back) {
    if (calm.matches) return; const leaf = el('div', 'leaf' + (back ? ' back' : '')); panel.body.append(leaf); setTimeout(() => leaf.remove(), 330);
  }

  function showView(view, fresh, returning) {
    folded(); const was = panel.view, had = doc.activeElement, inside = panel.node.contains(had), first = panel.frame.hidden;
    if (was && was !== view) { was.top = was.node.scrollTop; was.had = inside && was.node.contains(had) ? had : was.had; was.node.remove(); if (ALBUM.test(was.id) && ALBUM.test(view.id)) turnPage(returning); }
    panel.view = view; view.dirty = true;
    if (!view.node.isConnected) { panel.body.append(view.node); }
    tellPanel();
    tellView();
    view.node.scrollTop = fresh ? 0 : view.top || 0; if (first) unfold(); if (was !== view && !returning) arrive(view.node);
    follow(view.follow || null);
    if (G.view && G.view.select) G.view.select(view.mark || null); if (G.view) G.view.mark = view.spot || null;
    if (returning && view.had && view.had.isConnected) view.had.focus({ preventScroll: true });
    else if (inside && was && was !== view && !panel.node.contains(doc.activeElement)) (view.title || panel.heading).focus({ preventScroll: true });
  }
  function tellPanel() {
    TABS.forEach(t => { const on = panel.open && panel.tab === t.id; mark(panel.tabs[t.id], 'down', on); attr(panel.tabs[t.id], 'aria-selected', on); });
    if (panel.open || !folding) show(panel.frame, panel.open); attr(panel.frame, 'data-tab', panel.tab);
    mark(ui, 'with-panel', panel.open);
    if (!panel.open) mark(panel.frame, 'tall', false);
    const under = panel.stack[panel.stack.length - 2];
    show(panel.back, panel.stack.length > 0); show(panel.heading, !panel.stack.length);
    put(panel.backWord, panel.stack[0] && panel.stack[0].picked && !under ? 'Back' : 'Back to ' + (under ? under.name : lower(TABS.find(t => t.id === panel.tab).word)));
    attr(panel.body, 'aria-labelledby', 'tab-' + panel.tab);
    tellCover();
  }
  /* Tells the display how much of the window the panel covers, so that "find them" and following keep to the free part. */
  function tellCover() {
    if (!G.view) return;
    if (ui.dataset.state === 'title') {                                                    // the two of them stand between the name and the box
      if (G.view.setMargins) G.view.setMargins({ top: Math.round(title.logo.getBoundingClientRect().bottom), bottom: Math.round(window.innerHeight - title.box.getBoundingClientRect().top) });
      return;
    }
    const r = panel.open ? panel.frame.getBoundingClientRect() : null, wide = !narrow.matches, W = window.innerWidth, H = window.innerHeight;
    if (G.view.setMargins) G.view.setMargins({ top: 0, left: 0, right: r && wide ? Math.round(W - r.left) : 0, bottom: r && !wide ? Math.round(Math.min(H * 0.72, H - r.top)) : 0 });
  }
  function tellView() {
    const v = panel.view;
    if (!panel.open || !v || !v.tell || !G.S) return;
    v.tell(v.dirty); v.dirty = false;
    if (v.heading) put(panel.heading, v.heading);
  }
  function stale() { Object.keys(panel.views).forEach(k => { panel.views[k].dirty = true; }); panel.stack.forEach(v => { v.dirty = true; }); }
  function scroller(cls, ...kids) { return attr(el('div', 'scroll ' + cls, kids), 'tabindex', '-1'); }

  /* Runs `tell` at most every `ms`, whatever the beat. */
  function every(ms, tell) { let at = 0; return force => { const now = performance.now(); if (force || now >= at) { at = now + ms; tell(); } }; }
  function fast() { return !!G.game && G.game.speed >= 10; }

  /* What the reader last chose, kept in this browser when it lets us. */
  function remember(k, v) { try { localStorage.setItem('garden-ui-' + k, v); } catch (e) { /* no storage: fine */ } }
  function recall(k) { try { return localStorage.getItem('garden-ui-' + k); } catch (e) { return null; } }

  /* ---------------------------------------------------------------- the book of inventions */

  const fresh = new Map();                                                                 // what was invented in the last half minute, to mark it as new. In one town: 'town id:item id'

  /* A thing standing on its shelf, with its name and the date it was invented on the label below. On the shelf of a town: since when they have known it there, and from whom. */
  function thing(id, k, t) {
    const it = G.item(id), art = icon(id, 4), from = originIcon(id), src = t && k.how && k.how !== 'made' ? towns().find(q => q.id === k.from) : null;
    art.style.marginBottom = -4 * footroom(id) + 'px';
    const b = button('thing', () => openItem(id), el('span', 'stand', art, from ? icon(from, 1, 'from') : null, el('span', 'fresh', 'New')),
      el('b', 'name', it.name), el('span', 'when', when(k.tick)), src ? el('span', 'dim source', 'from ' + inText(src.name)) : null);
    named(b, it.name + (src ? ', from ' + inText(src.name) + ', ' : ', invented ') + when(k.tick) + (it.from ? '. ' + originText(id) : ''));
    return attr(el('li', '', b), 'data-row', id);
  }
  function inventionsView() {
    const fig = pic(new G.Px(1, 1).canvas(), 2, 'fig'), own = el('p', 'own'), seeds = el('p', 'dim');
    const find = el('input', 'find'), clear = named(button('clear', () => { find.value = ''; find.focus(); v.tell(true); }, pic(G.icon('ui_close'), 1)), 'Clear the search');
    find.type = 'search'; find.id = 'find-invention'; find.placeholder = 'Search by name or maker'; find.autocomplete = 'off'; find.maxLength = 40;
    named(find, 'Search the inventions by name or by who made them');
    find.addEventListener('input', () => { v.tell(true); v.node.scrollTop = Math.min(v.node.scrollTop, tools.offsetTop); });
    const flat = el('ul', 'shelf'), ages = el('div', 'ages'), soon = el('ul', 'shelf soon'), none = el('p', 'none'), cells = {};
    const where = pickOne('Whose inventions to show', () => { v.where = where.value; v.node.scrollTop = Math.min(v.node.scrollTop, tools.offsetTop); v.tell(true); }), farHead = el('h3', '', 'Known elsewhere, but not here'), far = el('ul', 'shelf soon');
    const modes = [['new', 'Newest'], ['age', 'By age']].map(m => button('choice', () => { v.mode = m[0]; remember('book', m[0]); v.tell(true); }, m[1]));
    const tools = el('div', 'tools', el('div', 'search', find, clear), attr(named(el('div', 'choices', modes), 'Order'), 'role', 'group'), where);
    const soonHead = el('h3', '', 'What could come next');
    const v = { id: 'inventions', name: 'inventions', mode: recall('book') === 'age' ? 'age' : 'new', where: '' };
    v.node = scroller('book', el('header', 'fig-head', fig, el('div', '', own, seeds)), tools, none, flat, ages, farHead, far, soonHead, soon);

    v.tell = function (all) {
      const now = performance.now();
      fresh.forEach((t, id) => { const on = now - t < 30000; if (cells[id]) mark(cells[id], 'is-new', on); if (!on) fresh.delete(id); });
      if (!all) return;
      /* The whole world, or one town: they do not all know the same things. */
      const S = G.S, apart = manyTowns() && towns().some(q => q.known), t = (apart && towns().find(q => String(q.id) === v.where && q.known)) || null, have = t ? t.known : allKnown(), keyIn = id => (t ? t.id + ':' : '') + id;
      const cell = id => cells[keyIn(id)] || (cells[keyIn(id)] = thing(id, have[id], t));
      show(where, apart); if (apart) fillPick(where, [['', 'The whole world']].concat(byName(towns()).filter(q => q.known).map(q => [q.id, q.name])), t ? String(t.id) : '');
      const ids = Object.keys(have).filter(id => G.item(id)), built = ids.filter(id => G.INV[id]), total = Object.keys(G.INV).filter(id => !G.INV[id].war || known(id)).length;
      const theirs = ids.filter(id => G.item(id).from === 'them').length, claude = ids.filter(id => G.item(id).from === 'claude').length;
      paint(fig, cached('fig:' + [total, built.length, theirs + claude], () => figArt(total, built.length, theirs + claude)), 2);
      v.heading = ids.length ? plural(ids.length, 'invention', 'inventions') : 'Nothing invented yet';
      put(own, [theirs ? theirs + ' of them entirely their own' : '', claude ? claude + ' dreamed up by Claude' : ''].filter(Boolean).join(', ') + '.');
      show(own, theirs + claude > 0);
      if (t) { const all1 = Object.keys(allKnown()).filter(id => G.item(id)).length; put(seeds, G.cap(inText(t.name)) + (ids.length < all1 ? ' knows ' + ids.length + ' of the ' + all1 + ' things that anybody has thought of so far.' : ' knows everything that anybody has thought of so far.')); }
      else put(seeds, ids.length ? 'Each seed is a step from bare hands to today. ' + built.length + ' of ' + total + ' are gold.' : 'They have their hands, their eyes and a garden. The first idea comes when something wears on them.');
      const want = find.value.trim().toLowerCase(), order = Object.keys(G.INV).concat(Object.keys(S.custom));
      show(clear, !!want); show(tools, ids.length > 0);
      const list = ids.filter(id => !want || G.item(id).name.toLowerCase().indexOf(want) >= 0 || String(have[id].byName).toLowerCase().indexOf(want) >= 0)
        .sort((a, b) => have[b].tick - have[a].tick || order.indexOf(b) - order.indexOf(a));
      modes.forEach((m, i) => { const on = (i === 1) === (v.mode === 'age'); mark(m, 'down', on); attr(m, 'aria-pressed', on); });
      steady(v.node, () => {
        show(flat, v.mode === 'new'); show(ages, v.mode === 'age');
        if (v.mode === 'new') keep(flat, list, keyIn, cell);
        else keep(ages, G.ERAS.slice().reverse().filter(e => list.some(id => G.item(id).era === e.id)), e => e.id, e => {
          const s = el('section', '', el('header', 'age-head', el('h3', '', e.name), el('span', 'dim')), el('ul', 'shelf'));
          return s;
        }, (s, e) => {
          const mine = list.filter(id => G.item(id).era === e.id), all2 = Object.keys(G.INV).filter(id => G.INV[id].era === e.id && (!G.INV[id].war || known(id))).length, have = built.filter(id => G.INV[id].era === e.id).length;
          put(s.firstChild.lastChild, have + ' of ' + all2);
          keep(s.lastChild, mine, keyIn, cell);
        });
        /* What others know and nobody here has ever seen: in outline, as they would imagine it. */
        const others = t ? Object.keys(allKnown()).filter(id => !have[id] && G.item(id) && (!want || G.item(id).name.toLowerCase().indexOf(want) >= 0)).sort((a, b) => known(b).tick - known(a).tick) : [], some = others.slice(0, columns(v.mode === 'new' ? flat : soon) * 3);
        show(farHead, some.length > 0); show(far, some.length > 0); put(farHead, 'Known elsewhere, but not here' + (others.length > some.length ? ': ' + others.length : ''));
        keep(far, some, id => id, id => { const art = pic(ghostArt(id, 0), 4); art.style.marginBottom = -4 * footroom(id) + 'px'; return attr(el('li', '', named(button('thing', () => openItem(id), el('span', 'stand', art), el('b', 'name', G.item(id).name)), G.item(id).name + ', not known here')), 'data-row', 'far' + id); });
        const next = want ? [] : nextUp(columns(v.mode === 'new' ? flat : soon) * 2, t ? Object.assign({}, allKnown(), have) : have);
        show(soonHead, next.length > 0); show(soon, next.length > 0);
        keep(soon, next, id => id, id => {
          const art = pic(shadowArt(id), 4);
          art.style.marginBottom = -4 * footroom(id) + 'px';
          return named(attr(el('li', 'shade', el('span', 'thing', el('span', 'stand', art, el('b', 'q', '?')))), 'role', 'img'), 'Something nobody has thought of yet');
        });
      });
      put(none, want && !list.length ? 'Nothing here goes by \u201c' + find.value.trim() + '\u201d.' : '');
      show(none, !!want && !list.length);
    };
    return v;
  }
  /* A list to choose one thing from, and its choices: [[value, words], ...]. It is only filled again when they have changed and nobody has it open. */
  function pickOne(words, change) { const n = named(el('select', 'who-pick'), words); n.addEventListener('change', change); return n; }
  function fillPick(n, list, now) {
    const key = JSON.stringify(list);
    if (n._list !== key && doc.activeElement !== n) { n._list = key; swap(n, list.map(q => { const o = el('option', '', q[1]); o.value = q[0]; return o; })); n.value = now; }
    if (n.value !== now && doc.activeElement !== n) n.value = now;
  }
  function columns(grid) { return Math.max(3, getComputedStyle(grid).gridTemplateColumns.split(' ').filter(s => /\d/.test(s)).length); }

  /* ---------------------------------------------------------------- the people */

  /* Families: a couple, or one grown person, with everybody who still lives under their wing. */
  function families(people) {
    const homes = new Map(), alive = id => id && people.find(p => p.id === id);
    const headOf = (p, deep) => {
      const mate = alive(p.mate);
      if (mate) return Math.min(p.id, mate.id);
      const up = alive(p.mom) || alive(p.dad);
      return up && deep < 6 && G.age(p) < 40 ? headOf(up, deep + 1) : p.id;
    };
    people.forEach(p => { const h = headOf(p, 0); if (!homes.has(h)) homes.set(h, []); homes.get(h).push(p); });
    const list = Array.from(homes.entries()).map(([id, who]) => ({ id: 'f' + id, who: who.sort((a, b) => a.born - b.born) }));
    return list.sort((a, b) => b.who.length > 1 && a.who.length < 2 ? 1 : a.who.length > 1 && b.who.length < 2 ? -1 : a.who[0].born - b.who[0].born);
  }
  function personRow(p) {
    const art = face(p, 2), nm = el('b', 'name', p.name), ab = el('span', 'about'), act = el('span', 'doing'), q = icon('ui_question', 1), idea = icon('ui_idea', 1), side = icon('ui_people', 1);
    const b = button('person', () => openPerson(p.id, { goTo: true, help: true }), art, el('span', 'words', el('span', 'top', nm, show(side, false), q, idea, ab), act));
    const li = attr(el('li', '', b), 'data-row', p.id);
    li._p = { art, ab, act, q, idea, side, at: 0 };
    return li;
  }
  function tellPerson(li, p) {
    const r = li._p, now = performance.now();
    if (now < r.at) return;
    r.at = now + (G.game && G.game.speed >= 10 ? 1400 : 600) + (p.id % 5) * 60;                 // not all rows in the same blink
    paint(r.art, faceArt(p), 2);
    put(r.ab, about(p)); put(r.act, doing(p));
    const e = UI.emblemOf ? UI.emblemOf(p) : null; show(r.side, !!e); if (e) paint(r.side, e, 1);
    show(r.q, !!stuck(p)); show(r.idea, G.S.projects.some(x => x.first && x.by === p.id));
  }
  function meter(id, word) {
    const b = bar(), n = el('span', 'need', icon(id, 2), el('span', 'word', word), b.node);
    return { node: n, set(v) { b.set(v / 100); attr(b.node, 'data-level', v < 25 ? 'low' : v < 50 ? 'mid' : 'good'); attr(attr(named(attr(n, 'role', 'meter'), word), 'aria-valuenow', Math.round(v)), 'aria-valuemax', 100); } };
  }
  function peopleView() {
    const sum = NEEDS.map(n => meter(n[2], n[1])), box = el('div', 'families'), goneHead = el('h3', '', 'Remembered'), gone = el('ul', 'gone'), faiths = el('ul', 'faiths');
    const v = { id: 'people', name: 'people', mode: 'people' };
    let shape = '';
    /* One list at a time: everybody, what they believe, and as soon as there are any their groups and countries. {id, word, node, any(), heading(), tell(all)} */
    const lists = [
      { id: 'people', word: 'People', node: el('div', '', el('p', 'dim intro', 'How they are, all together'), el('div', 'needs all', sum.map(m => m.node)), box, goneHead, gone), any: () => true },
      { id: 'faiths', word: 'Faiths', node: faiths, any: () => (G.S.faiths || []).length > 0, heading: () => 'What they believe', tell: () => keep(faiths, (G.S.faiths || []).slice().sort((a, b) => followers(b).length - followers(a).length || a.born - b.born), f => f.id, faithRow, (li, f) => put(li._n, followText(f))) }
    ].concat((UI.lists || []).map(make => make()));
    const modes = choiceRow('Whom to show', lists.map(l => [l.id, l.word]), () => v.mode, m => v.go(m)), bar1 = el('div', 'tools', modes.node);
    v.node = scroller('folk', bar1, lists.map(l => l.node));
    v.go = m => { v.mode = m; v.node.scrollTop = 0; v.tell(true); };
    v.tell = function (all) {
      const S = G.S, c = G.comfort ? G.comfort() : null, on = lists.map(l => !!l.any());
      if (!on[lists.findIndex(l => l.id === v.mode)]) v.mode = 'people';
      show(bar1, on.filter(Boolean).length > 1); modes.tell();
      lists.forEach((l, i) => { show(modes.keys[i], on[i]); show(l.node, l.id === v.mode); });
      const now1 = lists.find(l => l.id === v.mode);
      if (now1.tell) { v.heading = now1.heading(); steady(v.node, () => now1.tell(all)); return; }
      v.heading = plural(S.people.length, 'person', 'people');
      if (c) NEEDS.forEach((n, i) => sum[i].set(c[n[0]] || 0));
      const lost = S.people.filter(stuck), away = ships().filter(q => q.st !== 'docked' && (q.crew || []).length), here = townInView();
      const now = [lost.map(p => p.id), S.people.map(p => p.id + ':' + (p.mate || '') + ':' + (p.town || '') + (p.guest || '')), S.gone.length, towns().map(t => t.id + t.name), here && here.id, away.map(q => q.id + ':' + q.crew.join(' '))].join('|');
      if (all || now !== shape) {
        shape = now;
        const calm1 = people => families(people).map(f => ({ id: f.id, who: f.who.filter(p => lost.indexOf(p) < 0) })).filter(f => f.who.length);
        let list = lost.length ? [{ id: 'stuck', who: lost, title: 'Stuck, and thinking hard' }] : [];
        if (manyTowns() || (here && here.rule)) (UI.bySize && towns().length > 6 ? UI.bySize(towns()) : towns().slice().sort((a, b) => (b === here) - (a === here))).forEach(t => { list = list.concat({ id: 't' + t.id, who: [], town: t }); if (towns().length > 6 && t !== here) return; list = list.concat(calm1(atHome(t)), visitors(t).map(g => Object.assign(g, { who: g.who.filter(p => lost.indexOf(p) < 0) }))); });
        else list = list.concat(calm1(S.people.filter(p => !shipOf(p))));
        away.filter(q => !list.some(g => g.trip === q.id && g.who.length === q.crew.length)).forEach(q => list.push({ id: 's' + q.id, who: q.crew.map(id => G.byId(S.people, id)).filter(p => p && lost.indexOf(p) < 0), title: shipName(q), ship: q }));
        steady(v.node, () => {
          keep(box, list, f => f.id, f => f.town ? el('section', 'town-row', button('person', () => openTown(f.town.id), el('span', 'sign-box', icon(TOWN(), 2)), el('b', 'big-name', f.town.name), el('span', 'dim')))
            : el('section', 'family' + (f.id === 'stuck' ? ' lost' : ''), f.title ? el('h3', '', f.title) : null, el('ul', '')),
            (s, f) => { if (f.town) { paint(s.querySelector('canvas'), (UI.flagOf && UI.flagOf(f.town)) || G.icon(TOWN()), 2); return put(s.firstChild.lastChild, headCount(f.town)); } mark(s, 'alone', f.who.length < 2); keep(s.lastChild, f.who, p => p.id, personRow, (li, p) => { mark(li, 'pair', f.who.some(q => q.mate === p.id)); mark(li, 'young', f.who.some(q => q.id === p.mom || q.id === p.dad)); }); });
          show(goneHead, S.gone.length > 0);
          keep(gone, S.gone.slice().sort((a, b) => b.died - a.died), p => p.id, p => attr(el('li', '', button('late', () => openPerson(p.id), face(p, 1), el('span', '', el('b', '', p.name), ', ' + years(p)))), 'data-row', p.id));
        });
      }
      box.querySelectorAll('li').forEach(li => { const p = G.byId(S.people, Number(li.dataset.row)); if (p) tellPerson(li, p); });
    };
    return v;
  }

  /* What some of them believe. Told plainly; belief and doubt are both fine here. */
  function followers(f) { return G.S.people.filter(p => p.faith && p.faith.id === f.id); }
  function followText(f) { const n = followers(f).length; return n ? plural(n, 'person follows', 'people follow') + ' it now' : 'Nobody follows it now'; }
  function faithRow(f) {
    const n = el('span', 'dim'), li = attr(el('li', '', button('person', () => openFaith(f.id), icon(f.symbol, 2), el('span', 'words', el('b', 'name', G.cap(f.name)), el('span', 'dim', 'Begun by ' + f.founderName + ', ' + when(f.born)), n))), 'data-row', 'faith' + f.id);
    li._n = n;
    return li;
  }
  function riteText(r) {
    const w = r.when || {}, bits = [];
    if (w.every) bits.push('about every ' + w.every + ' days');
    if (typeof w.season === 'number') bits.push('in ' + G.C.SEASONS[w.season].toLowerCase());
    if (w.night) bits.push('after dark');
    return G.cap(r.name) + (bits.length ? ', ' + bits.join(', ') : '') + '.';
  }
  function openFaith(id) {
    const f = G.byId(G.S.faiths || [], id);
    if (!f) return;
    const v = { id: 'faith:' + id, name: f.name, title: cardTitle(G.cap(f.name)) }, more = UI.faithPart ? UI.faithPart(f) : null, who = tiles([], 'small'), count = el('p', 'have'), place = f.place && G.byId(G.S.builds, f.place), split = f.splitFrom && G.byId(G.S.faiths, f.splitFrom);
    v.node = scroller('card', stage([icon(f.symbol, 6, 'thing'), stamp(['Begun ' + when(f.born), 'by ' + f.founderName], 2)], 'night'), v.title, count,
      part('How it began', el('p', '', f.from), split ? el('p', 'dim', 'It grew out of ' + split.name + '.') : null),
      (f.tenets || []).length ? part('What they hold to', el('ul', 'tenets', f.tenets.map(t => el('li', '', icon(f.symbol, 1), el('span', '', t))))) : null,
      f.rite ? part('When they gather', el('p', '', riteText(f.rite))) : null,
      part('Their place', place ? tiles(button('tile wide', () => openPlace(place.id), el('span', 'plinth', scene(pic(buildPicture(place), fit(buildPicture(place), 130, 172, 2)))), el('span', 'name', placeName(place)))) : el('p', 'dim', 'They have no place of their own yet.')),
      more ? more.node : null, part('Who follows it', who));
    v.tell = function () { const list = followers(f); if (more) more.tell(); put(count, followText(f) + '.'); show(who.parentNode, list.length > 0); keep(who, list, p => p.id, p => faceTile(p)); };
    openCard(v);
  }

  /* ---------------------------------------------------------------- the stores */

  const SHELVES = [['Food', it => !!it.food], ['Materials', it => it.kind === 'raw' || it.kind === 'part'], ['Tools', it => it.kind === 'tool'], ['Things', () => true]];
  function storesView() {
    const none = el('p', 'none', 'Nothing put by yet. Whatever they gather or make goes on one shared pile.'), box = el('div', 'stores');
    const v = { id: 'stores', name: 'stores', heading: 'The stores', town: null };
    let seen = {};
    const order = {};
    v.node = scroller('stock', el('p', 'dim intro', 'One pile for everybody. Click a thing to see what it is good for.'), none, box);
    v.tell = function (all) {
      const S = G.S;
      const t = manyTowns() ? townInView() : null, tid = t ? t.id : null;
      v.heading = t ? 'Stores of ' + inText(t.name) : 'The stores';
      if (tid !== v.town) { v.town = tid; seen = {}; all = true; }
      if (all) Object.keys(G.RAW).concat(Object.keys(G.INV), Object.keys(S.custom)).forEach((id, i) => { order[id] = i; });
      let more = all;
      Object.keys(S.stock).concat(UI.outIds ? UI.outIds() : []).forEach(id => { if ((S.stock[id] > 0 || (UI.outWith && UI.outWith(id))) && !seen[id] && G.item(id)) { seen[id] = 1; more = true; } });
      if (more) {                                                                          // a thing that runs out keeps its place, so nothing slides about
        const ids = Object.keys(seen).sort((a, b) => order[a] - order[b]), groups = SHELVES.map((s, i) => ({ id: s[0], ids: ids.filter(id => SHELVES.findIndex(q => q[1](G.item(id))) === i) })).filter(g => g.ids.length);
        steady(v.node, () => keep(box, groups, g => g.id, g => el('section', '', el('h3', '', g.id), el('ul', 'shelf small')), (s, g) => keep(s.lastChild, g.ids, id => id, id => {
          const art = icon(id, 3), n = el('b', 'n'), w = el('span', 'name');
          art.style.marginBottom = -3 * footroom(id) + 'px';
          const out = el('span', 'out-with');                                              // how many of them are in somebody's hands, and whose: js/92-gear-ui.js
          const li = attr(el('li', '', button('thing', () => openItem(id), el('span', 'stand', art), n, w, out)), 'data-row', id);
          li._n = n; li._w = w; li._o = out;
          return li;
        })));
      }
      box.querySelectorAll('li').forEach(li => { const id = li.dataset.row, n = Math.floor(S.stock[id] || 0); rise(li._n, n); put(li._w, name(id, n)); const o = UI.outWith ? UI.outWith(id) : ''; put(li._o, o); mark(li, 'out', n < 1 && !o); });
      show(none, !Object.keys(seen).length);
    };
    return v;
  }

  /* ---------------------------------------------------------------- the story */

  const entryId = new WeakMap();
  let entryNext = 1;
  function keyOfEntry(e) { if (!entryId.has(e)) entryId.set(e, entryNext++); return entryId.get(e); }
  function entryArt(e) {
    const own = UI.entryArt && UI.entryArt(e); if (own) return own;                        // groups, quarrels, idols, countries: js/91-society-ui.js
    const p = e.who && e.who.length ? G.person(e.who[0]) : null, plain = { rule: 'ui_people', law: 'ui_scroll', row: 'ui_question', war: 'ui_war', peace: 'ui_heart', pact: 'ui_scroll', trade: 'ui_box', voyage: 'ui_traveler', leave: 'ui_traveler', discover: 'ui_land', town: 'ui_town', love: 'ui_heart', birth: 'ui_baby', death: 'ui_grave', era: 'ui_star', season: SEASON[G.date(Math.max(0, e.t)).season], feast: 'ui_joy', start: 'ui_people', home: 'ui_center', faith: 'ui_star' };
    if (e.kind === 'idea' && e.what) return pic(ghostArt(e.what, 0), 2);
    if (e.kind === 'woe' && G.WOE) return icon(G.WOE.icon(e.what), 2);
    if (e.kind === 'nature') return icon(e.what === 'honey' || /\b[Bb]ees?\b|swarm/.test(e.text) ? 'ui_bee' : e.what && G.item(e.what) && G.item(e.what).kind === 'raw' ? e.what : 'ui_sprout', 2);          // js/26-nature.js
    if (e.what && G.item(e.what)) return icon(e.what, 2);
    if (e.kind === 'arrive' && !p) return icon('ui_traveler', 2);
    if (e.kind === 'sky') return icon(e.what === 'line' ? 'ui_globe' : sign('ui_' + e.what, /^(wet|rain)$/.test(e.what) ? 'ui_rain' : 'ui_sun'), 2);      // the weather, js/21-climate.js
    if (e.kind === 'voyage' && /sail|ship|water/.test(e.text)) return icon('ui_anchor', 2);
    if (e.kind === 'faith' && !e.what) { const f = (G.S.faiths || []).find(q => e.text.indexOf(q.name) >= 0 || e.text.indexOf(G.cap(q.name)) >= 0); return icon(f ? f.symbol : 'ui_star', 2); }
    if (e.kind === 'peace' && /\b(War|Rising|Quarrel) is over|decides for itself|ready to fight/.test(e.text)) return icon('ui_peace', 2);
    if (e.kind === 'heaven') return icon(G.sky && G.sky.iconOf ? G.sky.iconOf(e) : 'ui_star', 2);
    if (plain[e.kind]) return icon(plain[e.kind], 2);
    return p ? face(p, 2) : icon('ui_scroll', 2);
  }
  function storyRow(e) {
    const what = e.what && known(e.what) ? e.what : null, p = e.who && e.who.length ? G.person(e.who[0]) : null;
    const kids = [el('span', 'mark', entryArt(e)), el('span', 'words', el('span', 'text', e.text), el('span', 'when', 'Day ' + G.date(Math.max(0, e.t)).day))];
    const go = !what && UI.entryGo ? UI.entryGo(e) : null, row = what || go || p ? button('entry', () => what ? openItem(what) : go ? go() : openPerson(p.id), kids) : el('div', 'entry', kids);
    return attr(el('li', (e.big ? 'large' : '') + (e.kind === 'love' ? ' love' : ''), row), 'data-row', keyOfEntry(e));
  }
  /* Two people talking: every line next to the face that said it. A click on a line opens the one who said it. */
  function exchange(talk) {
    return el('div', 'exchange', talk.lines.map(l => {
      const p = G.person(l[0]) || { id: l[0], name: talk.names[l[0] === talk.a ? 0 : 1] };
      return named(button('spoken' + (l[0] === talk.a ? '' : ' answer'), () => openPerson(l[0], { help: true }), face(p, 2), el('span', 'speech', l[1])), p.name + ': ' + l[1]);
    }));
  }
  function talkRow(talk) {
    return attr(el('li', '', el('p', 'talk-head', el('b', '', G.list(talk.names)), el('span', 'when', when(talk.t))), exchange(talk)), 'data-row', keyOfEntry(talk));
  }
  /* One thought in plain words, and under it what came of it. `own`: on the card of the one who thought it. */
  function thoughtRow(t, own) {
    const p = G.person(t.who), then = el('span', 'then'), it = t.what && known(t.what);
    const kids = [el('span', 'mark', icon(t.icon || 'ui_idea', 2)), el('span', 'words', own ? el('span', 'when', when(t.t)) : el('span', 'by', p ? face(p, 1) : null, el('b', '', t.name || (p && p.name) || ''), el('span', 'when', when(t.t))), el('span', 'text', t.text), then)];
    const act = own ? (it ? () => openItem(t.what) : null) : p ? () => openPerson(p.id, { help: true }) : null;
    const li = attr(el('li', '', act ? button('entry', act, kids) : el('div', 'entry', kids)), 'data-row', keyOfEntry(t));
    li._then = then;
    return li;
  }
  function tellThought(li, t) { put(li._then, t.then || ''); show(li._then, !!t.then); }
  function choiceRow(words, list, get, set) {
    const keys = list.map(m => button('choice', () => set(m[0]), m[1]));
    return { keys, node: attr(named(el('div', 'choices', keys), words), 'role', 'group'), tell() { keys.forEach((k, i) => { const on = list[i][0] === get(); mark(k, 'down', on); attr(k, 'aria-pressed', on); }); } };
  }

  /* A town, or a shore somebody was the first to see. A click flies there. */
  function placeRow(p) {
    if (p.until !== undefined && p.how) return el('li', '', button('person', () => UI.ruin && UI.ruin(p.id), el('span', 'sign-box', icon(LAND(), 2)), el('span', 'words', el('b', 'name', p.name), el('span', 'dim', 'Nobody lives there anymore'), el('span', 'when', when(p.until)))));
    const town = p.founded !== undefined, by = town ? (p.founders || []).map(id => (G.person(id) || {}).name).filter(Boolean) : p.by || [], some = by.length > 3 ? by.slice(0, 2).concat(plural(by.length - 2, 'other', 'others')) : by;
    const words = town && p === towns()[0] ? 'Where it all began' : (town ? 'Founded' : 'Found') + (some.length ? ' by ' + G.list(some) : '');
    return el('li', '', button('person', () => flyTo(p, town ? p : null), el('span', 'sign-box', town && UI.flagOf && UI.flagOf(p) ? pic(UI.flagOf(p), 2) : icon(town ? TOWN() : LAND(), 2)), el('span', 'words', el('b', 'name', p.name), el('span', 'dim', words), el('span', 'when', when(town ? p.founded : p.tick)))));
  }

  /* What the chronicle can be narrowed down to: [id, words, kinds of entries]. */
  const THEMES = [
    ['rule', 'Who decides', 'rule law'], ['side', 'Groups', 'side'], ['feud', 'Quarrels', 'grudge feud'], ['moral', 'Right and wrong', 'moral'], ['faith', 'Faiths and idols', 'faith idol'], ['make', 'What they make', 'idea new era learn lost'],
    ['war', 'War and peace', 'row war peace pact'], ['realm', 'Towns, countries', 'town realm bloc'], ['life', 'Love and farewells', 'start love birth arrive death'], ['road', 'Journeys, trade', 'voyage discover trade']];
  THEMES.push(['deal', 'Work and deals', 'deal']); THEMES.push(['leave', 'Who leaves, and why', 'leave town']);
  /* Does this name stand in a sentence? "The Garden" is not every garden. */
  function mentions(text, name) {
    const plain = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return cached('named:' + name, () => new RegExp('(^|[^A-Za-z])' + (/^the /i.test(name) ? '[Tt]' + plain(name.slice(1)) : plain(name)) + '(?![A-Za-z])')).test(text);
  }
  /* Is this entry about a town, or about somebody who lives there? */
  function aboutTown(e, t) { return mentions(e.text, t.name) || (e.who || []).some(id => (G.person(id) || {}).town === t.id); }

  function storyView() {
    const years = el('div', 'years'), voices = el('ul', 'voices'), minds = el('ul', 'minds'), places = el('ul', 'places'), none = el('p', 'none'), more = button('quiet-key', () => { limit += 150; v.tell(true); }, 'Show what came before');
    const who = named(el('select', 'who-pick'), 'Whose thoughts to show'), modes = choiceRow('What to read', [['story', 'Story'], ['voices', 'Voices'], ['thoughts', 'Thoughts'], ['places', 'Places']], () => v.mode, m => v.go(m));
    const v = { id: 'story', name: 'the story', mode: recall('story') || 'story', who: '', theme: '', where: '' };
    let limit = 120, seen = '', at = 0, names = '';
    const again = () => { v.theme = theme.value; v.where = where.value; limit = 120; v.node.scrollTop = 0; v.tell(true); }, theme = pickOne('What to read about', again), where = pickOne('Which town to read about', again), picks = el('div', 'picks', theme, where);
    who.id = 'whose-thoughts';
    who.addEventListener('change', () => { v.who = who.value; v.node.scrollTop = 0; v.tell(true); });
    v.node = scroller('tale', el('div', 'tools', modes.node, who), picks, none, years, voices, minds, places, more);
    v.go = function (mode, person) {
      v.mode = mode; remember('story', mode); limit = 120; if (person !== undefined) v.who = String(person || '');
      v.node.scrollTop = 0; v.tell(true);
    };
    v.tell = function (all) {
      const wide = manyTowns() || (G.S.lands || []).length > 0;
      if (v.mode === 'places' && !wide) v.mode = 'story';
      show(modes.keys[3], wide);
      const S = G.S, now = performance.now(), src = v.mode === 'places' ? towns().concat(S.ruins || [], (S.lands || []).slice().sort((a, b) => b.tick - a.tick)) : v.mode === 'voices' ? S.talks || [] : v.mode === 'thoughts' ? S.thoughts || [] : S.log, end = src[src.length - 1];
      const key = [v.mode, src.length, end ? keyOfEntry(end) : 0, wide, v.theme, v.where].join();
      if (!all && (now < at || (key === seen && v.mode !== 'thoughts'))) return;
      seen = key; at = now + (fast() ? 1500 : 700);
      modes.tell(); show(years, v.mode === 'story'); show(voices, v.mode === 'voices'); show(minds, v.mode === 'thoughts'); show(who, v.mode === 'thoughts'); show(places, v.mode === 'places');
      v.heading = (v.mode === 'voices' ? 'What they say' : v.mode === 'thoughts' ? 'What they think' : v.mode === 'places' ? 'Places' : 'The story so far');
      let count = src.length;
      const has = {}; if (v.mode === 'story') S.log.forEach(e => { has[e.kind] = 1; });
      const some1 = THEMES.filter(q => q[2].split(' ').some(k => has[k]));
      show(picks, v.mode === 'story' && some1.length > 2); show(where, manyTowns());
      if (v.mode === 'story') {
        const byYear = [], kinds = (some1.find(q => q[0] === v.theme) || [])[2], t = towns().find(q => String(q.id) === v.where);
        fillPick(theme, [['', 'Everything']].concat(some1), kinds ? v.theme : ''); if (manyTowns()) fillPick(where, [['', 'Everywhere']].concat(byName(towns()).map(q => [q.id, q.name])), t ? v.where : '');
        const list = kinds || t ? src.filter(e => (!kinds || kinds.split(' ').indexOf(e.kind) >= 0) && (!t || aboutTown(e, t))) : src;
        count = list.length;
        list.slice(-limit).reverse().forEach(e => { const y = G.date(Math.max(0, e.t)).year, g = byYear[byYear.length - 1]; if (g && g.year === y) g.list.push(e); else byYear.push({ year: y, list: [e] }); });
        steady(v.node, () => keep(years, byYear, g => g.year, g => el('section', '', el('h3', 'year', 'Year ' + g.year), el('ul', '')), (s, g) => keep(s.lastChild, g.list, keyOfEntry, storyRow)));
      } else if (v.mode === 'places') keep(places, src, keyOfEntry, placeRow);
      else if (v.mode === 'voices') steady(v.node, () => keep(voices, src.slice().reverse(), keyOfEntry, talkRow));
      else {
        const list = v.who ? src.filter(t => String(t.who) === v.who) : src, people = new Map();
        count = list.length;
        src.forEach(t => { if (!people.has(t.who)) people.set(t.who, t.name); });
        if (v.who && !people.has(Number(v.who))) { const p = G.person(Number(v.who)); people.set(Number(v.who), p ? p.name : 'Nobody'); }
        const order = Array.from(people.entries()).sort((a, b) => String(a[1]).localeCompare(String(b[1]))), nk = order.map(q => q[0]).join();
        if (nk !== names && doc.activeElement !== who) { names = nk; swap(who, [['', 'Everyone']].concat(order).map(q => { const o = el('option', '', q[1]); o.value = q[0]; return o; })); who.value = v.who; }
        if (who.value !== v.who && doc.activeElement !== who) who.value = v.who;
        steady(v.node, () => keep(minds, list.slice(-Math.round(limit / 2)).reverse(), keyOfEntry, t => thoughtRow(t), tellThought));
      }
      const some = v.mode === 'story' ? limit < count : v.mode === 'thoughts' && Math.round(limit / 2) < count;
      show(more, some);
      if (v.mode === 'story' && G.yearName) Array.prototype.forEach.call(years.children, s => { const y = /\d+/.exec(s.firstChild.textContent)[0], n = G.yearName(+y); if (n) put(s.firstChild, 'Year ' + y + ', ' + n); });      // a year in which something stood in the sky has a name
      put(none, count ? '' : v.mode === 'voices' ? 'Nobody has had much to say yet.' : v.mode === 'story' ? 'Nothing like that has been written down yet.' : 'No thoughts written down yet.'); show(none, !count);
    };
    return v;
  }

  /* ================================================================ cards: small pieces they share */

  function part(title, ...kids) { return el('section', 'part', title ? el('h3', '', title) : null, kids); }
  /* The few names that are wider than a small tile, with a place where they may be folded. */
  function fold(s) { return s.replace(/^(Refrig|Smart|Watch)(?=erator|phone|tower)/, '$1\u00AD'); }
  /* One thing as a picture with its name below. A click opens its own card. */
  function tile(id, opt) {
    opt = opt || {};
    return button('tile' + (opt.cls ? ' ' + opt.cls : ''), () => openItem(id), el('span', 'plinth', icon(id, opt.scale || 3), opt.n > 1 ? el('b', 'n', opt.n) : null),
      el('span', 'name', opt.words || fold(name(id, opt.n))), opt.when !== undefined ? el('span', 'when', when(opt.when)) : null);
  }
  function faceTile(p, words) {
    const n = p.name.length > 11 ? p.name.split(' ')[0] : p.name, b = button('tile who' + (p.died ? ' late' : ''), () => openPerson(p.id), face(p, 2), el('span', 'name', n), words ? el('span', 'dim', words) : null);
    return n === p.name ? b : named(b, p.name);
  }
  function tiles(kids, cls) { return el('div', 'tiles' + (cls ? ' ' + cls : ''), kids); }
  /* What somebody thinks, in a bubble next to their face. */
  function thought(p, text) {
    const words = el('p', 'bubble', text ? '\u201c' + text + '\u201d' : '');
    return { node: el('div', 'thought' + (p ? '' : ' from-photo'), p ? face(p, 2) : null, words), set(t) { put(words, t ? '\u201c' + t + '\u201d' : ''); } };
  }
  function cardTitle(words) { return attr(el('h2', 'title' + (/\S{11}/.test(words) ? ' long-word' : ''), words), 'tabindex', '-1'); }
  function stage(kids, tone) {
    const out = kids[0] && kids[0].classList && kids[0].classList.contains('view'); if (out) return el('div', 'stage outdoors', kids);
    return el('div', 'stage' + (tone ? ' in-the-dark' : ''), pic(G._.uiArt.rays(150, 78, 75, 30, tone === 'night' ? 'kII5' : 'I554', { n: 13, glow: 26, ms: 170 }), 3, 'rays'), kids);
  }
  /* Whatever stands outdoors is shown outdoors: on a meadow of the season, or on the water. As large as it goes: houses twice as large as they are, towers too, small things up to four times. */
  function scene(art, water) { const n = el('span', 'view', art); n.style.setProperty('--view', 'var(--b-view' + (water ? 4 : G.date().season) + ')'); return n; }
  function large(src, most) { return fit(src, 310, src.height > 95 ? 256 : 190, most || 4); }
  /* The card of a town, and everything else about living together, is in js/91-society-ui.js. */
  function openTown(id, page) { if (UI.town) UI.town(id, page); }
  /* To where a war band is: on its way, or in the town it fights over. */
  function lookAt(trip) {
    if (!trip) return; const t = towns().find(q => q.id === trip.to), o = t && G.P.originOf(t.id), on = trip.why === 'war' && (trip.crew || []).map(id => G.byId(G.S.people, id)).filter(p => p && !p.at);
    if (on && on.length && G.view.flyTo && !(trip.fight && !trip.fight.step && !trip.fight.over)) {          // there they are, on foot in one town or the other: at the stores, on the way in, on the way out
      const p = on[on.length >> 1], q = G.P.originOf(p.town); if (G.focusTown) G.focusTown(p.town); if (panel.follow) follow(null); G.view.flyTo(q.x + p.x, q.y + p.y); return;
    }
    if (trip.st === 'stay' && t) { if (G.focusTown) G.focusTown(t.id); if (panel.follow) follow(null); if (G.view.flyTo) G.view.flyTo(o.x + trip.exit.x + 0.5 + (t.camp.x - trip.exit.x) * 0.3, o.y + trip.exit.y + 0.5 + (t.camp.y - trip.exit.y) * 0.3); } else if (G.byId(ships(), trip.id)) openShip(trip.id);
  }

  /* ================================================================ the card of an invention */

  function openItem(id) {
    if (!G.item(id)) return;
    openCard(G.RAW[id] ? rawCard(id) : itemCard(id));
  }
  /* The recipe as a picture sentence: these parts, shaped with this tool, at this place, make this. */
  function sentence(it) {
    const clause = (word, kids, cls) => el('div', 'clause' + (cls ? ' ' + cls : ''), el('span', 'link', word), tiles(kids)), kids = [];
    const uses = partsOf(it);
    if (uses.length) kids.push(clause('Made from', uses.map(q => tile(q.id, { n: q.n, words: q.words }))));
    if ((it.with || []).length) kids.push(clause('Shaped with', it.with.map(id => tile(id))));
    if (it.at) kids.push(clause('Made at', [tile(it.at)]));
    kids.push(el('div', 'clause result', el('span', 'link', it.makes > 1 ? 'Makes ' + it.makes : 'Makes'),
      tiles([pic(arrowArt('right', 'b'), 3, 'arrow'), el('span', 'tile', el('span', 'plinth', icon(it.id, 3), it.makes > 1 ? el('b', 'n', it.makes) : null), el('span', 'name', it.name))])));
    return el('div', 'recipe', kids);
  }
  function itemCard(id) {
    const it = G.item(id), k = known(id), by = maker(id), from = originIcon(id), title = cardTitle(it.name);
    const v = { id: 'item:' + id, name: it.name, title }, have = el('p', 'have'), led = tiles([], 'small'), ledNone = el('p', 'dim', 'Nothing has grown from it yet.'), show1 = button('quiet-key', () => showStanding(id), icon('ui_center', 1), 'Show me where');
    const way = k ? wayTo(id) : [], knowers = k && UI.knowPart ? UI.knowPart(id) : null;                       // who knows it, and where it was thought of again
    v.node = scroller('card item',
      stage([k ? icon(id, 6, 'thing') : pic(ghostArt(id, 0), 6, 'thing'), k ? stamp(['Invented ' + when(k.tick), 'by ' + k.byName], 2) : el('span', 'unmade', 'Nobody has made one yet')]),
      title, el('p', 'dim', eraName(it.era)),
      from ? el('p', 'origin', icon(from, 1), originText(id)) : it.war ? el('p', 'origin', icon('ui_war', 1), 'Nobody needed one before there was a war.') : null,
      it.spark ? thought(by, it.spark).node : null,
      part('', sentence(it)),
      (it.needs || []).length ? part('Learned from', tiles(it.needs.map(x => tile(x, { scale: 2 })), 'small')) : null,
      part('What it does', el('p', '', doesText(it)), have, show1),
      k ? part('Led to', led, ledNone) : null,
      knowers ? knowers.node : null,
      way.length > 2 ? part('The way here', el('p', 'dim', 'From ' + an(way[0]) + ' to ' + an(id) + ' in ' + (way.length - 1) + ' steps.'), wayRow(way)) : null,
      it.how || it.when ? el('section', 'part world', el('h3', '', 'In our world'), it.how ? el('p', '', it.how) : null, it.when ? el('p', 'dim', G.cap(it.when) + (/[.!?]$/.test(it.when) ? '' : '.')) : null) : null);
    v.tell = function (all) {
      put(have, k ? haveText(id) : ''); show(show1, isPlace(it) && standing(id).length > 0); if (knowers) knowers.tell(all);
      if (!all || !k) return;
      const next = ledTo(id);
      keep(led, next, x => x, x => tile(x, { scale: 2 }));
      show(led, next.length > 0); show(ledNone, !next.length);
    };
    return v;
  }
  function wayRow(way) {
    return el('ol', 'way', way.map((id, i) => el('li', '', i ? pic(arrowArt('right'), 1, 'arrow') : null, i < way.length - 1
      ? named(Object.assign(button('step', () => openItem(id), icon(id, 2)), { title: name(id) }), name(id)) : named(attr(el('span', 'step here', icon(id, 2)), 'role', 'img'), name(id)))));
  }
  let shownNext = 0;
  function showStanding(id) {                                                              // goes to the next one with every click
    const list = standing(id), b = list[shownNext++ % list.length];
    if (b && G.view && G.view.goTo) { G.view.goTo(b.x + b.w / 2, b.y + b.h / 2, { ms: 500 }); if (G.view.select) G.view.select({ type: 'build', id: b.id }); }
  }

  /* Something from nature: where it is found and what it is good for. */
  function rawCard(id) {
    const it = G.item(id), title = cardTitle(it.name), found = G.S.found && G.S.found[id], have = el('p', 'have'), used = tiles([], 'small'), none = el('p', 'dim', 'They have not found a use for it yet.');
    const v = { id: 'item:' + id, name: it.name, title };
    const from = [];
    Object.keys(G.NODE).forEach(k => { const g = G.NODE[k].gives[id]; if (g) from.push([nodePicture(k), G.NODE[k].name, g.role]); });
    Object.keys(G.GAME).forEach(a => { if (G.GAME[a][id]) from.push([G._.animalArt(a), BEAST[a], 'hunt']); });
    if (id === 'wool' || id === 'milk') from.push([G.icon('pen'), 'Animal pen', null]);
    if (id === 'ash') from.push([G.icon('campfire'), 'Campfire', null]);
    const role = from.length && from.every(f => f[2] === from[0][2]) ? from[0][2] : null;
    v.node = scroller('card item',
      stage([icon(id, 6, 'thing'), found ? stamp(['First found ' + when(found.tick), 'by ' + found.byName], 2) : null]),
      title, el('p', 'dim', 'From nature'), have,
      part('Where it is found', el('div', 'tiles small', from.map(f => el('span', 'tile spot', el('span', 'plinth', pic(f[0], fit(f[0], 60, 60, 3))), el('span', 'name', f[1])))),
        role ? el('p', 'dim', 'They need ' + ROLE[role] + ' to get it.') : null),
      part('What they make with it', used, none));
    v.tell = function (all) {
      put(have, haveText(id));
      if (!all) return;
      const list = ledTo(id);
      keep(used, list, x => x, x => tile(x, { scale: 2 }));
      show(used, list.length > 0); show(none, !list.length);
    };
    return v;
  }
  function nodePicture(k) { return G._.nodeArt(k, { season: k === 'pine' ? 0 : 1, v: 0.4, full: 1 }); }

  /* ================================================================ Claude's help for somebody who is stuck, and notes that become dreams */

  function claudeOn() { const c = G.claude; return !!(c && c.state && c.enabled && c.enabled() && c.state.sample !== 'none' && c.state.sample !== 'declined'); }
  function canHelp() { return claudeOn() && !!G.claude.help; }
  const helped = new Map();                                                                // ask id -> 'sent' or 'failed'
  function helpNow(ask) {
    if (!ask || ask.answer || !canHelp() || (G.claude.state.helping !== null && G.claude.state.helping !== undefined)) return;
    helped.set(ask.id, 'sent');
    let r;
    try { r = G.claude.help(ask); } catch (e) { r = Promise.reject(e); }
    const done = () => { helped.set(ask.id, 'failed'); tellView(); };                       // an answer, if one came, is on the ask itself
    Promise.resolve(r).then(done, done);
    tellView();
  }
  function working() { return el('span', 'working', icon('ui_claude', 2), el('span', 'dots', el('i'), el('i'), el('i'))); }

  function askPart(p) {
    let ask = null, state = '';
    const box = el('section', 'part ask');
    return { node: show(box, false), tell() {
      const now = askOf(p);
      if (now) ask = now; else if (ask && !ask.answer) ask = null;                         // somebody found a way after all
      show(box, !!ask);
      if (!ask) return;
      const helping = G.claude && G.claude.state ? G.claude.state.helping : null, busy = helping !== null && helping !== undefined;
      const s = ask.answer ? 'done:' + ask.answer : helping === ask.id ? 'working' : !canHelp() ? 'alone' : busy ? 'wait' : helped.get(ask.id) === 'failed' ? 'failed' : 'offer';
      if (s === state) return;
      state = s;
      const need = el('p', 'need-text', icon('ui_question', 2), el('span', '', ask.text)), again = words => button('quiet-key', () => helpNow(ask), icon('ui_claude', 1), words);
      if (ask.answer && G.item(ask.answer)) {
        swap(box, el('h3', '', 'Claude made this for ' + p.name), tile(ask.answer, { cls: 'gift', scale: 4 }));
      } else if (s === 'working') swap(box, need, el('p', 'busy', working(), 'Claude is making something for ' + p.name));
      else if (s === 'wait') swap(box, need, el('p', 'dim', 'Claude is making something for somebody else first.'));
      else if (s === 'failed') swap(box, need, el('p', 'busy', G.claude.state.sample === 'resting' ? 'Claude has reached your plan\u2019s limit for now.' : 'That did not work this time.', again('Try again')));
      else if (s === 'offer') swap(box, need, el('p', 'busy', again('Ask Claude to help')));
      else swap(box, need, el('p', 'dim', p.name + ' keeps turning it over.'));
    } };
  }

  function dreamOf(p, saw) {
    const s = String(saw || '').trim().replace(/[.\s]+$/, '');
    if (!s) return p.name + ' slept deeply and dreamed of nothing ' + she(p).she + ' could name.';
    return (s.indexOf(p.name) === 0 ? s : p.name + ' dreamed ' + (/^(of|that|about) /i.test(s) ? lower(s) : 'of ' + lower(s))) + '.';
  }
  /* What they want to build since a certain night: in whose words, what stands in its way, how far it is. */
  function wishPart(p) {
    const box = el('section', 'part wish'), line = el('p', 'dim'), pile = bar('now'); let key = '';
    return { node: show(box, false), tell() {
      const w = G.workCard && !p.died ? G.workCard(p) : null; show(box, !!w); if (!w) return;
      const k = [w.id, w.name, w.state === 'done', w.state === 'given up'].join('|');
      if (k !== key) { key = k; swap(box, el('h3', '', w.state === 'done' ? 'Has built' : w.state === 'given up' ? 'Wanted to build' : 'Wants to build'), el('div', 'need-text', pic(G.icon(w.icon), 3), el('div', '', el('b', 'name', G.cap(w.name)), line, pile.node)), el('p', 'dim', w.own ? '\u201c' + w.say + '\u201d' : w.from + ' began it.')); }
      put(line, w.line + (w.share !== null && w.pieces > 2 && w.state === 'building' ? ' ' + plural(Math.ceil(w.left), 'piece', 'pieces') + ' to go.' : '')); show(pile.node, w.state === 'building'); pile.set(w.share || 0);
    } };
  }
  function dreamPart(p) {
    const cause = el('p', 'cause'), box = el('section', 'part night'), out = el('div', 'dream'), left = el('span', 'left'), weight = el('p', 'dim'), input = el('input'), send = button('main small', () => {}, 'Send');
    const id = 'whisper-' + p.id, form = el('form', '', attr(el('label', '', 'Whisper something into ' + p.name + (/s$/.test(p.name) ? '\u2019' : '\u2019s') + ' dreams'), 'for', id), weight, el('div', 'say', input, send), left);
    const ideas = el('div', 'whisper-ideas'), past = el('ul', 'whispers'); let offered = '';
    input.id = id; input.type = 'text'; input.maxLength = 140; input.autocomplete = 'off'; input.placeholder = G.workOf && p.id % 2 ? 'Build a wall around the town' : 'What if a log carried you?';
    const hint = G.hintOf ? 'Say it in plain words, one thing at a time.' : ''; put(left, hint);
    send.type = 'submit';
    input.addEventListener('input', () => { const n = 140 - input.value.length; put(left, n < 40 ? plural(n, 'letter left', 'letters left') : n === 140 ? hint : ''); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const text = input.value.replace(/\s+/g, ' ').trim();
      if (!text) return input.focus();
      G.sendDream(p, text);
      if (claudeOn() && G.claude.interpret) { try { Promise.resolve(G.claude.interpret(p, text)).catch(() => {}); } catch (err) { /* their own reading of the note stands */ } }
      input.value = ''; put(left, hint);
      tellView();
    });
    form.append(ideas); add(box, [el('span', 'stars'), out, show(cause, false), form, show(past, false)]);
    /* Something that would fit them today, for those who do not know what to say; and what became of the last ones. */
    function offer() {
      const l = G.hintIdeas && G.stage(p) !== 'baby' && G.playing !== false ? quietly(() => G.hintIdeas(p)) || [] : [], k = l.join('|'); if (k === offered) return; offered = k;
      swap(ideas, l.length ? el('span', 'dim', 'For example') : null, l.map(s => button('idea-key', () => { input.value = s; input.dispatchEvent(new Event('input')); input.focus(); }, s)));
    }
    function quietly(fn) { const r = G.S.rng; try { return fn(); } catch (e) { return null; } finally { G.S.rng = r; } }
    function before() { const l = (p.whispers || []).filter(q => !p.dream || q.t !== p.dream.sent || p.dream.state === 'dreamt').slice(0, -1).reverse().slice(0, 3); show(past, l.length > 0); swap(past, l.map(q => el('li', q.st === 'no' ? 'no' : '', el('b', '', '\u201c' + q.text + '\u201d'), ' ', q.did))); }
    let state = '';
    return { node: box, tell() {
      const w = G.causeWords ? G.causeWords(p) : null; show(cause, !!w); put(cause, w ? w.text : '');
      const d = p.dream, on = !!G.sendDream && G.stage(p) !== 'baby', s = !d ? 'none' : [d.sent, d.state, d.saw, d.became, d.reply, d.did, d.st].join('|'); if (on) { offer(); put(weight, G._.swayWords ? G._.swayWords(p) : ''); }
      show(box, on);
      if (!on || s === state) return;
      const typing = doc.activeElement === input;
      state = s;
      const said = d ? el('p', 'note-text', '\u201c' + d.text + '\u201d') : null;
      show(out, !!d); show(form, !d || d.state === 'dreamt'); before();
      if (!d) return;
      if (d.state === 'waiting') swap(out, el('p', 'moon', icon('ui_moon', 2), 'It comes with the next rest'), said);
      else if (d.state === 'dreaming') swap(out, el('p', 'moon now', icon('ui_sleep', 2), 'Dreaming now'), said);
      else {
        const it = d.became && G.item(d.became);
        swap(out, said, el('p', 'saw', dreamOf(p, d.saw)), d.reply ? el('p', 'reply', d.reply) : null, d.did ? el('p', 'did ' + (d.st || ''), pic(G.icon({ done: 'ui_star', now: 'ui_star', no: 'ui_question' }[d.st] || 'ui_moon'), 1), el('span', '', d.did)) : null, it ? button('became', () => openItem(d.became), icon(d.became, 2), el('span', '', 'And ' + she(p).she + ' woke with an idea: ' + an(d.became) + '.')) : null);
      }
      if (typing && !form.hidden) input.focus({ preventScroll: true });
    } };
  }

  /* ================================================================ how somebody thinks: their own small network at work */

  const WANT = { carry: 'Full arms', food: 'Hunger', warmth: 'Cold', rest: 'Poor sleep', gather: 'Slow gathering', craft: 'Slow making', joy: 'Boredom', health: 'Sickness', learn: 'Questions', wonder: 'Wonder', store: 'Spoiled food', safe: 'Fear', travel: 'Long walks', love: 'Missing someone', water: 'Thirst', company: 'Loneliness' };
  const MIND = { w: 64, h: 105, cells: 10, up: ['K', 'p', 'q', 's', 'x'], down: ['K', 'l', 'm', 'n', 'o'] };
  function glow(v) { return (v >= 0 ? MIND.up : MIND.down)[Math.min(4, Math.round(Math.abs(v) * 4.4))]; }
  function drawMind(canvas, m, step) {
    const W = MIND.w, H = MIND.h, px = new G.Px(W, H), ins = m.inputs.slice(0, 5), outs = m.ideas.slice(0, 3), cx = W >> 1;
    const yIn = i => Math.round((i + 0.5) * H / 5), yOut = i => Math.round((i + 0.5) * H / 3), N = Math.max(MIND.cells, m.cells.length), many = m.cells.length > 20, rows = Math.ceil(m.cells.length / 3), yCell = i => many ? Math.round((Math.floor(i / 3) + (i % 3 === 1 ? 0.7 : 0.32)) * H / rows) : Math.round((i + 0.5) * H / N), xCell = i => many ? cx + (i % 3 - 1) * 8 : cx, lines = [];          // a large mind stands in three rows, like seeds
    m.cells.forEach((c, j) => {
      ins.forEach((q, i) => lines.push([0, yIn(i), xCell(j) - (many ? 2 : 4), yCell(j), Math.abs(c) * q.value, c, i * 10 + j]));
      outs.forEach((q, i) => lines.push([xCell(j) + (many ? 2 : 4), yCell(j), W - 1, yOut(i), Math.abs(c) * q.score, c, 60 + i * 10 + j]));
    });
    lines.sort((a, b) => a[4] - b[4]); if (many) lines.splice(0, lines.length - 90);                      // only what matters most, or one would see nothing at all
    lines.forEach(l => px.line(l[0], l[1], l[2], l[3], l[4] > 0.42 ? (l[5] >= 0 ? 'q' : 'm') : l[4] > 0.16 ? (l[5] >= 0 ? 'p' : 'l') : 'K'));
    lines.filter(l => l[4] > 0.2).forEach(l => {                                           // sparks run along the lines that matter
      const t = (step / 16 + G.hash(l[6], 1, 3)) % 1.6;
      if (t < 1) px.set(l[0] + (l[2] - l[0]) * t, l[1] + (l[3] - l[1]) * t, l[5] >= 0 ? 'x' : 'O');
    });
    m.cells.forEach((c, j) => {
      const y = yCell(j) - 3, g = glow(c); if (many) { px.rect(xCell(j) - 2, y + 1, 5, 5, 'k').rect(xCell(j) - 1, y + 2, 3, 3, g); if (Math.abs(c) > 0.5) px.set(xCell(j) - 1, y + 2, 'w'); return; }
      px.rect(cx - 4, y - 1, 9, 9, 'k').rect(cx - 3, y, 7, 7, g);
      if (Math.abs(c) > 0.35) px.rect(cx - 2, y + 1, 2, 2, Math.abs(c) > 0.7 ? 'w' : c >= 0 ? 'S' : 'O');
    });
    const x = canvas.getContext('2d');
    x.clearRect(0, 0, W, H); x.drawImage(px.canvas(), 0, 0);
  }
  function mindPart(p) {
    const canvas = attr(paint(el('canvas', 'px'), new G.Px(MIND.w, MIND.h).canvas(), 2), 'aria-hidden', 'true'), ins = el('ul', 'ins'), outs = el('ul', 'outs'), line = el('p', 'mind-line'), w = she(p), says = el('p', 'dim'), capCells = el('span', 'cap', 'Cells'), heart = el('p', 'mind-line');
    const box = part('How ' + p.name + ' thinks', says,
      el('div', 'mind', el('span', 'cap', 'On ' + w.her + ' mind'), capCells, el('span', 'cap', 'Leaning toward'), ins, canvas, outs), line, show(heart, false));
    let m = null;
    for (let i = 0; i < 5; i++) { const r = el('li', '', pic(G.icon('ui_idea'), 2), el('span', '')); ins.append(r); }
    for (let i = 0; i < 3; i++) { const b = bar('now'), r = el('li', '', pic(G.icon('ui_idea'), 2), el('span', 'words', el('span', 'name'), b.node)); r._bar = b; outs.append(r); }
    const tell = every(500, () => {
      try { m = G.mind ? G.mind(p) : null; } catch (e) { m = null; }
      show(box, !!m && (m.inputs || []).length > 0);
      if (!m || box.hidden) return;
      const NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen'], cn = NUMBER[(m.cells || []).length] || String((m.cells || []).length);
      put(says, 'What wears on ' + w.them + ' lights up ' + cn + ' small cells, and they light up ideas.'); put(capCells, G.cap(cn) + ' cells');
      const L = G.learnedOf ? G.learnedOf(p) : null, end = q => G.IDEALS[q.k][q.dir > 0 ? 0 : 1].text, low = s => s.charAt(0).toLowerCase() + s.slice(1); show(heart, !!L);
      if (L) put(heart, 'About living with others, ' + w.she + ' has learned from ' + (L.judged === 1 ? 'one thing' : L.judged + ' things') + ' that happened: ' + (Math.abs(L.likes.n) < 0.012 && Math.abs(L.mistrusts.n) < 0.012 ? 'nothing has made up ' + w.her + ' mind yet.' : 'to trust “' + low(end(L.likes)) + '”, and to be careful with “' + low(end(L.mistrusts)) + '”.'));
      m = { inputs: m.inputs || [], cells: m.cells || [], ideas: m.ideas || [], lessons: m.lessons || 0, from: m.from || [], leans: m.leans || [] }; if (!G.game || !G.game.speed) drawMind(canvas, m, 0);          // nothing moves while the world stands still, but one can look
      Array.prototype.forEach.call(ins.children, (r, i) => {
        const q = m.inputs[i];
        mark(r, 'off', !q); if (!q) return;
        paint(r.firstChild, G.icon(q.icon || 'ui_idea'), 2); put(r.lastChild, WANT[q.want] || G.cap(q.want));
        attr(r, 'data-glow', q.value > 0.66 ? 3 : q.value > 0.4 ? 2 : q.value > 0.18 ? 1 : 0);
      });
      Array.prototype.forEach.call(outs.children, (r, i) => {
        const q = m.ideas[i];
        mark(r, 'off', !q); if (!q) return;
        paint(r.firstChild, G.icon(q.id), 2); put(r.lastChild.firstChild, q.name || name(q.id)); r._bar.set(q.score);
      });
      put(line, [m.lessons ? 'Learned from ' + plural(m.lessons, 'idea', 'ideas') + ' so far.' : 'Has not seen an idea through yet.', m.from.length ? 'Mind from ' + G.list(m.from) + '.' : '', m.leans.length ? 'Leans toward ' + G.list(m.leans) + '.' : ''].filter(Boolean).join(' '));
    });
    return { node: show(box, false), tell, draw(step) { if (m && !box.hidden) drawMind(canvas, m, calm.matches ? 0 : step); } };
  }

  /* ================================================================ the card of a person */

  function openPerson(id, opt) {
    const p = G.person(id);
    if (!p) return;
    openCard(p.died ? lateCard(p) : personCard(p)); if (p.died) goWhere(p);
    if (opt && opt.help && !p.died) helpNow(askOf(p));                                      // in the player's own click, never by itself
  }
  function row(word, art) {                                                                // a word and a bar
    const b = bar(), n = attr(named(attr(el('span', 'need', art || null, el('span', 'word', word), b.node), 'role', 'meter'), word), 'aria-valuemax', 100);
    return { node: n, set(v, level) { b.set(v / 100); if (level) attr(b.node, 'data-level', v < 25 ? 'low' : v < 50 ? 'mid' : 'good'); attr(n, 'aria-valuenow', Math.round(v)); } };
  }
  /* When somebody came to live here: at the start, at birth, or on the day they followed the smoke. */
  function cameAt(p) {
    if (p.from === 'garden') return 0;
    if (p.from === 'born') return Math.max(0, p.born);
    if (p.came !== undefined) return p.came;
    const e = G.S.log.find(q => q.kind === 'arrive' && (q.who || []).indexOf(p.id) >= 0);
    return e ? e.t : null;
  }
  function lifeText(p) {
    const w = she(p), at = cameAt(p), n = at === null ? 0 : Math.floor(G.since(at)), stay = n < 1 ? 'less than a year' : plural(n, 'year', 'years');
    if (at === null) return G.cap(w.she) + ' came from far away and stayed.';
    const d = G.date(at), day = ' in year ' + d.year + ', on day ' + d.day + '. ';
    return (p.from === 'garden' ? 'Woke in the garden' : p.from === 'traveler' ? 'Came from far away' : 'Born here') + day + G.cap(w.she) + ' has lived here for ' + stay + '.';
  }
  function kinPart(p) {
    const k = G.kin ? G.kin(p) : null, box = el('div', 'kin'), rows = [];
    if (!k) return null;
    const line = (word, who) => { who = (who || []).filter(Boolean); if (who.length) rows.push(el('div', 'kin-row', el('span', 'dim', word), tiles(who.map(q => faceTile(q)), 'small'))); };
    line(k.partner && k.partner.died ? 'Was with' : 'With', [k.partner]);
    line('Children', k.children); line('Parents', k.parents); line('Twin', k.siblings.filter(q => q.id === p.twin)); line('Brothers and sisters', k.siblings.filter(q => q.id !== p.twin)); line('Grandchildren', k.grandchildren); line('Grandparents', k.grandparents);
    return rows.length ? part('Family', add(box, rows)) : null;
  }
  function madePart(p) {
    const list = (p.made || []).filter(known).sort((a, b) => known(b).tick - known(a).tick);
    return list.length ? part('First to invent', tiles(list.map(id => tile(id, { scale: 3, when: known(id).tick })), 'dated')) : null;
  }
  /* What somebody lives for, how far they are, where it came from, and what became of what they wanted before: js/49-goals.js. */
  function goalPart(p) {
    const head = el('p', 'belief'), b = bar('now'), far = el('p', ''), how = el('p', 'dim'), since = el('p', 'dim'), past = el('ul', 'laws'), before = el('p', 'dim', 'And before that:'), box = part('Lives for', head, b.node, far, how, since, before, past);
    return { node: show(box, false), tell: every(1500, () => {
      const g = G.goalOf ? G.goalOf(p) : null, key = g ? g.icon + g.words : ''; show(box, !!g); if (!g) return;
      if (head._key !== key) { head._key = key; swap(head, icon(g.icon, 2), el('span', 'doing', g.words ? G.cap(g.words) : 'Not sure at the moment')); }
      b.set(g.n); show(b.node, !!g.words && !g.done); put(far, g.far); show(far, !!g.far); put(how, g.how); show(how, !!g.how);
      put(since, g.since === null ? '' : (g.done ? 'Had wanted it since ' : 'Since ') + 'year ' + G.date(Math.max(0, g.since)).year + '. ' + g.why); show(since, g.since !== null);
      keep(past, g.past, q => q.until + q.words, q => el('li', '', q.text)); show(past, g.past.length > 0); show(before, g.past.length > 0);
    }) };
  }
  /* A child is on the way: whose, and how long it will still take. Told in weeks and months, as people do. */
  function childLine(p) {
    if (!p.preg) return ''; const days = Math.max(0, (p.preg.due - G.cal()) / G.C.DAY), dad = G.person(p.preg.dad), n = days < 14 ? Math.round(days) : days < 63 ? Math.round(days / 7) : Math.round(days / 30.4);
    const two = p.preg.n > 1 && days < 130;                    // for the first months nobody can tell
    return (two ? 'Expecting twins' : 'Expecting a child') + (dad ? ' with ' + dad.name : '') + '. ' + (days < 2 ? (two ? 'They' : 'It') + ' can be here any moment now.' : (two ? 'They are' : 'It is') + ' due in about ' + plural(n, days < 14 ? 'day' : days < 63 ? 'week' : 'month', days < 14 ? 'days' : days < 63 ? 'weeks' : 'months') + '.');
  }
  function personCard(p) {
    const v = { id: 'person:' + p.id, name: p.name, follow: p.id, mark: { type: 'person', id: p.id } }, w = she(p), age = () => G.stage(p);
    const portrait = face(p, 5), title = v.title = cardTitle(p.name), sub = el('p', 'dim'), mood = el('p', 'mood'), act = el('p', 'doing'), child = attr(el('p', 'child-line'), 'role', 'note'), childText = el('span'), think = thought(null, ''), ask = askPart(p), dream = dreamPart(p), mind = mindPart(p), right = UI.rightPart ? UI.rightPart(p) : null;
    const idea = el('section', 'part idea-now'), health = row('Health', icon('ui_health', 2)), healSay = el('p', 'dim heal-say'), needs = NEEDS.map(n => row(n[1], icon(n[2], 2))), bothers = el('ul', 'bothers'), bothersHead = el('h3', '', 'What wears on ' + w.them);
    const wish = wishPart(p), lives = goalPart(p);
    const traits = Object.keys(TRAIT).map(k => ({ k, r: row(TRAIT[k]) })), skills = el('div', 'bars'), skillsNone = el('p', 'dim', 'Too young to be good at anything but growing.'), best = el('p', 'dim');
    const worn = el('div', 'tiles worn'), home = el('div', 'home'), life = el('p', ''), belief = el('p', 'belief'), talkPart = part('Last talk'), heads = el('ul', 'minds'), headsPart = part('Thoughts', heads, button('quiet-key', () => { openTab('story'); tabView('story').go('thoughts', p.id); }, 'All of ' + w.her + ' thoughts')), close = tiles([], 'small'), closePart = part('Close to', close), family = el('div'), made = el('div');
    v.node = scroller('card person-card',
      el('header', 'portrait album', el('span', 'frame photo', portrait), el('div', '', title, sub, mood, act)), child, think.node, ask.node, dream.node, lives.node, wish.node, idea, talkPart,
      part('How ' + p.name + ' is', health.node, healSay, el('div', 'needs', needs.map(n => n.node)), bothersHead, bothers),
      mind.node, right ? right.node : null,
      part('Character', el('div', 'bars', traits.map(t => t.r.node))),
      part('Skills', best, skills, skillsNone),
      part('Wearing', worn),
      part('Life', home, life, belief),
      family, closePart, made, headsPart);
    add(child, [icon('ui_baby', 2), childText]); show(child, !!p.preg); put(childText, childLine(p));
    const lookUp = button('quiet-key look-up', () => G.view.skyView(true, { beside: p.id }), icon('ui_star', 2), 'Look up with ' + w.them); think.node.before(show(lookUp, false));

    const leave = UI.leavePart ? UI.leavePart(p) : null; if (leave) { lives.node.after(leave.node); const say = lives.tell; lives.tell = force => { say(force); leave.tell(force); }; }          // that they mean to go: js/92-yonder-ui.js
    const work = UI.jobPart ? UI.jobPart(p) : null; if (work) dream.node.after(work.node);              // what they do, for whom, and what they get for it: js/92-trades-ui.js
    const gear = UI.gearPart ? UI.gearPart(p) : null; if (gear) worn.parentNode.before(gear.node);          // what is in their hands and on their back: js/92-gear-ui.js
    const moods = every(700, () => {
      if (work) work.tell(); if (gear) gear.tell();
      paintFace(portrait, p, 5);
      put(sub, about(p));
      put(mood, G.feeling ? G.feeling(p) : ''); put(childText, childLine(p)); show(child, !!p.preg);
      health.set(p.health, true); const heal = healText(p); put(healSay, heal); show(healSay, !!heal);
      NEEDS.forEach((n, i) => needs[i].set(p.need[n[0]], true));
      const b = (G.bothers ? G.bothers(p) : []).slice(0, 2);
      keep(bothers, b.length ? b : [{ want: '', text: 'Nothing much, just now.' }], (q => q.want), () => el('li'), (n, q) => put(n, q.text));
    });
    const acts = every(1000, () => {
      const d = doing(p), q = shipOf(p);
      const w = q && G.carWords && G.carWords(p);                                  // in a carriage with whom: js/29-wheels.js
      put(act, w ? w.replace(/\.$/, '') : q ? onTheWay(q) : d + (p.in ? ', indoors' : '')); show(act, !!(d || q));
      show(lookUp, !!(G.view && G.view.skyView && p.act && p.act.type === 'stars' && !q));
      v.follow = q ? q.id : p.id;
      if (panel.view === v && panel.follow && panel.follow !== v.follow) follow(v.follow);
    });
    const thoughts = every(4500, () => { think.set(G.thought ? G.thought(p) : ''); });
    const slow = every(2000, () => {
      wish.tell();
      traits.forEach(t => t.r.set(Math.round(p.trait[t.k] * 100)));
      const list = Object.keys(SKILL).filter(k => (p.skill[k] || 0) >= 1).sort((a, b) => p.skill[b] - p.skill[a]), c = calling(p), young = age() === 'baby' || age() === 'child';
      if (skills._list !== list.join()) { skills._list = list.join(); keep(skills, list, k => k, k => { const r = row(SKILL[k]); r.node._r = r; return r.node; }); }
      Array.prototype.forEach.call(skills.children, (n, i) => n._r.set(p.skill[list[i]]));
      const craft = (G.jobTitle && G.jobTitle(p)) || (((G.townOf && G.townOf(p) || {}).rule || {}).head === p.id ? '' : c);      // nobody becomes the speaker of a council by making pots
      show(skillsNone, !list.length); show(best, list.length > 0 && !young && !!craft);
      put(best, 'What ' + w.she + ' does best makes ' + w.them + (/^[aeiou]/i.test(craft) ? ' an ' : ' a ') + lower(craft) + '.');
      const wear = [['Body', p.wear && p.wear.id], ['Head', p.head], ['Feet', p.feet]], key = wear.map(q => q[1]).join();
      if (worn._key !== key) {
        worn._key = key;
        swap(worn, wear.map(q => q[1] && G.item(q[1]) ? el('div', 'slot', el('span', 'dim', q[0]), q[1] === 'leaf' ? el('span', 'tile', el('span', 'plinth', icon('leaf', 3)), el('span', 'name', 'Leaves')) : tile(q[1]))
          : el('div', 'slot', el('span', 'dim', q[0]), el('span', 'tile empty', el('span', 'plinth'), el('span', 'name', q[0] === 'Feet' ? 'Bare' : 'Nothing')))));
      }
      const h = p.home && G.byId(G.S.builds, p.home), hk = h ? h.id + h.k : '';
      if (home._key !== hk) {
        home._key = hk;
        const src = h && buildPicture(h); mark(home.parentNode, 'housed', !!h);
        swap(home, h ? button('tile wide', () => openPlace(h.id), el('span', 'plinth', scene(pic(src, fit(src, 130, 172, 2)))), el('span', 'name', name(h.k))) : el('p', '', G.cap(w.she) + ' has no home yet and sleeps where ' + w.she + ' can.'));
      }
      put(life, lifeText(p) + (manyTowns() ? ' ' + G.cap(w.her) + ' home town is ' + inText((townOf(p) || {}).name || '') + '.' : '') + (p.fought ? ' Fought in ' + G.list(p.fought) + '.' : ''));
      const f = G.faithOf ? G.faithOf(p) : null;
      show(belief, !!(f && f.words));
      if (f && f.words && belief._words !== f.words) { belief._words = f.words; swap(belief, f.symbol ? icon(f.symbol, 2) : null, el('span', '', f.words + (/[.!?]$/.test(f.words) ? '' : '.'))); }
      const talk = (G.S.talks || []).filter(t => t.a === p.id || t.b === p.id).pop();
      show(talkPart, !!talk);
      if (talk && talkPart._talk !== talk) { talkPart._talk = talk; swap(talkPart, el('h3', '', 'Last talk'), el('p', 'dim', 'With ' + talk.names[talk.a === p.id ? 1 : 0] + ', ' + when(talk.t)), exchange(talk)); }
      const mine = (G.S.thoughts || []).filter(t => t.who === p.id);
      show(headsPart, mine.length > 0); show(headsPart.lastChild, mine.length > 5);
      keep(heads, mine.slice(-5).reverse(), keyOfEntry, t => thoughtRow(t, true), tellThought);
      const near = Object.keys(p.bond || {}).map(k => ({ p: G.byId(G.S.people, Number(k)), n: p.bond[k] })).filter(q => q.p && q.n >= 15).sort((a, b) => b.n - a.n).slice(0, 4);
      show(closePart, near.length > 0);
      keep(close, near, q => q.p.id, q => faceTile(q.p));
      const pr = G.S.projects.find(q => q.first && q.by === p.id), pk = pr ? pr.id : '';
      show(idea, !!pr);
      if (pr && idea._key !== pk) {
        idea._key = pk;
        idea._art = pic(ghostArt(pr.what, 0), 3); idea._state = el('span', 'dim');
        swap(idea, el('h3', '', 'An idea of ' + w.her + (w.her === 'his' ? '' : 's')), el('div', 'idea-row', idea._art, el('div', '', el('b', 'name', name(pr.what)), idea._state)),
          pr.toward && G.item(pr.toward) ? el('p', 'toward', icon(pr.toward, 1), 'A first step toward ' + an(pr.toward)) : null, pr.why ? el('p', 'dim', pr.why) : null);
      }
      if (pr) { const s = G.progress(pr).share; paint(idea._art, ghostArt(pr.what, Math.min(14, Math.floor(s * 14))), 3); put(idea._state, pr.stage === 'make' ? 'Making it now' : 'Gathering the parts'); }
    });
    let kin = '';
    v.tell = function (all) {
      const gone = !G.byId(G.S.people, p.id), rec = gone && G.person(p.id);
      if (gone) { if (rec) { const at = panel.stack.indexOf(v); if (at >= 0) { panel.stack[at] = lateCard(rec); showView(panel.stack[at], true); } } return; }
      lives.tell(all);
      const k = [p.mate, (p.kids || []).length, G.S.gone.length, G.S.people.length, (p.made || []).length].join();
      if (all || k !== kin) { kin = k; swap(family, kinPart(p)); swap(made, madePart(p)); }
      moods(all); acts(all); thoughts(all); slow(all); ask.tell(); dream.tell(); mind.tell(all); if (right) right.tell(all);
    };
    v.draw = step => mind.draw(step);
    return v;
  }
  /* Is it getting better? How much in a day, and for how long. */
  function healText(p) {
    const m = G._.mending && G._.mending(p), h = Math.round(p.health); if (!m || (h >= Math.round(m.top) - 2 && !p.sick)) return ''; const d = Math.round(m.day), left = Math.ceil((Math.min(m.top, p.sick ? 72 : 100) - p.health) / Math.max(1, m.day));
    if (m.bad) return h + ' of 100, and getting weaker: too ' + m.bad + '.'; if (d < 0) return h + ' of 100, ' + d + ' a day. A fever. It turns when somebody looks after ' + (p.sex === 'f' ? 'her' : 'him') + ', or when it has passed.';
    return h + ' of 100, +' + d + ' a day.' + (left > 0 ? ' ' + (p.sick ? 'Well again' : 'As good as new') + ' in about ' + plural(left, 'day', 'days') + '.' : ' Nearly well.') + (p.sick && m.wound ? m.up ? ' Helps with what is not heavy.' : ' Has to lie still for now.' : '');
  }
  /* What they wanted from life, and whether they got there. */
  function wantedPart(p) { const l = G.goalsOf ? G.goalsOf(p) : []; return l.length ? part('What ' + she(p).she + ' wanted', el('ul', 'laws', l.map(q => el('li', '', q.text)))) : null; }
  /* Where it happened, on the planet. From the time before anybody wrote that down: the stones of the town they belonged to. */
  function lastPlace(p) {
    const P = G.P, low = n => String(n).replace(/^The /, 'the '), near = (x, y) => towns().map(t => { const o = P.originOf(t.id); return { t, d: P.dist(o.x + t.camp.x, o.y + t.camp.y, x, y) }; }).sort((a, b) => a.d - b.d)[0];
    if (p.spot) { const n = near(p.spot[0], p.spot[1]), own = n && n.t.id === p.town; return { x: p.spot[0], y: p.spot[1], t: n && n.d < 110 ? n.t : null, text: p.name + ', year ' + G.date(p.died).year, say: !n ? '' : n.d < 34 ? (own ? '' : 'It happened in ' + low(n.t.name) + '.') : n.d < 150 ? 'It happened outside ' + low(n.t.name) + '.' : 'It happened far from any town, on the way.' }; }
    const t = towns().find(q => q.id === p.town) || towns()[0]; if (!t) return null;
    const o = P.originOf(t.id), stone = G.S.builds.filter(b => b.town === t.id && b.k === 'memorial').pop(), c = stone || t.camp; return { x: o.x + c.x + 0.5, y: o.y + c.y + 0.5, t, text: p.name + ' is remembered here', say: 'Nobody wrote down where it was.' };
  }
  function goWhere(p) {
    const w = lastPlace(p); if (!w || !G.view || !G.view.flyTo) return; if (w.t && G.focusTown && G.focus !== w.t.id) G.focusTown(w.t.id); if (panel.follow) follow(null);
    G.view.flyTo(w.x, w.y, { zoom: 3 });
  }
  /* Somebody who has died, as they are remembered. */
  function lateCard(p) {
    const w = she(p), v = { id: 'late:' + p.id, name: p.name, title: cardTitle(p.name) }, at = lastPlace(p); v.spot = at && { x: at.x, y: at.y, text: at.text };
    v.node = scroller('card person-card late',
      el('header', 'portrait album', el('span', 'frame photo', face(p, 5)), el('div', '', v.title, el('p', 'dim', (p.calling ? p.calling + ', lived to ' : 'Lived to ') + years(p)), el('p', 'mood', 'Remembered'))),
      el('p', '', (p.born >= 0 ? 'Born in year ' + G.date(p.born).year + '. ' : '') + G.cap(w.she) + ' died in year ' + G.date(p.died).year + (p.why ? (/^the fighting/.test(p.why) ? ', in ' : ', of ') + p.why : '') + '.' + (at && at.say ? ' ' + at.say : '')), at ? button('quiet-key', () => goWhere(p), icon('ui_grave', 1), p.spot ? 'Go to where it happened' : 'Go to the stones') : null, wantedPart(p), kinPart(p), madePart(p));
    return v;
  }

  /* ================================================================ places, plants and animals */

  function buildPicture(b) {
    const season = G.date().season, done = Math.round((b.done || 0) * 6) / 6, gone = Math.round((b.wreck || 0) * 6) / 6;
    return cached(['place', b.k, b.what, b.w, b.h, done, gone, b.hurt || 0, season, b.state, b.k === 'car' || gone || b.hurt ? b.id : 0, Math.floor((b.v || 0) * 4), b.look ? JSON.stringify(b.look) : 0], () => G._.placePx(Object.assign({}, b, { done, wreck: gone }), { season, paint: b.k === 'car' ? G._.carPaint(b) : undefined }).canvas());
  }
  function stateText(b) {
    if (b.hurt && G.hurtWords && G.hurtWords(b)) return G.hurtWords(b);
    if (b.hurt) return 'It was damaged in the fighting and has to be mended.';
    const great = G.workOfBuild && G.workOfBuild(b); if (great && b.k !== 'site') return (great.text ? great.byName + ' dreamed of it in year ' + G.date(Math.max(0, great.since)).year + ': \u201c' + great.text + '\u201d.' : great.byName + ' thought of it in year ' + G.date(Math.max(0, great.since)).year + '.') + (great.pass && G.passAbout && G.passAbout(great.pass) ? ' ' + G.passAbout(great.pass) : '');
    if (b.k === 'skep' && G.hiveWords) return G.hiveWords(b).join(' ');
    if (G.overgrown && G.overgrown(b)) return ['', 'Nobody lives here. Something green has come up through the floor.', 'Nobody has lived here for years. There is a birch in the kitchen.', 'Nobody has lived here for a long time, but for a birch. It has gone out through the roof.'][G.overgrown(b)];
    const out = G._.travel && G._.travel.card(b); if (out) return out;                // on a journey
    if (b.k === 'field') return ['The ground is bare.', 'It has been sown.', 'The grain is growing.', 'The grain is ripe.'][b.state] || '';
    if (G.fireWords) { const burns = G.fireWords(b); if (burns) return burns; }          // how long the wood will last, or what it needs: js/49-fire.js
    if (b.k === 'pole') return 'It carries wires across the village.';
    if (b.k === 'lamp') return b.state ? 'It lights the way at night, without a flame.' : 'It lights the way at night.';
    if (b.k === 'stock') return 'Everything they gather and make is kept here, for everybody.';
    if (G.boats) return G.boats.of(b);                                          // who has it, and where it lies: js/42-boats.js
    return '';
  }
  function placeName(b) { return b.k === 'stock' ? 'The shared pile' : b.k === 'lamp' ? (b.state ? 'Street lamp' : 'Lantern post') : b.k === 'pole' ? 'Wire pole' : b.k === 'site' ? 'Building site' : b.k === 'idol' ? 'An old figure' : name(b.k); }
  function openPlace(id) {
    const b = G.byId(G.S.builds, id);
    if (b && G._.openMine && G._.openMine(b)) return;                                          // a look into the ground: js/76-mine-view.js
    if (b && b.idol && UI.idol && G.byId(G.S.idols || [], b.idol)) UI.idol(b.idol); else if (b) openCard(placeCard(b));
  }
  const AFLOAT = { canoe: 1, sailboat: 1, ship: 1 };
  function placeCard(b) {
    const v = { id: 'place:' + b.id, name: placeName(b), mark: { type: 'build', id: b.id } }, box = scroller('card place');
    let kind = '', art, state, work, home, parts, why, shape, shapeSay, fuel, fuelSay;
    v.node = box;
    function fill() {
      const it = G.item(b.k === 'site' ? b.what : b.k), by = G.person(b.by), src = buildPicture(b), site = b.k === 'site';
      kind = b.k; v.name = placeName(b); v.title = cardTitle(site ? G.cap(an(b.what)) : v.name);
      art = pic(src, large(src), 'thing'); state = el('p', ''); work = bar('now'); home = tiles([], 'small'); parts = el('div', 'parts'); why = el('p', 'dim'); shape = bar('now'); shapeSay = el('p', 'dim'); fuel = bar('now'); fuelSay = el('p', 'dim');
      swap(box, stage([scene(art, AFLOAT[b.k]), it && !site ? stamp(['Built ' + when(b.tick), 'by ' + (by ? by.name : 'the village')], 2) : null]), v.title,
        site ? el('p', 'dim', 'They are building it now.') : it ? el('p', '', doesText(it)) : null, state, !site && G._.fuelLeft && G._.fuelLeft(b) !== null ? part('Fuel', fuel.node, fuelSay) : null, site ? [work.node, parts, why] : G._.keeps(b) ? part('Condition', shape.node, shapeSay) : null,
        el('section', 'part lives', el('h3', '', 'Who lives here'), home),
        b.k === 'stock' ? button('quiet-key', () => openTab('stores'), icon('ui_box', 1), 'See what is in it') : it && !site && !it.part ? part('The invention', tiles(tile(it.id, { when: known(it.id) ? known(it.id).tick : undefined }), 'dated')) : null);
    }
    v.tell = function (all) {
      if (G.S.builds.indexOf(b) < 0) { b = G.byId(G.S.builds, b.id) || b; }
      if (b.k !== kind || all) fill();
      paint(art, buildPicture(b), art._scale);
      put(state, stateText(b)); show(state, !!stateText(b));
      const left = G._.fuelLeft ? G._.fuelLeft(b) : null; if (left !== null) { fuel.set(left); put(fuelSay, left <= 0 ? 'Empty. Somebody has to bring something to burn.' : Math.max(1, Math.round(left * 100)) + ' % full.' + (left < 0.2 ? ' It is running low.' : '')); }
      if (G._.keeps(b) && b.k !== 'site') { const f = G._.fit(b); shape.set(f); put(shapeSay, Math.round(f * 100) + ' %. ' + G._.fitWords(b)); }
      if (b.k === 'site') {
        const pr = G.S.projects.find(q => q.site === b.id);
        work.set(b.done || 0); put(why, pr ? pr.why : '');
        if (pr) tellParts(parts, G.progress(pr));
      }
      const who = G.S.people.filter(p => p.home === b.id && !p.guest);
      show(home.parentNode, who.length > 0);
      keep(home, who, p => p.id, p => faceTile(p));
    };
    fill();
    return v;
  }
  function openNature(id) {
    const n = G.nodeById ? G.nodeById(id) : G.byId(G.S.nodes || [], id);
    if (!n || (n.k === 'digging' && G._.openMine && G._.openMine(n))) return;
    const def = G.NODE[n.k], list = el('ul', 'gives'), v = { id: 'nature:' + id, name: def.name, title: cardTitle(def.name), mark: { type: 'node', id } }, word = el('p', 'dim');
    const full = () => { let h = 0, m = 0; Object.keys(def.gives).forEach(k => { h += n.have[k] || 0; m += G.held(n, k); }); return m ? h / m : 1; };
    const art = () => G._.nodeArt(G._.nodeLook ? G._.nodeLook(n) : n.k, { season: G.date().season, v: n.v, full: full(), cut: !!n.cut }), first = art(), c = pic(first, large(first), 'thing');
    const lives = G.plantWords && (G.livingKind(n.k) || n.k === 'hive' || n.k === 'oldtree') ? el('div', 'lives') : null, called = () => n.down ? 'Fallen ' + def.name.toLowerCase() : n.young ? 'Young ' + def.name.toLowerCase() : def.name;          // js/26-nature.js
    if (lives) { v.name = called(); v.title = cardTitle(v.name); }
    v.node = scroller('card place', stage([scene(c, n.k === 'fishing')]), v.title, lives || word, part('What it gives', list));
    v.tell = function () {
      paint(c, art(), c._scale);
      if (lives) { const l = G.plantWords(n, G.town(G.focus)); keep(lives, l, s => s, s => el('p', 'dim', s)); } else
      put(word, G._.nodeWords(n));                                          // js/28-gone.js
      keep(list, Object.keys(def.gives), k => k, k => { const t = el('span', 'dim'), li = el('li', '', button('person', () => openItem(k), icon(k, 2), el('span', 'words', el('b', 'name', name(k, 2)), t))); li._t = t; return li; },
        (li, k) => put(li._t, (n.young && !(n.have[k] >= 1) ? 'Nothing yet' : n.cut || !(n.have[k] >= 1) ? 'None left' : Math.floor(n.have[k]) + (def.once ? ' left' : ' to take')) + (def.gives[k].role ? '. Needs ' + ROLE[def.gives[k].role] + '.' : '')));
    };
    openCard(v);
  }
  function shipName(q) { return G.tripName ? G.tripName(q) : 'Travelers'; }
  function shipDoing(q) { return G.tripDoing ? G.tripDoing(q) : ''; }
  function shipPicture(q) { const car = G._.wheelPic && G._.wheelPic(q, 0, true); return car ? car : q.why === 'war' ? G.icon('ui_war') : q.k === 'walk' ? G.icon('ui_traveler') : G.art.animals[q.k] ? G._.animalArt(q.k) : G.art.builds[q.k] ? G._.buildArt(q.k, { state: 2 }) : G.icon(G.item(q.k) ? q.k : 'sailboat'); }
  function openShip(id) {
    const q = G.byId(ships(), id);
    if (!q) return;
    const v = { id: 'ship:' + id, name: shipName(q), title: cardTitle(shipName(q)), follow: id, mark: { type: 'ship', id } }, src = shipPicture(q), act = el('p', 'doing'), crew = tiles([], 'small'), none = el('p', 'dim', 'Nobody is aboard just now.');
    v.node = scroller('card', stage([scene(pic(src, large(src), 'thing'), !!G.art.builds[q.k] && q.k !== 'airplane')], 'night'), v.title, act, part('Aboard', crew, none), G.item(q.k) ? part('The invention', tiles(tile(q.k, { when: known(q.k) ? known(q.k).tick : undefined }), 'dated')) : null);
    v.tell = function () {
      const now = G.byId(ships(), id) || q, who = (now.crew || []).map(k => G.byId(G.S.people, k)).filter(Boolean);
      put(act, shipDoing(now)); show(crew, who.length > 0); show(none, !who.length);
      keep(crew, who, p => p.id, p => faceTile(p));
    };
    openCard(v);
  }
  function openAnimal(id) {
    const a = G.byId(G.S.animals, id);
    if (!a) return;
    const wild = G._.wildWords && G._.wildWords(a), src = G._.animalArt(a.k), game = G.GAME[a.k] || (wild && wild.danger > 1 && wild.gives), v = { id: 'animal:' + id, name: (wild && wild.name) || BEAST[a.k] || G.cap(a.k), mark: { type: 'animal', id } };          // js/29-wild.js
    const now = el('p', wild && wild.danger > 1 ? '' : 'dim', wild ? wild.now : '');
    v.tell = every(700, () => { const q = G.byId(G.S.animals, id), w = q && G._.wildWords && G._.wildWords(q); show(now, !!(w && w.now)); if (w) put(now, w.now); });
    v.title = cardTitle(v.name);
    v.node = scroller('card place', stage([scene(pic(src, fit(src, 300, 120, 6), 'thing'))]), v.title,
      wild && wild.text ? el('p', '', wild.text) : null, now,
      wild && wild.danger > 1 ? null : el('p', '', game ? 'Wild. They hunt it for food, and more of its kind always wander in within a few days.' : a.k === 'hen' ? 'Scratches about near the houses.' : 'It lives here too, and nobody hunts it.'),
      game ? part('What it gives', tiles(Object.keys(game).filter(k => game[k] > 0).map(k => tile(k, { n: game[k], scale: 2 })), 'small')) : null);
    openCard(v);
  }

  /* ================================================================ dialogs and the menu */

  /* One box in the middle that has to be answered or closed. Built into the page: browsers block alert() in some frames. */
  function dialog(cls, kids, onClose) {
    const d = el('dialog', 'panel dialog ' + cls, kids);
    d.addEventListener('click', e => { if (e.target === d) d.close(); });                  // a click beside it closes it
    d.addEventListener('close', () => { d.remove(); if (onClose) onClose(); });
    d.addEventListener('keydown', e => { e.stopPropagation(); });
    ui.append(d);
    d.showModal();
    return d;
  }
  function ask(title, text, choices) {
    const d = dialog('ask', [el('h2', 'title', title), el('p', '', text), el('div', 'choices-row')]);
    choices.concat([{ word: 'Cancel' }]).forEach(c => d.lastChild.append(button(c.main ? 'main' : 'plain', () => { if (!c.stay) d.close(); if (c.act) c.act(d); }, c.word)));
    return d;
  }
  /* A switch says what it does, and whether it is on, in words. */
  function toggle(words, about, get, set) {
    const state = el('span', 'state'), b = button('switch', () => { set(!get()); tell(); }, el('span', 'words', el('b', '', words), about ? el('span', 'dim', about) : null), el('span', 'knob', el('i')), state);
    attr(b, 'role', 'switch');
    function tell() { const on = !!get(); attr(b, 'aria-checked', on); put(state, on ? 'On' : 'Off'); }
    tell();
    return { node: b, tell };
  }

  function sizeText(n) { return !n ? '' : n < 1024 * 1000 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }
  function agoText(ms) {
    const s = (Date.now() - ms) / 1000;
    return s < 50 ? 'saved just now' : s < 100 ? 'saved a minute ago' : s < 3600 ? 'saved ' + Math.round(s / 60) + ' minutes ago' : s < 7200 ? 'saved an hour ago' : 'saved ' + Math.round(s / 3600) + ' hours ago';
  }
  /* Saves a copy as a file, and says in `out` how it went. */
  function saveCopy(out) {
    let text, d = null;
    try { text = G.game.exportText(); d = G.S && G.date(); } catch (e) { return put(out, 'There is no world to save yet.'); }
    const file = 'garden-of-two' + (d ? '-year-' + d.year + '-day-' + d.day : '') + '.json';
    if (G.claude && G.claude.saveFile) {
      put(out, 'Saving a copy.');
      return Promise.resolve().then(() => G.claude.saveFile(file, text)).then(r => put(out, r === false ? 'The copy was not saved.' : 'Saved as ' + file + '.'), () => put(out, 'The copy could not be saved here.'));
    }
    const a = el('a'), url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.href = url; a.download = file; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return put(out, 'Saved as ' + file + '.');
  }
  function openCopy(out, done) {
    const pick = el('input'); pick.type = 'file'; pick.accept = '.json,application/json,text/plain';
    pick.addEventListener('change', () => {
      const f = pick.files[0];
      if (!f) return;
      put(out, 'Opening ' + f.name + '.');
      f.text().then(t => G.game.importText(t)).then(() => { put(out, 'Opened. This is the world as it was saved.'); if (done) done(); }, e => put(out, (e && e.message) || 'That file does not hold a world.'));
    });
    pick.click();
  }
  function startOver(from) {
    const out = attr(el('p', 'dim'), 'role', 'status');
    const d = ask('Start a new world?', 'This world ends here: its people, its ' + (G.S ? plural(Object.keys(G.S.firsts || G.S.known).length, 'invention', 'inventions') : 'inventions') + ' and its story. If you want to come back to it one day, save a copy first.', [
      { word: 'Start a new world', main: true, act: () => { if (from) from.close(); G.game.restart(); } },
      { word: 'Save a copy first', stay: true, act: () => saveCopy(out) }]);
    d.insertBefore(out, d.lastChild);
  }

  const IDEAS = ['A few extra ideas from Claude', 'They come up with their own ideas. Each time you open your world, Claude can add a few more. That uses about as much of your plan as one chat message, and everything works without it.'];
  function hasClaude() { return !!(G.claude && G.claude.state && G.claude.state.sample !== 'none' && G.claude.enabled); }
  function claudeSwitch() { return toggle(IDEAS[0], IDEAS[1], () => G.claude.enabled(), v => G.claude.setEnabled(v)); }
  function claudeText() {
    const s = G.claude.state, n = G.S && G.S.pool ? G.S.pool.length : 0;
    return !G.claude.enabled() ? '' : s.sample === 'asking' ? 'Claude is dreaming up a few right now.' : s.sample === 'declined' ? 'You said no this time, so there are none from Claude.' : s.sample === 'resting' ? 'Claude has reached your plan\u2019s limit for now. They still have their own ideas.'
      : s.sample === 'failed' ? 'That did not work this time. They still have their own ideas.' : n ? plural(n, 'idea waits', 'ideas wait') + ' for the right moment.' : '';
  }
  function installKey() {
    const s = G.claude && G.claude.state ? G.claude.state.install : 'none';
    if (s === 'available') return button('plain', () => Promise.resolve(G.claude.install()).then(tellInstall), icon('ui_download', 1), 'Install on this computer');
    if (s === 'installed') return button('plain', () => G.claude.openApp(), icon('ui_center', 1), 'Open the desktop app');
    return null;
  }
  /* Where the installed game is to be found, or why there is none: nobody looks for what nobody has told them about. */
  const WHERE = /Win/.test(navigator.userAgent) ? 'Look for \u201cGarden of two\u201d on your desktop, or in the Start menu under Claude Apps.' : /Mac/.test(navigator.userAgent) ? 'Look for \u201cGarden of two\u201d among your apps.' : 'Look for \u201cGarden of two\u201d among your programs.';
  let installSaid = '', installLines = [];
  function tellInstall(s) {
    installSaid = s === 'installed' ? 'It is installed. ' + WHERE : s === 'failed' || s === 'unavailable' ? 'That did not work. In the Claude desktop app, open the page of this game and choose Install as app in its menu.' : '';
    installLines = installLines.filter(p => p.isConnected); installLines.forEach(p => { put(p, installSaid); show(p, !!installSaid); });
  }
  function installLine() {
    const p = attr(el('p', 'dim'), 'role', 'status'), s = G.claude && G.claude.state ? G.claude.state.install : 'none', t = s === 'installed' ? 'It is installed. ' + WHERE : installSaid; put(p, t); show(p, !!t); installLines.push(p); return p;
  }
  const sound = {
    on() { const s = G.sound; return s.enabled ? s.enabled() : s.on !== undefined && typeof s.on !== 'function' ? !!s.on : true; },
    set(v) { const s = G.sound; if (s.setEnabled) s.setEnabled(v); else if (s.set) s.set(v); else s.on = v; }
  };
  /* On or off, how loud, and whether everyday life can be heard as well: js/76-life-sounds.js */
  function soundPart() {
    const s = G.sound, more = [], tell = () => more.forEach(n => show(n, sound.on())), main = toggle('Sound', '', sound.on, v => { sound.set(v); tell(); }).node; if (!s.setLoud) return main;
    const bar = attr(attr(attr(named(el('input', 'slide'), 'Loudness'), 'type', 'range'), 'min', 0), 'max', 100), num = el('span', 'state'), paintBar = () => { bar.style.setProperty('--v', bar.value / 100); put(num, bar.value); };
    bar.value = Math.round(s.loud * 100); paintBar(); bar.addEventListener('input', () => { s.setLoud(bar.value / 100); paintBar(); }); bar.addEventListener('change', () => s.start('knock_wood', { news: true, more: true, wait: true }));
    more.push(el('label', 'slider', el('span', 'words', el('b', '', 'Loudness')), bar, num), toggle('Everyday sounds', 'Steps, work and talk, and the fire, the water and the birds around them. Without them you hear only what happens.', () => s.everyday, s.setEveryday).node); if (s.hasReal && s.hasReal()) more.push(toggle('Real recordings', 'Horns, hooves, rain and voices as they really sound. Without them everything is calculated, as on an old machine.', s.real, v => { s.setReal(v); s.start('chop', { news: true, more: true, wait: true }); }).node); tell(); return [main].concat(more);
  }
  const KEYS = [['Space', 'pause and go on'], ['1 to 5', 'speed, up to weeks flying by'], ['6', 'go to a year of your choice'], ['Arrows or W A S D', 'look around'], ['+ and \u2212', 'closer and farther, out to the stars'], ['B', 'borders and countries on the map, on or off'], ['U', 'look up at the sky, and down again'], ['I P T F G L', 'inventions, people, town, factions, stores, story'], ['Esc', 'close']];

  function openMenu() {
    if (ui.querySelector('dialog')) return;
    const out = attr(el('p', 'dim'), 'role', 'status'), said = el('p', 'dim');
    const bytes = G.game.bytes ? sizeText(G.game.bytes()) : '', saved = G.game.savedAt ? agoText(G.game.savedAt) : '';
    const seeds = G.S && G.S.seed ? el('p', 'dim', 'Its seed is ' + (G.S.seedName ? '\u201c' + G.S.seedName + '\u201d (' + G.S.seed + ')' : G.S.seed) + '. Whoever begins with the same one gets the same land.') : null;
    const world = 'Your world: ' + ([bytes, saved].filter(Boolean).join(', ') || 'it saves itself as you play') + '.' + (G.claude && G.claude.state && G.claude.state.cloud === 'error' ? ' Your Claude account could not be reached, so it is kept on this computer only.' : '');
    const install = installKey(), close = named(button('strip-key shut', () => d.close(), pic(G.icon('ui_close'), 1)), 'Close');
    const d = dialog('menu', [
      el('div', 'strip', el('h2', 'title', 'Menu'), el('span', 'grip'), close),
      el('div', 'scroll',
        el('section', 'part', el('p', '', world), seeds, el('div', 'choices-row',
          button('plain', () => saveCopy(out), icon('ui_save', 1), 'Save a copy'),
          button('plain', () => ask('Open a copy?', 'The copy takes the place of the world you are in now.', [{ word: 'Choose a file', main: true, act: () => openCopy(out) }, { word: 'Save this one first', stay: true, act: () => saveCopy(out) }]), icon('ui_box', 1), 'Open a copy'),
          button('plain', () => startOver(d), icon('ui_people', 1), 'Start a new world'), install), installLine(), out),
        el('section', 'part', G.sound ? soundPart() : null, G.allowWars ? toggle('Wars', 'Towns that cannot settle a quarrel may fight over it.', G.warsAllowed, G.allowWars).node : null, hasClaude() ? [claudeSwitch().node, said] : null),
        G.allowWoes ? el('section', 'part', toggle('Natural disasters', 'The ground may shake, rivers may rise, and mountains may smoke.', G.woesAllowed, G.allowWoes).node) : null,
        G._.dayLength ? dayPart() : null,
        G.PACES && G.S ? pacePart() : null,
        G._.chatty ? chatPart() : null,
        G.cores ? coresPart() : null,
        UI.faultsPart ? UI.faultsPart() : null,                                  // js/92-faults-ui.js
        part('Keys', el('dl', 'keys', KEYS.map(k => el('div', '', el('dt', '', k[0]), el('dd', '', k[1]))))),
        el('section', 'part', el('p', 'dim', 'Lettering: Pixelify Sans by the Pixelify Sans Project Authors, under the SIL Open Font License.'), G.BUILD ? el('p', 'dim', 'This is ' + (G.UPDATE ? 'update ' + G.UPDATE + ', from ' : 'the version of ') + G.BUILD + '. Close the game and open it again for the newest one.') : null))]);
    if (hasClaude()) { said._tell = () => { put(said, claudeText()); show(said, !!claudeText()); }; said._tell(); menuTell = said._tell; }
  }
  let menuTell = null;
  /* How many cores of this computer live in this world when time runs fast: js/97-crew.js. */
  function coresPart() {
    const X = G.cores, say = attr(el('p', 'dim'), 'role', 'status'), row = el('div', 'choices-row'), words = [[0, 'Automatic']].concat([1, 2, 3, 4, 5, 6].map(n => [n, String(n)]));
    const count = n => n === 1 ? 'one core' : n + ' cores';
    const tell = () => {
      const n = X.choice(), s = X.state(), most = X.most(); words.forEach((q, i) => { const on = q[0] === n; mark(row.children[i], 'chosen', on); attr(row.children[i], 'aria-pressed', on); });
      put(say, s.trouble ? 'One of the helpers stopped working, so everybody lives on one core until you open the game again. Nothing was lost.'
        : s.refused ? 'Helpers cannot be started here, so everybody lives on one core.'
          : 'From 10x on, other cores live some of the towns, so that a full world keeps up with the clock. This computer has ' + (X.has() === 1 ? 'one' : X.has()) + '. ' + (s.busy ? 'Right now ' + count(s.helpers + 1) + ' are at work.' : most > 1 ? 'One is enough for now. When it gets too much for one, ' + count(most) + ' share this world.' : G.S && (G.S.towns.length < 3 || G.S.people.length < 60) ? 'This world is still small enough for one.' : 'This world uses one.'));
    };
    words.forEach(q => row.append(button('plain', () => { X.choose(q[0]); tell(); }, q[1]))); tell(); const p = part('Cores', row, say), t = setInterval(() => { if (p.isConnected) tell(); else clearInterval(t); }, 1000); return p;
  }
  /* How long a day is while every day is lived: js/00-core.js, kept for this computer by js/99-main.js. */
  const DAYS = [['short', 'Short', '48 seconds, as it used to be. The night is over in 14.'], ['long', 'Three minutes', 'A bit more than three minutes, almost one of them night.'], ['full', 'Six minutes', 'Six and a half minutes, almost two of them night.'], ['slow', 'Thirteen', 'Thirteen minutes, almost four of them night.']];
  function dayPart() {
    const say = el('p', 'dim'), row = el('div', 'choices-row'), tell = () => DAYS.forEach((q, i) => { const on = G._.dayLength() === q[0]; mark(row.children[i], 'chosen', on); attr(row.children[i], 'aria-pressed', on); if (on) put(say, 'At normal speed: ' + q[2].charAt(0).toLowerCase() + q[2].slice(1) + ' Everybody walks and works at the same speed either way, so the longer the day, the more they get done in it.'); });
    DAYS.forEach(q => row.append(button('plain', () => { G._.dayLength(q[0]); tell(); }, q[1]))); tell(); return part('How long a day is', row, say);
  }
  /* How fast history goes: js/28-history.js. */
  function pacePart() {
    const say = el('p', 'dim'), row = el('div', 'choices-row'), now = () => G.S.pace === undefined ? 1 : G.S.pace;
    const tell = () => { G.PACES.forEach((q, i) => { const on = Math.abs(now() - q.v) < 0.01; mark(row.children[i], 'chosen', on); attr(row.children[i], 'aria-pressed', on); if (on) put(say, q.say); }); };
    G.PACES.forEach(q => row.append(button('plain', () => { G.S.pace = q.v; G.S.ahead = undefined; if (G.historyCatch) G.historyCatch(); tell(); }, q.word))); tell(); return part('How fast history goes', row, say);
  }
  /* How much they mutter while one looks at them: js/78-chatter-view.js. Kept on this computer. */
  function chatPart() {
    const say = el('p', 'dim'), row = el('div', 'choices-row'), tell = () => G._.chatty.LEVELS.forEach((q, i) => { const on = G._.chatty.get() === q.v; mark(row.children[i], 'chosen', on); attr(row.children[i], 'aria-pressed', on); if (on) put(say, q.say); });
    G._.chatty.LEVELS.forEach(q => row.append(button('plain', () => { G._.chatty.set(q.v); tell(); }, q.word))); tell(); return part('How much they talk', row, say);
  }
  KEYS.splice(5, 0, ['N', 'names and the equator on the map, on or off']);       // js/72-far.js

  /* ================================================================ the title */

  /* The name of the world, lettered by hand. Its two o's are figs: one whole, one cut. */
  const LETTERS = {
    G: ['...########...', '..##########..', '.############.', '#####....#####', '####......####', '####..........', '####..........', '####...#######', '####...#######', '####...#######', '####......####', '####......####', '#####....#####', '.############.', '..##########..', '...########...'],
    a: ['..######.####', '.############', '#############', '#####...#####', '####.....####', '####.....####', '####.....####', '#####...#####', '#############', '.############', '..######.####'],
    r: ['####.####', '#########', '#########', '######.##', '#####....', '####.....', '####.....', '####.....', '####.....', '####.....', '####.....'],
    d: ['.........####', '.........####', '.........####', '.........####', '.........####', '..######.####', '.############', '#############', '#####...#####', '####.....####', '####.....####', '####.....####', '#####...#####', '#############', '.############', '..######.####'],
    e: ['...#######...', '..#########..', '.###########.', '#####...#####', '####.....####', '#############', '#############', '####.........', '#####...####.', '.###########.', '..#########..'],
    n: ['####.######.', '############', '############', '#####..#####', '####....####', '####....####', '####....####', '####....####', '####....####', '####....####', '####....####'],
    f: ['...######', '..#######', '.########', '.#####...', '.####....', '#########', '#########', '#########', '.####....', '.####....', '.####....', '.####....', '.####....', '.####....', '.####....', '.####....'],
    T: ['##############', '##############', '##############', '##############', '.....####.....', '.....####.....', '.....####.....', '.....####.....', '.....####.....', '.....####.....', '.....####.....', '.....####.....', '.....####.....', '.....####.....', '.....####.....', '.....####.....'],
    w: ['####.......####', '####.......####', '####..###..####', '####..###..####', '####..###..####', '####.#####.####', '####.#####.####', '#####.....#####'.replace(/\./g, '#'), '.#############.', '.######.######.', '..####...####..'],
    O: ['......gh......', '......ghi.....', '.....zyzz.....', '....zzzyzz....', '...zAzzzyzz...', '..zAAzzzzyzy..', '.zAAzzzzyzzyy.', '.zAzzzzzzyzyy.', 'zAAzzzzyzzzyyy', 'zAzzzzzzyzzyyy', 'zzzzzzzyzzyyyy', '.zzzzzzzyzyyy.', '.yzzzzzyzyyyy.', '..yyzzyyyyyy..', '....yyyyyy....'],
    o: ['......gh......', '......ghi.....', '.....yEEz.....', '....yEssEz....', '...yEssssEz...', '..yEsrxrssEz..', '.yEssrrrxrsEz.', '.yEsxrqqrrsEz.', 'yEsrrqqqqrxsEz', 'yEsxrqqqqrrsEz', 'yEssrrqqrxssEz', '.yEsrxrrrrsEz.', '.yyEssrxrsEyz.', '..yyEEssEEyy..', '....yyyyyy....']
  };
  const LEAF = ['....hii.', '..hhiiij', '.ghhhiij', 'gghhhii.', 'ggghh...', 'fgg.....'];
  function logoArt() {
    const px = new G.Px(190, 40), base = 30;
    let x = 5;
    const put1 = (c, gap) => {
      const rows = LETTERS[c], fig = c === 'o' || c === 'O', y = base - rows.length;
      if (fig) px.stamp(x, y, rows);
      else rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') {      // cream above, straw in the lower part, a lit edge at the top left
        const lit = (j === 0 || rows[j - 1][i] !== '#') || (i === 0 || r[i - 1] !== '#');
        px.set(x + i, y + j, lit ? 'w' : base - 1 - (y + j) < 5 ? 'e' : 'E');
      } });
      x += rows[0].length + (gap === undefined ? 2 : gap);
    };
    'Garden'.split('').forEach((c, i) => put1(c, i === 5 ? 9 : undefined));
    put1('O', 1); put1('f', 8); put1('T', -1); put1('w', 1); put1('o', 0);
    const w = x + 5, h = 40, out = new G.Px(w, h), body = new G.Px(w, h);
    body.blit(px, 0, 0);
    for (let k = 3; k > 0; k--) { const low = body.clone(); low.d = low.d.map(c => c === '.' ? '.' : k > 2 ? 'p' : 'q'); out.blit(low, 0, k); }      // the thickness of the letters, in fig flesh
    out.blit(body, 0, 0);
    [[1, 9, 0], [62, 7, 1], [128, 8, 0]].forEach(v => { const l = G.Px.rows(LEAF); out.blit(v[2] ? l : l.flip(), v[0], v[1]); });
    const done = out.outline().outline(), c = done.canvas(), film = f => {                       // a gleam runs over the letters, and then for a long time nothing
      if (f > 15) return c; const p = done.clone(), at = f * 16 - 14; for (let y = 0; y < p.h; y++) for (let i = 0; i < 9; i++) { const u = at - y + i, q = p.get(u, y); if (q === 'e' || q === 'E' || q === 'w') p.set(u, y, i > 1 && i < 6 ? 'w' : 'X'); } return p.canvas();
    };
    c.film = { n: 90, ms: 70, at: 0.5, all: [c], draw: film }; return c;
  }

  const title = { node: null, box: null, state: '' };
  function makeTitle() {
    title.logo = named(attr(el('h1', 'logo'), 'role', 'heading'), 'Garden of Two');
    title.art = pic(new G.Px(1, 1).canvas(), 1); title.logo.append(title.art);
    title.box = el('div', 'title-box panel');
    title.node = el('div', 'title-screen', title.logo, title.box);
    return title.node;
  }
  function sizeLogo() {
    if (!title.src) return;
    paint(title.art, title.src, G.clamp(Math.min(Math.floor((window.innerWidth - 16) / title.src.width), Math.floor(window.innerHeight * 0.24 / title.src.height)), 1, 6));
    tellCover();
  }
  function twoNames() {
    const s = G.game.suggested || {}, any = l => l && l.length ? l[Math.floor(Math.random() * l.length)] : null, n = G.names || {};
    return { her: s.her || any(n.f) || 'Wren', him: s.him || any(n.m) || 'Ash', her2: s.her2 || any(n.f) || 'Maya', him2: s.him2 || any(n.m) || 'Rowan' };
  }
  function nameBox(sex, words, value, couple) {
    const p = G.S && G.S.people.filter(q => q.sex === sex && q.from === 'garden')[couple], input = el('input');
    input.type = 'text'; input.id = 'name-' + sex + (couple ? couple + 1 : ''); input.value = value; input.maxLength = 24; input.autocomplete = 'off'; input.spellcheck = false;
    input.addEventListener('focus', () => input.select());
    return { input, node: el('label', 'name-box', p ? face(p, 2) : null, el('span', '', el('span', 'dim', words), input)) };
  }
  function summaryText(s) {
    const season = typeof s.season === 'number' ? G.C.SEASONS[s.season] : s.season || '';
    return 'Year ' + s.year + (season ? ', ' + String(season).toLowerCase() : '') + '. ' + plural(s.people, 'person', 'people') + ', ' + plural(s.inventions, 'invention', 'inventions') + '.';
  }
  function tellTitle() {
    const has = G.game.hasSave, c = G.claude && G.claude.state, key = [has === null || has === undefined ? 'looking' : has ? JSON.stringify(has) : 'new', c ? [c.sample === 'none', c.install, c.cloud === 'error'].join() : ''].join('|');
    if (key === title.state) return;
    title.state = key;
    const line = el('p', 'lead', 'Two couples wake in a garden with nothing. What they make of it is up to them.');
    if (has === null || has === undefined) { swap(title.box, line, attr(el('p', 'looking'), 'role', 'status')); add(title.box.lastChild, ['Looking for your world', el('span', 'dots', el('i'), el('i'), el('i'))]); return; }
    const extra = hasClaude() ? el('div', 'extra', claudeSwitch().node) : null;
    if (has) {
      const go = button('main big-key', () => G.game.resume(), 'Continue');
      swap(title.box, line, el('div', 'go', go, el('p', 'summary', summaryText(has))), c && c.cloud === 'error' ? el('p', 'dim', 'Your Claude account could not be reached. This is the copy kept on this computer.') : null,
        el('div', 'choices-row', button('plain', () => startOver(), 'Start a new world'), installKey()), installLine(), extra);
    } else {
      const n = twoNames(), boxes = { her: nameBox('f', 'Her name', n.her, 0), him: nameBox('m', 'His name', n.him, 0), her2: nameBox('f', 'Her name', n.her2, 1), him2: nameBox('m', 'His name', n.him2, 1) }, typed = () => Object.keys(boxes).reduce((o, k) => { o[k] = boxes[k].input.value.trim() || n[k]; return o; }, {}), wrong = attr(el('p', 'wrong'), 'role', 'alert');
      const world = el('input'), roll = text => { G.game.suggested = typed(); const s = G.game.reseed(text); if (s) { title.state = ''; tellTitle(); } };
      world.type = 'text'; world.id = 'world-seed'; world.maxLength = 24; world.autocomplete = 'off'; world.spellcheck = false; world.value = G.S ? G.S.seedName || G.S.seed || '' : ''; world.addEventListener('focus', () => world.select());
      world.addEventListener('change', () => roll(world.value)); world.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); roll(world.value); } });
      const seeds = el('div', 'seed-row', el('label', 'name-box', el('span', '', el('span', 'dim', 'Their world: a number, or any word'), world)), button('plain', () => roll(), icon('ui_star', 1), 'Another world'));
      const form = el('form', '', el('div', 'names', boxes.her.node, boxes.him.node), el('div', 'names', boxes.her2.node, boxes.him2.node), seeds, wrong, button('main big-key', () => {}, 'Begin'));
      form.lastChild.type = 'submit';
      form.addEventListener('submit', e => {
        e.preventDefault();
        const names = typed(), all = Object.keys(names), twice = all.find((k, i) => all.slice(0, i).some(j => names[j].toLowerCase() === names[k].toLowerCase()));
        if (twice) { put(wrong, 'Give them four different names, so that you can tell them apart.'); return boxes[twice].input.focus(); }
        G.game.start(names);
        note(touch.matches ? 'Drag to look around, pinch to come closer, and tap anybody to meet them.' : 'Drag to look around, scroll to come closer, and click anybody to meet them.', { pic: 'ui_center', ms: 12000 });
      });
      swap(title.box, line, G.game.broken ? el('p', 'wrong', 'The world saved here could not be opened, so a new garden is waiting.') : null, form, extra, installKey(), installLine());
    }
  }

  const cover = { node: null };
  function makeCover() {
    return cover.node = el('div', 'cover', el('div', 'panel cover-box', el('h2', 'title', 'Your world is open in another window'), el('p', '', 'It can only grow in one place at a time. The other window will stop when you play here.'), button('main big-key', () => G.game.resume(), 'Play here instead')));
  }

  /* ================================================================ keys */

  let byKeys = false;                                                                      // was the last thing touched the keyboard?
  const held = new Set();
  const WAY = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] };
  function typing(t) { return !!(t && t.closest && t.closest('input, textarea, select, [contenteditable]')); }
  function onKey(e) {
    const k = e.key.toLowerCase(), at = doc.activeElement, inUi = at && at !== doc.body && ui.contains(at);
    if (typing(e.target)) { if (k === 'escape') e.target.blur(); return; }
    if (k === 'tab' || k === 'enter') byKeys = true;
    if (k === 'enter' && !inUi && G.game && G.game.state === 'title') { const go = title.box.querySelector('.big-key'); if (go) go.click(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || !G.game || G.game.state !== 'playing' || ui.querySelector('dialog')) return;
    if (k === ' ') { if (byKeys && inUi && at.closest('button')) return; e.preventDefault(); return togglePause(); }
    if (k === 'escape') { if (speed.node.classList.contains('open')) mark(speed.node, 'open', false); else if (panel.stack.length) back(); else if (panel.open) closePanel(); return; }
    if (WAY[k]) { if (byKeys && inUi && panel.open && k.indexOf('arrow') === 0) return; e.preventDefault(); held.add(k); return; }
    if (k === '+' || k === '=' || k === '-' || k === '_') { e.preventDefault(); return zoom(k === '+' || k === '=' ? 1 : -1); }
    if (e.repeat) return;
    if (k === 'u' && G.view && G.view.skyView) { e.preventDefault(); return G.view.skyView(); }
    if (k === '6') { e.preventDefault(); journey.field.focus(); journey.field.select(); return; }
    const n = /^[1-5]$/.test(k) ? SPEEDS[+k] : null, tab = TABS.find(t => t.key === k);
    if (n) { e.preventDefault(); setSpeed(n); } else if (tab) { e.preventDefault(); clickTab(tab.id); }
  }
  function zoom(by) { if (G.view && G.view.zoomBy) G.view.zoomBy(by); }
  function pan(ms) {
    if (!held.size || !G.view || !G.view.pan) return;
    let x = 0, y = 0;
    held.forEach(k => { x += WAY[k][0]; y += WAY[k][1]; });
    if (!x && !y) return;
    G.view.pan(G.clamp(x, -1, 1) * ms * 0.75, G.clamp(y, -1, 1) * ms * 0.75);
  }

  /* ================================================================ putting it together */

  const ui = doc.getElementById('ui');
  const NOTICE = { birth: 'ui_baby', love: 'ui_heart', arrive: 'ui_traveler', death: 'ui_grave', era: 'ui_star' };

  function playing() { return !!G.S && !!G.game && G.game.state === 'playing'; }
  /* The simulation's own sentence, when it wrote one for this, and a plain one otherwise. */
  function told(kind, words) { const e = G.S.log.slice(-4).reverse().find(q => q.kind === kind && q.t >= G.S.tick - 2); return e ? e.text : words; }
  function tellGame() {
    const state = G.game ? G.game.state : 'playing', was = ui.dataset.state;
    if (state !== was) {
      ui.dataset.state = state;
      if (state === 'title') { title.state = ''; closeAll(); }
      if (state === 'playing' && was !== 'elsewhere' && !panel.open && !narrow.matches && window.innerWidth >= 1080 && recall('shut') !== '1') { const t = recall('tab'); openTab(TABS.some(q => q.id === t) ? t : 'inventions'); }
      show(title.node, state === 'title'); show(cover.node, state === 'elsewhere');
      if (state === 'playing') setTimeout(() => { if (!playing() || G.S.toldYear) return; G.S.toldYear = 1; note('A year has 365 days here. Press Weeks, or type a year under the date, whenever you want time to fly.', { pic: 'ui_moon', gold: true, ms: 13000 }); }, 20000);
      if (state === 'elsewhere') cover.node.querySelector('button').focus();
    }
    if (state === 'title') tellTitle();
    tellCover();
    tellSpeed();
    beat();
  }
  function closeAll() {
    ui.querySelectorAll('dialog').forEach(d => d.close());
    folded(); if (panel.view) { panel.view.node.remove(); panel.view = null; }
    dropCards(); panel.views = {}; panel.open = false; tellPanel();
    moment.wait = []; if (moment.card) { moment.card.remove(); moment.card = null; }
    ideas.cards.clear(); notes.wait = [];
  }
  function beat() {
    if (!playing()) return;
    try { tellClock(); tellJourney(); tellIdeas(); tellView(); } catch (e) { if (!beat.told) { beat.told = true; console.error(e); } }
  }

  let last = 0, beatAt = 0, drawAt = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const ms = Math.min(100, now - last); last = now; playFilms(now);
    if (!playing()) { held.clear(); return; }
    pan(ms);
    if (now - drawAt >= 80) {
      drawAt = now;
      drawDial(G.S.tick, now);
      if (panel.view && panel.view.draw && G.game.speed) panel.view.draw(Math.floor(now / 110));
    }
    if (now - beatAt >= 250) { tickMoment(Math.min(1000, now - beatAt)); beatAt = now; beat(); }
  }

  function listen() {
    G.on('game', tellGame);
    G.on('loaded', () => { panel.views = {}; const t = panel.tab, open = panel.open; closeAll(); if (open && playing()) openTab(t); fresh.clear(); title.state = ''; tellGame(); });
    /* Something that people elsewhere have had for years, and that somebody here has just thought of without knowing: a small notice, not the big moment. */
    G.on('new', e => {
      const by = G.person(e.by && e.by.id ? e.by.id : e.by), t = e.town || (by && towns().find(q => q.id === by.town));
      if (!e.again) fresh.set(e.id, performance.now()); if (t) fresh.set(t.id + ':' + e.id, performance.now());
      stale(); if (!playing()) return;
      if (!e.again) return celebrate(e.id);
      const first = known(e.id), home = first && towns().find(q => q.id === first.town);
      note((by ? by.name : 'Somebody') + ' has thought of ' + an(e.id) + (t ? ' in ' + inText(t.name) : '') + '. ' + (home && home !== t ? 'In ' + inText(home.name) + ' they' : 'Others') + ' have known it since year ' + G.date(first ? first.tick : 0).year + '.', { kind: 'again', pic: e.id, ms: 8000, act: () => openItem(e.id) });
    });
    G.on('idea', () => { if (playing()) tellIdeas(); });
    ['birth', 'death', 'love', 'arrive', 'focus', 'faith', 'rule', 'side', 'grudge', 'feud', 'idol', 'learn', 'lost', 'realm', 'bloc', 'moral'].forEach(k => G.on(k, stale));
    G.on('voyage', e => {
      const q = e.ship; stale();
      if (!playing() || q.why === 'trade' || q.why === 'war' || (q.why === 'explore' && e.what === 'home' && !q.news.length)) return;
      if (!told('voyage', '') && e.what !== 'land') return;                                // nobody had anything to say about it
      note(told('voyage', e.what === 'leave' ? shipName(q) + '.' : e.what === 'land' ? shipName(q) + (q.k === 'airplane' ? ': they have come down, and everybody is well.' : ': they have reached land.') : G.list(q.crew.map(id => (G.person(id) || {}).name).filter(Boolean)) + ' came home' + (q.news.length ? ' and told of ' + G.list(q.news.slice(0, 2)) + '.' : '.')), { kind: q.left ? 'apart' : 'voyage', pic: q.k === 'walk' ? 'ui_traveler' : q.k === 'airplane' ? 'airplane' : ANCHOR(), act: () => (G.byId(ships(), q.id) ? openShip(q.id) : openPerson(q.crew[0])) });
    });
    G.on('discover', e => { stale(); if (playing()) note(told('discover', G.list(e.land.by || []) + ' gave a place its name: ' + e.land.name + '.'), { pic: LAND(), gold: true, act: () => flyTo(e.land) }); });
    G.on('town', e => { stale(); if (playing()) note(told('town', 'A new town: ' + e.town.name + '.'), { pic: TOWN(), gold: true, ms: 9000, act: () => flyTo(e.town, e.town) }); });
    G.on('pact', e => { stale(); if (playing()) note(told('pact', 'Two towns came to an agreement.'), { pic: 'ui_scroll', gold: true, ms: 8000, act: () => openTown(e.league ? e.league.towns[0] : e.tie.a) }); });
    G.on('trip', t => { stale(); journey.field.value = ''; tellJourney(true); if (G.S.tick - t.tick > G.C.DAY * 3) tripReport(t); });
    G.on('work', e => {                                                                    // what somebody has dreamed of building: agreed, begun, done
      stale(); const w = e.work; if (!playing() || ['agreed', 'begun', 'done'].indexOf(e.what) < 0 || (w.k === 'more' && e.what !== 'done')) return;
      const b = w.parts.map(q => q.build && G.byId(G.S.builds, q.build)).filter(Boolean)[0], t = towns().find(q => q.id === w.town), said = told('work', '');
      if (said) note(said, { pic: G._works ? G._works.icon(w) : 'ui_idea', gold: e.what === 'done', ms: 9000, act: () => { if (b && t) { if (G.focus !== t.id) G.focusTown(t.id); openPlace(b.id); if (G.view) G.view.goTo(b.x + b.w / 2, b.y + b.h / 2, { ms: 900 }); } else openPerson(w.heir || w.by); } });
    });
    G.on('law', e => { stale(); if (playing() && (e.own || e.gone)) note(told('law', 'A town has changed its laws.'), { pic: e.gone ? 'ui_scroll' : 'ui_idea', gold: !e.gone, ms: 9000, act: () => openTown(e.town.id) }); });
    G.on('faith', e => { if (playing()) note(told('faith', 'Something new is believed here: ' + e.faith.name + '.'), { pic: e.faith.symbol, gold: true, ms: 11000, act: () => openFaith(e.faith.id) }); });
    G.on('war', e => {
      stale(); if (!playing() || e.what === 'home' || e.what === 'switch' || (e.what === 'muster' && e.friend)) return;
      const w = e.what, war = 'ui_war';
      if (w === 'muster') note('In ' + inText(G.town(e.trip.home).name) + ' people are taking their weapons down from the wall, to march on ' + inText(G.town(e.trip.to).name) + '.', { pic: war, ms: 10000, act: () => lookAt(e.trip) });
      else if (w === 'seen') note(e.trip.fight && !e.trip.fight.below ? told('war', 'Somebody is coming.') : 'There are strangers in ' + inText(G.town(e.trip.to).name) + '.', { pic: war, ms: 10000, act: () => lookAt(e.trip) });
      else if ((w === 'march' && e.trip.off) || (w === 'fight' && e.trip.fight && e.trip.fight.seen)) return;          // that has just been said
      else if (w === 'march') note(told('war', 'A town sends people to fight.'), { pic: war, ms: 8000, act: () => lookAt(e.trip) });
      else if (w === 'fight') note('There is fighting at ' + inText(G.town(e.trip.to).name) + '.', { pic: war, ms: 9000, act: () => lookAt(e.trip) });
      else if (w === 'peace' || w === 'free') note(told('peace', 'The war is over.'), { pic: 'ui_peace', gold: true, ms: 11000, act: () => openTown(e.tie.a) });
      else note(told('war', 'War.'), { pic: war, ms: 10000, act: () => openTown(e.by ? e.by.id : e.trip ? e.trip.to : e.tie.a) });
    });
    G.on('row', e => { stale(); if (playing()) note(told('row', 'Two towns have fallen out.'), { pic: 'ui_question', ms: 7000, act: () => openTown(e.tie.a) }); });
    G.on('log', e => {
      if (!playing() || !NOTICE[e.kind]) return;
      note(e.text, { who: e.kind === 'death' || e.kind === 'era' || e.kind === 'birth' ? null : (e.who || [])[0], pic: NOTICE[e.kind], gold: e.kind === 'era', cls: e.kind === 'love' ? 'love' : '' });
    });
    G.on('claude', () => { if (G.game && G.game.state === 'title') tellTitle(); if (menuTell) menuTell(); tellView(); });
    G.on('pick', q => {
      if (!playing()) return;
      if (!q) { if (panel.stack.length) { if (panel.stack[0].picked && !panel.stack[0].wasOpen) closePanel(); else closeCard(true); } return; }
      const wasOpen = panel.open;
      panel.stack = [];
      if (q.type === 'person') openPerson(q.id, { help: true }); else if (q.type === 'build') openPlace(q.id); else if (q.type === 'node') openNature(q.id); else if (q.type === 'animal') openAnimal(q.id); else if (q.type === 'ship') openShip(q.id);
      if (q.type === 'beast' && UI.beast) UI.beast(q.id);                                  // js/92-herds-ui.js
      if (panel.stack[0]) { panel.stack[0].picked = true; panel.stack[0].wasOpen = wasOpen; }
    });
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', e => held.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => held.clear());
    window.addEventListener('pointerdown', e => { byKeys = false; if (speed.node.classList.contains('open') && !speed.node.contains(e.target)) mark(speed.node, 'open', false); }, true);
    window.addEventListener('resize', () => { sizeLogo(); tellCover(); });
    narrow.addEventListener('change', () => tellPanel());
    phone.addEventListener('change', sizeDial);
  }

  UI.init = function () {
    if (UI.ready) return;
    UI.ready = true;
    if (G._.uiArt) G._.uiArt.dress();                                                     // the frames, js/90-ui-art.js
    ui.textContent = '';
    add(ui, [el('div', 'hud', makeClock(), makeSpeed(), makeZoom(), makeNotes(), makeIdeas()), makePanel(), makeMoment(), makeTitle(), makeCover()]);
    tellPanel();
    const drawLogo = () => { title.src = logoArt(); sizeLogo(); };
    if (doc.fonts && doc.fonts.load) Promise.all(['400', '600', '700'].map(w => doc.fonts.load(w + ' 16px "Pixelify Sans"', 'Year 25 BCEGZ'))).then(drawLogo, drawLogo); else drawLogo();
    listen();
    tellGame();
    requestAnimationFrame(frame);
  };
  /* For other files: open(tab), close(), item(id), person(id), place(id) show something in the panel; note(text, {who, pic}) is a
     small notice; celebrate(id) the big moment; picture(kind, what, scale) any icon, face or building as a canvas. */
  UI.open = openTab; UI.close = closePanel; UI.item = openItem; UI.person = openPerson; UI.place = openPlace; UI.ship = openShip; UI.faith = openFaith; UI.menu = openMenu;
  UI.note = note; UI.celebrate = celebrate; UI.ask = ask;
  UI.picture = (kind, what, scale) => kind === 'face' ? face(what, scale || 1) : pic(kind === 'build' ? G._.buildArt(what) : G.icon(what), scale || 1);
  /* The tools js/91-society-ui.js builds its cards with. It gives back UI.town(id, page), UI.side, UI.feud, UI.idol, UI.realm, UI.bloc, the parts for the cards of a person, a faith and an
     invention, UI.lists for the people tab, and the pictures and ways to go for its kinds of entries in the chronicle. Whatever is missing there is simply not shown here. */
  UI.kit = { townInView, fold, choiceRow, hush,
    el, add, button, attr, named, put, show, mark, swap, keep, paint, pic, icon, fit, cached, ghostArt, face, faceArt, stamp, known, allKnown, plural, lower, an, she, when, idOf, bar, note, told, playing,
    panel, openCard, openTab, tabView, follow, scroller, every, part, tile, tiles, faceTile, cardTitle, stage, scene, buildPicture, openItem, openPerson, openPlace, openFaith, openTown,
    towns, folkOf, manyTowns, ships, inText, mentions, sign, TOWN, flyTo, lookAt, keyOfEntry, followers
  };
})();
