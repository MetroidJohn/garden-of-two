/* Garden of Two — forty towns on the screen. The list of all towns: the largest, the nearest, the newest or by country, with a field to look for one by its name or by somebody who founded it, and below it the
   places where nobody lives anymore. On the card of a town, why it was founded and how the first years go; on the card of a person, that they mean to leave. js/49-yonder.js knows all of it, and nothing in here
   changes the world. */
(function () {
  'use strict';
  const UI = G.ui, K = UI && UI.kit; if (!K || !UI.townLine) return;
  const { el, button, put, show, keep, paint, pic, icon, part, every, named, attr, plural } = K, low = n => String(n).replace(/^The /, 'the '), ask = (fn, other) => { try { return fn(); } catch (e) { if (!ask.told) { ask.told = 1; console.error(e); } return other; } };
  const sheet = document.createElement('style'); sheet.textContent = '.all-towns .tools{display:grid;gap:8px;margin-bottom:10px}.all-towns .group{margin:10px 0 2px;color:var(--dim);font-size:15px}.all-towns .group:first-child{margin-top:0}.town-pick .all,.pick.all{color:var(--ink);border-image:var(--b-paper)}'
    + '.ruin{display:grid;gap:2px;padding:4px 8px 5px;border:4px solid transparent;border-image:var(--b-tag);color:var(--dim);font-size:14px;line-height:1.25}.ruin:hover{border-image:var(--b-taglit);color:var(--text)}.ruin b{color:var(--text);font-weight:600;font-size:16px}.town-why{margin-top:4px}.town-care{margin-top:2px}';
  document.head.append(sheet);
  const year = t => G.date(Math.max(0, t || 0)).year, spot = t => ({ x: G.P.wrap((t.cx || 0) * G.P.CW + (t.camp ? t.camp.x : t.x)), y: (t.cy || 0) * G.P.CH + (t.camp ? t.camp.y : t.y) });
  /* How many live where, counted once for all of them. */
  function heads() { const n = {}; G.S.people.forEach(p => { const q = p.guest && G.trip ? G.trip(p.guest) : null, id = q ? q.home : p.town; n[id] = (n[id] || 0) + 1; }); return n; }
  UI.heads = heads;
  /* The largest first, and the one in view before all others. */
  UI.bySize = l => { const n = heads(), here = K.townInView(); return l.slice().sort((a, b) => (b === here) - (a === here) || (n[b.id] || 0) - (n[a.id] || 0) || a.founded - b.founded); };

  let mode = 'size', words = '';
  UI.showTowns = function () {
    const v = { id: 'all-towns', name: 'all towns', title: K.cardTitle('Towns') }, find = named(el('input'), 'Look for a town'), clear = button('quiet-key', () => { find.value = words = ''; v.tell(true); find.focus(); }, 'Clear'), box = el('div', 'town-groups'), none = el('p', 'dim'), sum = el('p', 'dim'), empty = el('div', 'folk-rows'), gone = part('Where nobody lives anymore', empty);
    find.type = 'search'; find.id = 'find-town'; find.placeholder = 'Search by name, founder or country'; find.autocomplete = 'off'; find.maxLength = 40; find.value = words; find.addEventListener('input', () => { words = find.value; v.tell(true); });
    const modes = K.choiceRow('Order', [['size', 'Largest'], ['near', 'Nearest'], ['new', 'Newest'], ['land', 'By country']], () => mode, m => { mode = m; v.tell(true); });
    v.node = K.scroller('card all-towns', v.title, sum, el('div', 'tools', el('div', 'search', find, clear), modes.node), none, box, gone);
    v.tell = every(1200, () => {
      const S = G.S, n = heads(), here = K.townInView(), a = here && spot(here), away = t => { const q = spot(t); return a ? G.P.dist(a.x, a.y, q.x, q.y) : 0; }, w = words.trim().toLowerCase(), realm = t => (G.realmOf && G.realmOf(t)) || null;
      const by = t => (t.founders || []).map(id => (G.person(id) || {}).name || '').join(' '), hit = t => !w || (t.name + ' ' + by(t) + ' ' + ((realm(t) || {}).name || '')).toLowerCase().includes(w); if (modes.tell) modes.tell(); show(clear, !!words);
      let l = K.towns().filter(hit); const land = r => r ? K.towns().reduce((m, t) => m + (realm(t) === r ? n[t.id] || 0 : 0), 0) : -1;
      l.sort(mode === 'near' ? (p, q) => away(p) - away(q) : mode === 'new' ? (p, q) => q.founded - p.founded : mode === 'land' ? (p, q) => land(realm(q)) - land(realm(p)) || (n[q.id] || 0) - (n[p.id] || 0) : (p, q) => (n[q.id] || 0) - (n[p.id] || 0) || p.founded - q.founded);
      put(sum, plural(K.towns().length, 'town', 'towns') + ', ' + plural(S.people.length, 'person', 'people') + (S.realms && S.realms.some(r => r.ended === undefined) ? ', ' + plural(S.realms.filter(r => r.ended === undefined).length, 'country', 'countries') : '') + '.');
      put(none, l.length ? '' : 'No town by that name, and nobody of that name has founded one.'); show(none, !l.length);
      const groups = []; l.forEach(t => { const r = mode === 'land' ? realm(t) : null, k = mode === 'land' ? (r ? 'r' + r.id : 'alone') : 'all'; let g = groups.find(q => q.k === k); if (!g) groups.push(g = { k, r, l: [] }); g.l.push(t); });
      keep(box, groups, g => g.k, g => el('div', '', mode === 'land' ? el('h3', 'group', g.r ? G.cap(g.r.name) : 'On their own') : null, el('ul', 'folk-rows')), (d, g) => { UI.rowsOf(d.lastChild, g.l.map(t => { const o = UI.townLine(t); if (mode === 'near' && t !== here) { const days = Math.max(1, Math.round(away(t) / G.P.STEP)); o.lines = [[(days === 1 ? 'A day' : days + ' days') + ' on foot from ' + low(here.name) + '.', 'dim']]; } else if (mode === 'new') o.lines = [[(t === S.towns[0] ? 'Where it all began.' : 'Since year ' + year(t.founded) + '. ' + (G.whyTown && G.whyTown(t) || '')), 'dim']]; return o; })); });
      const r = (S.ruins || []).filter(q => !w || q.name.toLowerCase().includes(w)).slice().sort((p, q) => q.until - p.until); show(gone, r.length > 0);
      keep(empty, r, q => q.id + ':' + q.until, q => { const b = button('ruin', () => openRuin(q), el('b', '', q.name), el('span', '', ruinLine(q))); return b; });
    });
    K.openCard(v); if (!words) setTimeout(() => { if (matchMedia('(pointer: fine)').matches) find.focus({ preventScroll: true }); }, 60);
  };
  function ruinLine(r) { const a = year(r.from), b = year(r.until); return 'Year ' + a + (a === b ? '' : ' to ' + b) + '. ' + (r.how === 'empty' ? 'The last one died here.' : r.how === 'last' ? 'The last ones left for ' + low(r.toName) + '.' : 'They gave up and went to ' + low(r.toName) + '.'); }
  /* What was there once. */
  function openRuin(r) {
    const q = spot(r), gone = r.builds.length, v = { id: 'ruin:' + r.id, name: r.name, title: K.cardTitle(r.name) };
    v.node = K.scroller('card ruin-card', v.title, el('p', 'dim', 'Nobody lives here anymore'), el('p', '', ruinLine(r)), r.why && r.why.text ? el('p', '', r.why.text) : null, r.last && r.last.length ? el('p', '', 'The last ones were ' + G.list(r.last.slice(0, 4)) + (r.last.length > 4 ? ' and some others' : '') + '.') : null,
      el('p', 'dim', gone ? plural(gone, 'wall or roof', 'walls and roofs') + ' may still stand for a while. The name stays.' : 'There is nothing left to see but the name.'), button('quiet-key', () => { if (G.far) { if (!G.far.on) { const w = G.view.where(); G.view.follow(null); G.far.open(w.x, w.y, null); } G.far.aim(q.x, q.y, 1, 1300); } }, 'Show it on the map'), button('quiet-key', () => UI.showTowns(), 'All towns'));
    v.tell = () => {}; K.openCard(v);
  }
  UI.ruin = id => { const r = (G.S.ruins || []).find(q => q.id === id); if (r) openRuin(r); };

  /* ---- on the card of a town: why, and how it goes in the first years ---- */
  UI.whyLine = function (t) {
    const why = el('p', 'town-why'), care = el('p', 'dim town-care'), plan = el('p', 'dim town-care'), node = el('div', '', why, care, plan);
    return { node, tell() {
      const w = ask(() => G.whyTown(t), null), c = ask(() => G.careOf(t), null), q = ask(() => G.partsIn(t)[0], null), p = q && G.person(q.by); put(why, w || ''); show(why, !!w); put(care, t.over ? 'They are giving it up.' : c ? c.text : ''); show(care, !!(t.over || c));
      put(plan, p ? p.name + (q.with.length ? ' and ' + plural(q.with.length, 'other', 'others') : '') + ' would like to leave and begin somewhere else.' : ''); show(plan, !!p); show(node, !!(w || c || p || t.over));
    } };
  };
  /* ---- on the card of a person ---- */
  UI.leavePart = function (p) {
    const text = el('p', ''), more = el('p', 'dim'), box = part('Means to leave', text, more);
    return { node: show(box, false), tell: every(1500, () => { const q = p.died === undefined && ask(() => G.partWord(p), null); show(box, !!q); if (!q) return; put(text, q.text); put(more, q.lead ? (q.n ? plural(q.n, 'person wants', 'people want') + ' to come along.' : 'Nobody has said yet that they will come along.') : ''); show(more, !!q.lead); }) };
  };
  G.on('townover', e => { if (!K.playing || !K.playing()) return; K.note(e.name + ' is empty now' + (e.to ? '. They went to ' + low(e.to.name) + '.' : '.'), { pic: K.TOWN(), ms: 9000, act: () => UI.ruin(e.id) }); });
})();
