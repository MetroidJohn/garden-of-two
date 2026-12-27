/* Garden of Two — on the card of a person: what they have with them, place by place, and what each thing does for them; and in the stores: how many are out, and with whom.
   Everything is asked from js/43-gear.js, the words are in js/46-talk-gear.js. Nothing in here changes the world. */
(function () {
  'use strict';
  const UI = G.ui, K = UI && UI.kit, W = G.GEARWORDS; if (!K || !W || !G.gearOf) return;
  const { el, button, put, show, keep, paint, icon, part, every } = K, ORDER = ['hand', 'back', 'belt', 'face', 'feet', 'wrap'];          // what they wear has its own place on the card
  const low = s => s.charAt(0).toLowerCase() + s.slice(1), fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] === undefined ? '' : o[k]), thing = id => low(G.nameOf(id));
  const NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], num = n => NUM[n] || String(n);
  /* What it does for whoever has it, in a few words. */
  function does(p, id) {
    const it = G.item(id), u = G.useOfGear(id), n = it.fx && it.fx.carry ? inTown(p, () => Math.round(G.carries(id))) : 0; if (n) return fill(W.does.carry, { n: num(n) }); if (u && W.does[u]) return W.does[u]; if (id === 'shield') return W.does.shield; if (id === 'ice_skates') return W.does.skate;
    if (/flute|drum|lyre/.test(id)) return W.does.play; const t = (G.INV[id] && G.INV[id].tool) || {}, l = Object.keys(t).sort((a, b) => t[b] - t[a]).map(r => W.does[r]).filter(Boolean); return l.length ? l.slice(0, 2).map((s, i) => i ? low(s) : s).join(', ') : it.kind === 'tool' ? W.does.cut : '';
  }
  function inTown(p, fn) { const back = G.hereTown(), t = G.town(p.town); let r; if (t && t !== back) { G.enterTown(t); r = fn(); G.enterTown(back); return r; } return fn(); }
  /* Everything somebody has on and with them: [{slot, id, place, whose}]. An empty place has no id. */
  function all(p) {
    const g = {}; G.gearOf(p).forEach(q => { g[q.slot] = q; });
    return ORDER.filter((s, i) => i < 4 || g[s]).map(s => { const q = g[s], id = q && q.id, o = q && q.of && !q.theirs && q.of !== 'loot' ? G.person(q.of) : null; return { slot: s, id: id && G.item(id) ? id : null, whose: !q ? '' : q.theirs ? W.own : o ? fill(W.lent, { q: o.name }) : '' }; });
  }
  function carries(p) { return inTown(p, () => G._gear.now(p)); }
  /* What they are waiting for, and with whom they share it. */
  function mind(p) {
    const w = p.want, t = G.town(p.town), out = []; if (w && w.how && w.q && W.want[w.how] && G.item(w.id)) { const q = G.person(w.q); if (q) out.push(fill(W.want[w.how], { x: thing(w.id), q: q.name, it: /s$/.test(thing(w.id)) ? 'them' : 'it' })); }
    (t && t.turns || []).forEach(x => { if ((x.a === p.id || x.b === p.id) && G.item(x.id)) { const q = G.person(x.a === p.id ? x.b : x.a); if (q) out.push(fill(W.turn[x.k], { x: thing(x.id), q: q.name })); } }); return out.join(' ');
  }
  UI.gearPart = function (p) {
    const cells = el('div', 'gear-places'), says = el('ul', 'gear-does'), note = el('p', 'dim'), her = K.she(p), box = part('What ' + her.she + ' has with ' + her.them, cells, says, note); box.classList.add('gear');
    return { node: box, tell: every(900, () => {
      const l = all(p), n = carries(p), bare = !l.some(q => (q.slot === 'hand' || q.slot === 'back') && q.id && G.item(q.id).fx && G.item(q.id).fx.carry);
      keep(cells, l, q => q.slot + ':' + (q.id || ''), q => { const e = q.id ? button('gear-cell', () => K.openItem(q.id), el('span', 'dim', W.place[q.slot]), el('span', 'plinth', icon(q.id, 2)), el('span', 'name', K.fold(G.nameOf(q.id)))) : el('div', 'gear-cell none', el('span', 'dim', W.place[q.slot]), el('span', 'plinth'), el('span', 'name dim', 'nothing')); return e; });
      const lines = l.filter(q => q.id).map(q => ({ k: q.slot + q.id + q.whose, id: q.id, name: G.nameOf(q.id), text: [does(p, q.id), q.whose].filter(Boolean).join(', ') + '.' })).filter(q => q.text.length > 1);
      show(says, lines.length > 0); keep(says, lines, q => q.k + q.text, q => el('li', '', el('b', '', q.name + '. '), el('span', '', q.text.charAt(0).toUpperCase() + q.text.slice(1))));
      put(note, [bare ? 'Nothing to carry things in. ' + fill(W.bare, { n: num(n) }) : 'Everything together: ' + num(n) + ' things at a time.', mind(p)].filter(Boolean).join(' '));
    }) };
  };
  /* ---- the stores: how many of it are out right now, and with whom ---- */
  UI.outWith = function (id) { const t = G.town(G.focus), n = (G.inUse(t)[id] || 0); if (!n) return ''; const l = G.whoHas(t, id).filter(p => !p.at).map(p => p.name); return n + ' out: ' + (l.length > 2 ? l.slice(0, 2).join(', ') + ' and ' + num(l.length - 2) + ' more' : l.join(' and ')); };
  UI.outIds = () => Object.keys(G.inUse(G.town(G.focus)));
  /* ---- what goes through somebody's head when the rack is empty ---- */
  const thought = G.thought; G.thought = function (p) {
    const w = p.want, n = G.S.tick >> 8, l = p.loot ? W.mind.loot : p.lost && !p.lost.n ? W.mind.lost : w && w.how ? W.mind[w.how] : null, id = p.loot ? p.loot.id : p.lost ? p.lost.id : w && w.id; if (!l || !l.length || !G.item(id) || G.hash(p.id, n, 11) > 0.6) return thought ? thought(p) : '';
    const q = G.person(w ? w.q : p.lost ? 0 : p.loot && p.loot.of), s = l.filter(x => q || x.indexOf('{q}') < 0); return s.length ? fill(s[Math.floor(G.hash(p.id, n, 12) * s.length)], { x: thing(id), q: q ? q.name : '' }) : thought ? thought(p) : '';
  };
})();
