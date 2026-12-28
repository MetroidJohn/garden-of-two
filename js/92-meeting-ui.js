/* Garden of Two — the card of a meeting on the road: who stood there on both sides, with what, what was said and what was done, who was hurt, what was left in the grass. While it is going on there are notices, and each of
   them has a button that goes there. On the page of a town, under war and peace, stand the places where its people have met somebody. js/49-meeting.js knows all of it, and nothing in here changes the world. */
(function () {
  'use strict';
  const UI = G.ui, K = UI && UI.kit; if (!K || !G.battlesNow) return;
  const { el, button, put, show, keep, paint, pic, icon, part, note, playing, every } = K, count = G.politics.count, low = t => (t ? t.name.replace(/^The /, 'the ') : 'somewhere'), town = id => (id ? G.byId(G.S.towns, id) : null), trip = id => G.byId(G.S.trips || [], id);
  const sheet = document.createElement('style'); sheet.textContent = '.field-side{display:grid;gap:6px;margin-top:12px}.field-side .head{display:flex;gap:9px;align-items:center;text-align:left;font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}.field-side .head b{font-weight:600;font-size:17px;line-height:1.1}.field-side .head .dim{display:block;font-size:14px;line-height:1.2}'
    + '.field-side .head:hover b,.field-side .head:focus-visible b{color:var(--gold)}.field-side .tile.down canvas,.field-side .late canvas{filter:grayscale(1);opacity:.6}.field-told{margin:6px 0 0;padding:0;list-style:none;display:grid;gap:7px;line-height:1.3}.field-told .when{display:block;color:var(--dim);font-size:13px}'
    + '.field-card .keys{display:flex;flex-wrap:wrap;gap:8px}.fields{margin:7px 0 0;padding:0;list-style:none;display:grid;gap:5px}.fields .person{width:100%}.note .note-go{align-self:center;flex:none;padding:3px 8px 7px;border:4px solid transparent;border-image:var(--b-main);color:var(--ink);font-size:14px;font-weight:600;line-height:1.1;white-space:nowrap}.note:hover .note-go{border-image:var(--b-mainlit)}';
  document.head.append(sheet);

  /* ---- to the place, up on the map or down on the ground ---- */
  function goTo(x, y) { if (K.panel.follow) K.follow(null); else if (G.view.follow) G.view.follow(null); G.view.flyTo(x, y); }
  function onMap(x, y) { if (!G.far) return; if (!G.far.on) { const w = G.view.where(); G.view.follow(null); G.far.open(w.x, w.y, null); } G.far.aim(x, y, 0.5, 1300); }
  function flagArt(t) { return (UI.flagOf && UI.flagOf(t)) || G.icon(G.art.icons.ui_town ? 'ui_town' : 'ui_center'); }

  /* ---- what there is to say about one side ---- */
  function arms(b, s) {
    const n = {}, more = { shield: 0, helmet: 0 }; b.sides[s].ids.forEach(id => { const w = b.arms[id]; if (!w) return; n[w.w] = (n[w.w] || 0) + 1; if (w.s) more.shield++; if (w.h) more.helmet++; });
    const say = (k, m) => (m > 1 ? count(m) + ' ' + (G.item(k) && !/^(bow|stick)$/.test(k) ? String(G.nameOf(k, 2)).toLowerCase() : G.politics.war.plural(k)) : k === 'stick' ? 'a stick' : G.an(k)), l = ['musket', 'sword', 'bow', 'stone_spear', 'wooden_spear', 'stick'].filter(k => n[k]).map(k => say(k, n[k])).concat(['shield', 'helmet'].filter(k => more[k]).map(k => say(k, more[k])));
    return l.length ? 'With ' + G.list(l) + '.' : '';
  }
  function whose(b, s) { return s === 'a' ? [town(b.a)] : b.towns.map(town).filter(Boolean); }
  function why(b, s) {
    if (s === 'a') return b.way === 'home' ? 'on the way home from ' + low(town(b.b)) : 'marching on ' + low(town(b.b)); const c = town(b.by); if (b.talk) return 'who had come to talk'; if (b.bars) return 'who did not want them on their land';
    return b.way === 'home' ? 'who had come after them' : c && c.id !== b.b ? 'who had come to stand by ' + low(town(b.b)) : 'who had come out to meet them';
  }
  /* How somebody has come out of it. */
  function fate(b, s, p, id) {
    const q = b.sides[s], n = p ? p.name : ''; if (q.dead.includes(n)) return 'died there'; if (q.held.includes(n)) return 'taken along'; if (q.hurt.includes(n)) return 'hurt'; if (b.st === 'over') return ''; const h = b.hp[id]; return b.st !== 'blows' ? '' : h > 0 && h < 45 ? 'tired' : h > 0 ? '' : 'hurt';
  }
  function sideOf(b, s) {
    const art = pic(flagArt(whose(b, s)[0]), 2), name = el('b', ''), sub = el('span', 'dim'), with0 = el('p', 'dim'), folk = K.tiles([], 'small'), lines = el('p', '');
    const node = el('section', 'field-side', button('head', () => { const t = whose(b, s)[0]; if (t) K.openTown(t.id); }, art, el('span', '', name, sub)), with0, folk, lines);
    return { node, tell() {
      const q = b.sides[s], l = whose(b, s), up = q.ids.filter(id => b.hp[id] > 0).length; paint(art, flagArt(l[0]), 2); put(name, G.cap(G.list(l.map(low))) + ': ' + q.n + (q.n === 1 ? ' person' : ' people')); put(sub, why(b, s) + (b.st === 'blows' && up < q.n ? '. ' + G.cap(count(up)) + ' still ' + (up === 1 ? 'stands' : 'stand') : '')); put(with0, b.talk && s === 'd' ? 'With empty hands.' : arms(b, s));
      keep(folk, q.ids.map((id, i) => ({ id, name: q.names[i], p: G.person(id), say: fate(b, s, G.person(id), id) })), r => r.id + r.say, r => { const n = r.p ? K.faceTile(r.p, r.say) : el('span', 'tile who late', el('span', 'name', r.name), r.say ? el('span', 'dim', r.say) : null); if (/^(hurt|died there|taken along)$/.test(r.say)) n.classList.add('down'); return n; });
      const out = []; if (q.dead.length) out.push(G.list(q.dead) + ' did not come home.'); if (q.held.length) out.push(G.list(q.held) + (q.held.length > 1 ? ' were' : ' was') + ' taken along by the others.'); put(lines, out.join(' ')); show(lines, !!out.length);
    } };
  }
  function goods(g) { const l = Object.keys(g || {}).filter(k => g[k] >= 1 && G.item(k)).slice(0, 6); return l.map(k => (g[k] > 1 ? count(Math.round(g[k])) + ' × ' : '') + String(G.nameOf(k, 2)).toLowerCase()); }

  /* ---- the card ---- */
  function titleOf(b) { return b.st === 'over' && b.name ? G.cap(b.name) : (b.st === 'blows' ? 'Fighting ' : 'Face to face ') + G.battlePlace(b).at; }
  UI.battle = function (id) {
    const b0 = G.battleOf(id); if (!b0) return; const v = { id: 'battle:' + id, name: titleOf(b0), title: K.cardTitle(titleOf(b0)) }, art = pic(G.icon('ui_war'), 4, 'thing'), how = el('p', 'doing'), where = el('p', 'dim'), a = sideOf(b0, 'a'), d = sideOf(b0, 'd'), told = el('ol', 'field-told'), left = K.tiles([], 'small'), leftPart = part('Left in the grass', left), gave = el('p', '');
    const at = () => G.battleAt(G.battleOf(id) || b0);
    v.node = K.scroller('card field-card', K.stage([art], 'night'), v.title, how, where, el('p', 'keys', button('key', () => goTo(at().x, at().y), icon('ui_war', 1), 'Go there'), button('quiet-key', () => onMap(at().x, at().y), 'Show it on the map')), a.node, d.node, gave, leftPart, part('How it went', told));
    v.tell = every(600, () => {
      const b = G.battleOf(id) || b0, near = town(b.place.near), w = G._.meetingArt && b.st === 'over' ? G._.meetingArt.sign(b, 0) : null; if (w && art._w !== w) { art._w = w; paint(art, w, 4); } put(v.title, titleOf(b)); v.name = titleOf(b); put(how, G.battleLine(b));
      put(where, G.battlePlace(b).on + (near ? ' Near ' + low(near) + '.' : '') + ' ' + K.when(b.since) + ', in ' + b.what + '.'); a.tell(); d.tell(); keep(told, b.story || [], (q, i) => i + ':' + q.t, q => el('li', '', el('span', 'when', K.when(q.t)), q.text));
      const g = goods(b.gave), l = Object.keys(b.left || {}).filter(k => G.item(k)); put(gave, g.length ? (b.how === 'ransom' ? 'Given: ' : 'Taken back: ') + G.list(g) + '.' : ''); show(gave, !!g.length); keep(left, l, k => k + b.left[k], k => K.tile(k, { n: b.left[k], scale: 2 })); show(leftPart, l.length > 0);
    });
    K.openCard(v);
  };

  /* ---- on the page of a town: js/91-society-ui.js puts it under war and peace ---- */
  UI.fieldPart = function (t) {
    const list = el('ul', 'fields'), head = el('p', 'dim', 'Met on the way:'), node = el('div', '', head, list); show(node, false);
    return { node, tell() {
      const l = (G.S.battles || []).filter(b => (b.st !== 'over' || b.name) && (b.a === t.id || b.b === t.id || b.towns.includes(t.id)) && (b.round || b.st !== 'over' || G.since(b.over) < 1)).slice(-6).reverse(); show(node, l.length > 0);
      keep(list, l, b => b.id, b => { const name = el('b', 'name'), say = el('span', 'dim'), li = el('li', '', button('person', () => UI.battle(b.id), el('span', 'badge', icon('ui_war', 2)), el('span', 'words', name, say))); Object.assign(li, { _n: name, _s: say }); return li; }, (li, b) => { put(li._n, titleOf(b)); put(li._s, (b.st === 'over' ? 'Year ' + G.dateAt(G.cal(b.over)).year + '. ' : '') + G.battleLine(b)); });
    } };
  };

  /* ---- notices ---- */
  let last = 0; const pin = 'ui_war', go = 'Go there';
  function spotOf(t) { return t.spot && t.st !== 'back' ? t.spot : t; }
  G.on('field', e => {
    if (!playing()) return; const b = e.battle, fly = (G.S.flow || 1) > 2; if (fly && !(e.what === 'over' && b && b.round)) return;          // while years fly by, only what one will still hear about later
    if (e.what === 'news') { if (e.text) note(e.text, { pic: pin, ms: 9000, go, act: () => { const t = trip(e.trip.id); if (t) goTo(t.x, t.y); else K.openTown(e.town.id); } }); }
    else if (e.what === 'out') note(e.text || K.told('war', 'Somebody goes out to meet them.'), { pic: pin, ms: 11000, go: 'Show me where', act: () => { const t = trip(e.trip && e.trip.id), s = t && spotOf(t); if (s) onMap(s.x, s.y); else K.openTown(e.town.id); } });
    else if (e.what === 'talk') note(K.told('war', 'Somebody goes out to talk to them.'), { pic: 'ui_peace', ms: 10000, go: 'Show me where', act: () => { const t = trip(e.trip.id), s = t && spotOf(t); if (s) onMap(s.x, s.y); else K.openTown(e.town.id); } });
    else if (e.what === 'wall') note(K.told('war', G.cap(low(e.town)) + ' waits behind its doors.'), { pic: pin, ms: 7000, act: () => K.openTown(e.town.id) });
    else if (e.what === 'met') { last = performance.now(); note(K.told('war', 'Two bands have met on the road.'), { pic: pin, ms: 12000, go, act: () => { const q = G.battleAt(b); goTo(q.x, q.y); } }); }
    else if (e.what === 'blows' && performance.now() - last > 9000) note('They are fighting ' + G.battlePlace(b).at + '.', { pic: pin, ms: 9000, go, act: () => { const q = G.battleAt(b); goTo(q.x, q.y); } });          // not in one breath with the last one
    else if (e.what === 'over' && b.how !== 'peace') note(b.text || K.told('war', 'It is over.'), { pic: b.how === 'truce' ? 'ui_peace' : pin, gold: !!b.round, ms: 13000, go: 'Who was there', act: () => UI.battle(b.id) });
  });
})();
