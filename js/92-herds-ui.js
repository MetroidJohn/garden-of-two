/* Garden of Two — the card of an animal: what it looks like, how old it is and whose, its temper, what it gives, its mother and its father, its young, and what has happened to it; the part "Animals" on the page
   of a town; and on the card of a person, theirs. js/29-herds.js knows it all (design/HERDS.md). Nothing in here changes the world. */
(function () {
  'use strict';
  const UI = G.ui, K = UI && UI.kit; if (!K || !G._.beastArt) return;
  const { el, button, put, show, swap, keep, paint, pic, icon, fit, part, every, note, bar, when, tiles, tile, face } = K, NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], num = n => NUM[n] || String(n), cap = s => G.cap(s);
  const sheet = document.createElement('style'); sheet.textContent = '.beasts { display: flex; flex-wrap: wrap; gap: 6px; align-items: flex-end; } .beast { display: grid; justify-items: center; align-content: end; gap: 3px; min-width: 48px; padding: 4px 6px 2px; border: 4px solid transparent; border-image: var(--b-tag); font-size: 14px; line-height: 1.1; text-align: center; } button.beast:hover { border-image: var(--b-taglit); } button.beast > .px { transition: transform .1s steps(2); } button.beast:hover > .px { transform: translateY(-2px); } .beast .dim { font-size: 13px; } .beast.gone canvas { opacity: 0.55; } .kin { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; } .kin .beast { min-height: 92px; } .traits { display: grid; gap: 5px; } .traits li { display: grid; grid-template-columns: 84px 1fr; align-items: center; gap: 9px; font-size: 15px; } .flock { display: grid; gap: 9px; }';
  document.head.append(sheet);

  /* ---- words, where js/29-herds.js has none yet ---- */
  const HE = { dog: 'dog', goat: 'billy goat', sheep: 'ram', pig: 'boar', cow: 'bull', hen: 'cock', donkey: 'donkey', horse: 'stallion' }, SHE = { dog: 'dog', goat: 'goat', sheep: 'ewe', pig: 'sow', cow: 'cow', hen: 'hen', donkey: 'jenny', horse: 'mare' }, YOUNG = { dog: 'puppy', goat: 'kid', sheep: 'lamb', pig: 'piglet', cow: 'calf', hen: 'chick', donkey: 'donkey foal', horse: 'foal' };
  const MANY = { dog: 'dogs', goat: 'goats', sheep: 'sheep', pig: 'pigs', cow: 'cows', hen: 'hens', donkey: 'donkeys', horse: 'horses' }, WILDLY = { dog: 'wolf', cow: 'aurochs', pig: 'wild boar', hen: 'jungle hen' };
  const beast = id => (id && ((G.beast && G.beast(id)) || (G.beastOnce && G.beastOnce(id)) || G.byId(G.S.beasts || [], id))) || null, look = b => G._.beastLook(b), wild = b => b.st === 'wild' && !b.town;
  const kindOf = b => wild(b) ? WILDLY[b.k] || 'wild ' + b.k : look(b).young ? YOUNG[b.k] || b.k : (b.sex === 'm' ? HE : SHE)[b.k] || b.k;
  const nameOf = b => b.name || (b.k === 'hen' && b.n > 1 ? cap(num(b.n)) + ' hens' : cap(kindOf(b))), age = b => b.born === undefined || b.gone ? null : Math.max(0, G._.beastAge(b));
  function old(b) { const a = age(b); if (a === null) return ''; if (a < 0.08) return 'only just born'; if (a < 0.9) { const m = Math.max(1, Math.round(a * 12)); return m === 1 ? 'one month old' : num(m) + ' months old'; } const y = Math.floor(a + 0.1); return y <= 1 ? 'a year old' : num(y) + ' years old'; }
  const said = (fn, other) => { const r = G.S.rng; let x; try { x = fn(); } catch (e) { if (!said.told) { said.told = 1; console.error(e); } x = other; } G.S.rng = r; return x; };
  function temper(b) {
    const g = b.g || {}, t = b.trust || 0, c = (g.calm === undefined ? 0.4 : g.calm) * 0.6 + t * 0.5; if (wild(b)) return t > 0.15 ? 'Wild. It has got used to somebody sitting in the grass.' : 'Wild. It runs before anybody is close enough to count its legs.';
    return c > 0.72 ? 'As calm as a stone in the sun. A child can lead it.' : c > 0.5 ? 'Good-natured, with days on which it is not.' : c > 0.3 ? 'Nervous. It likes to see everybody\u2019s hands.' : 'Hardly tame. Nobody stands behind it twice.';
  }
  function gives(b) { const l = [], y = look(b).young, g = b.g || {}; if (wild(b) || y) return l; if (b.sex === 'f' && (b.k === 'cow' || b.k === 'goat' || b.k === 'sheep') && b.last && b.last.calf !== undefined && b.last.calf !== null) l.push(['milk', g.milk > 0.6 ? 'A great deal of milk' : 'Milk']); if (b.k === 'sheep') l.push(['wool', g.wool > 0.6 ? 'Long, thick wool' : g.wool > 0.36 ? 'Wool, once a year' : 'A handful of wool in spring']); if (b.k === 'hen') l.push(['egg', 'Eggs']); return l.map(q => [q[0] === 'egg' && !G.item('egg') ? null : q[0], q[1]]); }
  function doing(b) {
    const p = b.with ? G.person(b.with) : null, n = p ? p.name : 'somebody'; if (wild(b)) return (b.mood && G._.wildWords && (G._.wildWords(b) || {}).now) || ''; if (b.sick && b.sick > G.cal()) return 'It is not well.'; if (b.young && b.young.due) return { horse: 'She carries a foal.', donkey: 'She carries a foal.', cow: 'She carries a calf.', sheep: 'She carries a lamb.', goat: 'She carries a kid.', pig: 'There will be piglets.', dog: 'There will be puppies.', hen: 'She sits on her eggs.' }[b.k] || 'There will be young ones.';
    return b.st === 'ridden' ? n + ' is riding it right now.' : b.st === 'led' ? n + ' has it on a rope.' : b.st === 'pulling' ? 'It is pulling, and ' + n + ' walks behind and talks to it.' : b.st === 'stable' ? 'It stands in the stable.' : b.st === 'away' ? 'It is on a journey.' : 'It is out on the grass.';
  }

  /* ---- a small picture, and a button with one ---- */
  function shot(b, how) { const l = look(b); return said(() => G._.beastArt(l.k, Object.assign({}, l, { pose: how || 'stand', frame: 0, dir: 2 })).img, null) || G.icon('ui_heart'); }
  function chip(b, scale, extra) { const c = pic(shot(b), scale), n = el('span', 'name', nameOf(b)), box = button('beast' + (b.gone ? ' gone' : ''), () => openBeast(b.id), c, n, extra ? el('span', 'dim', extra) : null); box.title = nameOf(b) + (age(b) === null ? '' : ', ' + old(b)); return box; }
  const key = b => b.id + ':' + (b.name || '') + ':' + (look(b).young ? 'y' : '') + (look(b).shorn ? 's' : '') + (b.n || ''), small = n => n > 9 ? 1 : 2;

  /* ================================================================ the card */
  function openBeast(id) {
    const b = beast(id); if (!b) return; const v = { id: 'beast:' + id, name: nameOf(b), title: K.cardTitle(nameOf(b)), mark: { type: 'beast', id } }, src = shot(b), art = pic(src, Math.max(3, Math.min(7, fit(src, 300, 170, 7))), 'thing');
    const what = el('p', 'have'), now = el('p', 'dim'), whose = el('div', 'chips'), mood = el('p'), give = el('div', 'chips'), traits = el('ul', 'traits'), kin = el('div', 'kin'), kids = el('div', 'beasts'), tale = el('ul', 'past plain-past');
    const pTemper = part('Its temper', mood), pGive = part('What it gives', give), pTraits = part('What it has from its parents', traits), pKin = part('Mother and father', kin), pKids = part('Its young', kids), pTale = part('What has happened to it', tale);
    v.node = K.scroller('card beast-card', K.stage([K.scene(art)]), v.title, what, now, whose, pTemper, pGive, pKin, pKids, pTraits, pTale);
    const BARS = [['size', 'Size'], ['calm', 'Calm'], ['milk', 'Milk'], ['wool', 'Wool'], ['fast', 'Speed']], bars = {};
    v.tell = every(900, () => {
      const c = beast(id); if (!c) { put(now, 'It is not here any more.'); return; } const l = look(c), n = nameOf(c); put(v.title, n); v.name = n; paint(art, shot(c), art._scale);
      const w = !c.gone && G.beastWords ? said(() => G.beastWords(c), null) : null, more = Array.isArray(w) ? w.slice(1).filter(s => !/^(Gives|Belongs|It belongs)/.test(s)) : [];
      put(what, Array.isArray(w) && w.length ? w[0] + (l.k === 'aurochs' ? ' One day, after a very long time, somebody will call its great-great-grandchildren cows.' : '') : cap(kindOf(c)) + (age(c) === null ? '' : ', ' + old(c)) + '.' + (l.k === 'aurochs' ? ' One day, after a very long time, somebody will call its great-great-grandchildren cows.' : '')); const d = c.gone ? 'It is no longer alive.' : [more.some(s => /expecting|not well/.test(s)) && /^(She|There|It is not well)/.test(said(() => doing(c), '')) ? '' : said(() => doing(c), '')].concat(more).filter(Boolean).join(' '); put(now, d); show(now, !!d);
      const own = c.own ? G.person(c.own) : null, home = c.town ? G.town(c.town) : null; keep(whose, [own && { k: 'p' + own.id, go: () => K.openPerson(own.id), art: face(own, 1), text: own.name + '\u2019s own' }, !own && home && { k: 't' + home.id, go: () => K.openTown(home.id), art: icon('ui_town', 1), text: 'Belongs to ' + K.inText(home.name) }].filter(Boolean), q => q.k, q => button('chip', q.go, q.art, el('span', 'text', q.text))); show(whose, !!(own || home));
      put(mood, temper(c)); show(pTemper, !c.gone);
      const g = c.gone ? [] : gives(c); show(pGive, g.length > 0); keep(give, g, q => q.join(), q => el('span', 'chip', q[0] && G.item(q[0]) ? icon(q[0], 1) : null, el('span', 'text', q[1])));
      const folks = [[c.mom, 'Mother'], [c.dad, 'Father']].map(q => ({ id: q[0], who: q[1], b: beast(q[0]) })).filter(q => q.id); show(pKin, folks.length > 0); keep(kin, folks, q => q.who + q.id + (q.b ? key(q.b) : ''), q => q.b ? chip(q.b, 2, q.who) : el('div', 'beast gone', el('span', 'name dim', 'Nobody remembers'), el('span', 'dim', q.who)));
      const young = (G.S.beasts || []).filter(q => q.mom === id || q.dad === id).slice(0, 12); show(pKids, young.length > 0); keep(kids, young, key, q => chip(q, small(young.length)));
      const t = c.g ? BARS.filter(q => c.g[q[0]] !== undefined && (q[0] !== 'milk' || /cow|goat|sheep/.test(c.k)) && (q[0] !== 'wool' || c.k === 'sheep') && (q[0] !== 'fast' || /horse|dog|donkey/.test(c.k))) : []; show(pTraits, t.length > 0 && !c.gone && c.k !== 'hen'); keep(traits, t, q => q[0], q => { const m = bars[q[0]] = bar(); return el('li', '', el('span', 'dim', q[1]), m.node); }); t.forEach(q => { if (bars[q[0]]) bars[q[0]].set(c.g[q[0]]); });
      const s = (c.story || []).slice().reverse(); show(pTale, s.length > 0); keep(tale, s, q => q.t + q.text, q => el('li', '', el('span', 'text', q.text), el('span', 'when', when(q.t))));
    });
    K.openCard(v);
  }
  UI.beast = openBeast;

  /* ================================================================ the page of a town */
  const ORDER = ['horse', 'donkey', 'cow', 'pig', 'sheep', 'goat', 'dog', 'hen'];
  function townPart(t) {
    const words = el('p'), more = el('p', 'dim'), box = el('div', 'flock'), node = part('Animals', words, box, more);
    return { node: show(node, false), tell: every(1500, () => {
      const l = (G.beastsOf ? G.beastsOf(t) : (G.S.beasts || []).filter(b => b.town === t.id)), by = {}; show(node, l.length > 0); if (!l.length) return; let n = 0; l.forEach(b => { (by[b.k] || (by[b.k] = [])).push(b); n += b.n || 1; });
      const kinds = ORDER.filter(k => by[k]), count = k => by[k].reduce((m, b) => m + (b.n || 1), 0), list = kinds.map(k => count(k) === 1 ? (k === 'donkey' || k === 'dog' || k === 'pig' || k === 'hen' || k === 'sheep' || k === 'goat' || k === 'horse' || k === 'cow' ? 'one ' + k : k) : num(count(k)) + ' ' + MANY[k]);
      const w = G.herdWords ? said(() => G.herdWords(t), null) : null, text = typeof w === 'string' ? w : Array.isArray(w) ? w.join(' ') : w && (w.text || w.words) || ''; put(words, text || (n === 1 ? 'One animal lives with them: ' : cap(num(n)) + ' animals live with them: ') + (list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1] : list[0]) + '.');
      const h = t.herd || {}, grass = h.fodder === undefined ? '' : h.fodder < 0.25 ? 'The land around the pens is eaten bare.' : h.fodder < 0.55 ? 'The grass around the pens is getting short.' : ''; put(more, grass); show(more, !!grass && !text);
      keep(box, kinds, k => k, k => { const r = el('div', 'beasts'); r._k = k; return r; }, (r, k) => { const m = by[k].slice().sort((a, b) => look(a).young - look(b).young || a.born - b.born), s = small(l.length > 14 ? 10 : m.length); keep(r, m.slice(0, 16), q => key(q) + s, q => chip(q, s)); });
    }) };
  }
  UI.herdPart = function (t, near) { const h = townPart(t), was = near.node, tell = near.tell, both = el('div'); both.style.display = 'contents'; both.append(was, h.node); near.node = both; near.tell = force => { tell(force); h.tell(force); }; };

  /* ================================================================ the card of a person */
  function theirs(p) {
    const box = el('div', 'beasts'), node = part('Animals', box);
    return { node: show(node, false), tell: every(1200, () => { const l = (G.S.beasts || []).filter(b => b.own === p.id || b.with === p.id).slice(0, 12); show(node, l.length > 0); keep(box, l, key, b => chip(b, small(l.length), b.st === 'ridden' && b.with === p.id ? 'rides it now' : b.with === p.id ? 'on the rope' : '')); }) };
  }
  const gear = UI.gearPart; UI.gearPart = function (p) { const a = gear ? gear(p) : null, b = theirs(p), both = el('div'); if (!a) return b; both.style.display = 'contents'; both.append(a.node, b.node); return { node: both, tell: force => { a.tell(force); b.tell(force); } }; };

  /* ================================================================ the chronicle, and notices */
  const kinds = Object.keys(MANY), art1 = UI.entryArt; UI.entryArt = e => {
    if (e.kind !== 'herd') return art1 ? art1(e) : null; if (e.what && G.item(e.what)) return icon(e.what, 2); const b = e.beast ? beast(e.beast) : null; if (b) return pic(shot(b), 1);
    const k = kinds.indexOf(e.what) >= 0 ? e.what : kinds.find(q => new RegExp('\\b(' + [q, HE[q], SHE[q], YOUNG[q], MANY[q]].join('|') + ')\\b', 'i').test(e.text || '')); if (!k) return icon('ui_heart', 2); const c = G._.BEASTCOATS[k][1]; return pic(said(() => G._.beastArt(k, { coat: { base: c[0], spots: c[1], mane: c[2] }, bred: 1 }).img, null) || G.icon('ui_heart'), 1);
  };
  G.on('beast', e => {
    if (!K.playing() || !e || !e.b || e.what !== 'tamed') return; const b = e.b, f = G.S.herds && G.S.herds.first && G.S.herds.first[b.k], first = f ? f.t === G.S.tick : (G.S.beasts || []).filter(q => q.k === b.k && q.town).length <= 1; if (!first) return;
    note((e.p ? e.p.name : 'Somebody') + (b.k === 'dog' ? ' has a wolf that stays by the fire. Let us call it a dog.' : ' has brought home the first ' + b.k + '.'), { kind: 'herd', art: shot(b), gold: true, ms: 9000, act: () => openBeast(b.id) });
  });
})();
