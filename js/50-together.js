/* Garden of Two — one world on several cores. design/CORES.md says who lives what, and when.

   Every copy has the whole world. For one span of time each of them lives its own towns (G.mine, G.owns in js/00-core.js), and then they tell each other what has changed. This file is what all of them
   have in common, in the page, in a helper and in Node: a memory of how the world was when all copies were the same, the difference to it, the putting together of several differences, one number for a
   whole world, and who gets which town. js/97-crew.js is the page's side of it, js/helper.js the other one.

   The memory ("was") is the one thing all copies agree on. A difference is written against it. When all differences are there, every copy adds them to its memory in the same order, by the same rules, and
   its world follows. So all of them end up with the same world, to the letter, whoever has lived what. What somebody does to the world of the page in the meantime, a note for instance, is simply part of
   the page's next difference. */
(function () {
  'use strict';
  var C = G.C;

  /* ================================================================ how it was
     o: the thing itself. k: the names of its fields, null for a list, 0 for a long row of numbers. v: what they were; for things in things, their own memory. While differences are put together, k2 and v2
     are how it is by now, and v is still how it was, so that one can see when two copies have changed the same. */
  function Was(o, k, v) { this.o = o; this.k = k; this.v = v; this.k2 = null; this.v2 = null; }
  var NAMES = [], touched = [], say = null;
  function thing(v) { return v !== null && typeof v === 'object'; }
  function keep(v) { return thing(v) ? was(v) : v; }
  /* Things of one kind share the list of their names. h: the names one would expect; every list of names remembers those of the things in it. */
  function was(o, not, h) {
    var V = [], K = null, i = 0, k, v, x, last, sub; if (ArrayBuffer.isView(o)) return new Was(o, 0, o.slice());
    if (Array.isArray(o)) { for (; i < o.length; i++) { v = o[i]; if (v !== null && typeof v === 'object') { x = was(v, null, last); if (x.k) last = x.k; V.push(x); } else V.push(v); } return new Was(o, null, V); }
    h = h || NAMES; sub = h.sub;
    for (k in o) {
      v = o[k]; if (v === undefined || (not && not[k])) continue; if (!K && h[i] !== k) { K = h.slice(0, i); K.sub = sub ? sub.slice(0, i) : null; } if (K) K.push(k);
      if (v !== null && typeof v === 'object') { x = was(v, null, sub && !K ? sub[i] : undefined); if (x.k) { if (K) (K.sub || (K.sub = []))[i] = x.k; else if (h !== NAMES) (sub || (sub = h.sub = []))[i] = x.k; } V.push(x); } else V.push(v); i++;
    }
    if (!K && i !== h.length) { K = h.slice(0, i); K.sub = sub ? sub.slice(0, i) : null; } return new Was(o, K || h, V);
  }
  function like(v, w) { return Array.isArray(v) ? w.k === null : ArrayBuffer.isView(v) ? w.k === 0 && v.length === w.v.length : typeof w.k === 'object' && w.k !== null; }
  function at(K, k) { var m = K.where, i; if (!m) { m = new Map(); for (i = 0; i < K.length; i++) m.set(K[i], i); K.where = m; } i = m.get(k); return i === undefined ? -1 : i; }

  /* ================================================================ what is different now
     Of a thing: [name, what, value, name, what, value, ...]; what: 0 it is this now, 1 something in it is different, 2 it is gone.
     Of a list: [different, gone, new, order, all]. different: [place, difference, ...]; gone and order speak of places in the list as it was; new ones stand at the end, or where order says (-1 is the first new one);
     gone as a number: so many at the beginning have made room for new ones at the end. all: a short list of plain values is simply written down again.
     Of a long row: [from, [numbers], from, [numbers], ...]. */
  function diff(o, w, not) { return w.k === null ? diffList(o, w) : w.k === 0 ? diffRow(o, w.v) : diffThing(o, w, not); }
  function diffThing(o, w, not) {
    var K = w.k, V = w.v, n = K.length, i = 0, out = null, odd = null, k, v, x, d, j, m;
    for (k in o) {
      if (not && not[k]) continue; v = o[k];
      if (i < n && K[i] === k) {
        x = V[i++]; if (v === x) continue; if (v === undefined) { (out || (out = [])).push(k, 2, 0); continue; }
        if (x instanceof Was && v !== null && typeof v === 'object' && like(v, x)) { d = diff(v, x); if (d) (out || (out = [])).push(k, 1, d); if (x.o !== v) x.o = v; continue; }
        if (v !== v && x !== x) continue; (out || (out = [])).push(k, 0, v);
      } else if (v !== undefined) (odd || (odd = [])).push(k);
    }
    if (!odd && i >= n) return out;
    m = new Map(); for (j = i; j < n; j++) m.set(K[j], j);                    // names have come, gone, or changed places
    if (odd) for (i = 0; i < odd.length; i++) {
      k = odd[i]; v = o[k]; j = m.get(k); if (j === undefined) { (out || (out = [])).push(k, 0, v); continue; } m.delete(k); x = V[j]; if (v === x) continue;
      if (x instanceof Was && v !== null && typeof v === 'object' && like(v, x)) { d = diff(v, x); if (d) (out || (out = [])).push(k, 1, d); if (x.o !== v) x.o = v; continue; } (out || (out = [])).push(k, 0, v);
    }
    m.forEach(function (j, k) { (out || (out = [])).push(k, 2, 0); }); if (!out) inOrder(o, w, not); return out;
  }
  /* The same names in another order: from now on they are looked through in the order they have here. */
  function inOrder(o, w, not) { var K = [], V = [], k; for (k in o) if (o[k] !== undefined && !(not && not[k])) { K.push(k); V.push(w.v[at(w.k, k)]); } if (K.length === w.k.length) { w.k = K; w.v = V; } }
  function diffRow(o, V) { var n = o.length, i, j, out = null; for (i = 0; i < n; i++) if (o[i] !== V[i]) { for (j = i + 1; j < n && (o[j] !== V[j] || (j + 1 < n && o[j + 1] !== V[j + 1])); j++); (out || (out = [])).push(i, Array.from(o.subarray(i, j))); i = j; } return out; }
  function diffList(l, w) {
    var V = w.v, n = V.length, m = l.length, i, j, a, x, d, ch = null, by, ids, add, order, seen, gone, last, sorted = true, end = true, q;
    for (i = 0; i < n && i < m; i++) { a = l[i]; x = V[i]; if (a === x) continue; if (!(x instanceof Was) || x.o !== a) break; d = diff(a, x); if (d) (ch || (ch = [])).push(i, d); }
    if (i === n) return m > n ? [ch || 0, 0, l.slice(n), 0] : ch && [ch, 0, 0, 0];
    for (j = i, d = false; j < n && !d; j++) d = V[j] instanceof Was; for (j = i; j < m && !d; j++) d = thing(l[j]); if (!d) return [ch || 0, 0, 0, 0, l];          // numbers and words
    by = new Map(); ids = new Map(); for (j = i; j < n; j++) if (V[j] instanceof Was) { by.set(V[j].o, j); a = V[j].o.id; if (a !== undefined) ids.set(a, j); }
    last = i - 1; add = []; order = []; seen = new Set(); for (j = 0; j < i; j++) order.push(j);
    for (j = i; j < m; j++) {
      a = l[j]; q = by.get(a); if (q === undefined && thing(a) && a.id !== undefined && ids.has(a.id) && !seen.has(ids.get(a.id)) && like(a, V[ids.get(a.id)])) q = ids.get(a.id);
      if (q === undefined) { order.push(-1 - add.length); add.push(a); continue; } if (add.length) end = false; if (q < last) sorted = false; last = q; seen.add(q); order.push(q);
      d = diff(a, V[q]); if (d) (ch || (ch = [])).push(q, d); if (V[q].o !== a) V[q].o = a;
    }
    if (!i && !seen.size && !n) return [0, 0, l.slice(), 0];
    gone = []; for (j = i; j < n; j++) if (!seen.has(j)) gone.push(j); if (gone.length && gone[0] === 0 && gone[gone.length - 1] === gone.length - 1 && add.length >= gone.length && n > 19) gone = gone.length;
    return [ch || 0, gone.length === 0 ? 0 : gone, add.length ? add : 0, sorted && end ? 0 : order];
  }

  /* ================================================================ several differences put together
     All of them are written against the same memory. They are added in the order of the copies, the page first. `own`: this is the difference this copy has written itself, and its world has it already.
     Two have changed the same number: both changes count. The same anything else: the first one is right, and it is counted (G._.clashes). */
  var own = false, clashes = null, path = [];
  function clash(k, what) { if (path[0] === 'said' || path[0] === 'wornBy' || path[1] === 'told' || k === 'wornBy') return; G._.clashed++; if (clashes) clashes(path.concat([k]), what); }          // which sentence was said last is nothing to quarrel about
  G._.clashed = 0;
  function open(w) { if (w.v2 === null) { w.v2 = w.k === 0 ? w.v : w.v.slice(); w.k2 = w.k; touched.push(w); } return w; }
  function same(a, b) { return a === b || (a !== a && b !== b); }
  function bare(x) { return x instanceof Was ? x.o : x; }
  function add(w, d, not) { if (w.k === null) addList(w, d); else if (w.k === 0) addRow(w, d); else addThing(w, d); }
  function both(k, old, cur, v) {                                              // a need, a bother, a pile of stones: neither of them may end up below nothing because two have taken from it
    var r = cur + (v - old), i, t = G.S.tick; if (cur > t - 500 && v > t - 500 && cur < t + 9e4 && v < t + 9e4 || MOMENT.test(k)) { if (say) say(path.concat([k]), old, cur, v, r = Math.max(cur, v)); return Math.max(cur, v); }          // when something was or will be: the later one
    if (r < 0 && old >= 0 && cur >= 0 && v >= 0) r = 0; for (i = path.length - 1; i >= 0 && typeof path[i] === 'number'; i--); if (r > 100 && path[i] === 'need') r = 100;
    if (say) say(path.concat([k]), old, cur, v, r); return r;
  }
  var MOMENT = /^(next|until|since|tick|from|due|when|born|idea|lead|mate|home|town|by|on)$|^(next|last)[A-Z]|At$/;
  function addThing(w, d) {
    var o = w.o, i, k, what, v, j, old, cur, m, x; for (i = 0; i < d.length; i += 3) {
      k = d[i]; what = d[i + 1]; v = d[i + 2]; j = at(w.k, k); old = j < 0 ? undefined : w.v[j];
      if (what === 1) { cur = w.v2 === null ? old : now(w, k); if (!(old instanceof Was) || cur !== old) { clash(k, 'in what is gone'); if (own) follow(o, k, cur); continue; } path.push(k); if (own || o[k] === old.o) add(old, v); else stray(old, v); path.pop(); continue; }
      open(w); cur = now(w, k); if (!same(cur, old)) {                         // somebody else was here before
        if (what === 0 && typeof v === 'number' && typeof old === 'number' && typeof cur === 'number') m = both(k, old, cur, v);
        else { if (what === 2 ? cur !== undefined : !alike(cur, v)) clash(k, what === 2 ? 'gone' : 'set'); if (own) follow(o, k, cur); continue; }
      } else m = what === 2 ? undefined : keep(v);
      x = bare(m); set(w, k, m); if (own) { if (what === 2) { if (o[k] !== undefined) delete o[k]; } else if (o[k] !== x) o[k] = x; } else if (same(o[k], bare(cur))) { if (what === 2) delete o[k]; else o[k] = x; }
    }
  }
  function now(w, k) { var j; if (w.v2 === null) { j = at(w.k, k); return j < 0 ? undefined : w.v[j]; } j = w.k2 === w.k ? at(w.k, k) : w.k2.indexOf(k); return j < 0 ? undefined : w.v2[j]; }
  function set(w, k, m) { var j = w.k2 === w.k ? at(w.k, k) : w.k2.indexOf(k); if (m === undefined) { if (j < 0) return; if (w.k2 === w.k) w.k2 = w.k.slice(); w.k2.splice(j, 1); w.v2.splice(j, 1); return; } if (j >= 0) { w.v2[j] = m; return; } if (w.k2 === w.k) w.k2 = w.k.slice(); w.k2.push(k); w.v2.push(m); }
  function follow(o, k, cur) { if (cur === undefined) delete o[k]; else o[k] = bare(cur); }
  /* The world of the page has something else in this place by now, because somebody has clicked on something. The memory goes on without it. */
  function stray(w, d) { var o = w.o, was0 = own; own = false; add(w, d); own = was0; w.o = o; }
  function alike(x, v) { if (!(x instanceof Was)) return same(x, v); if (!thing(v)) return false; try { return JSON.stringify(x.o) === JSON.stringify(v); } catch (e) { return false; } }
  function addRow(w, d) { var o = w.o, V = w.v, i, j, a, l; open(w); for (i = 0; i < d.length; i += 2) { a = d[i]; l = d[i + 1]; for (j = 0; j < l.length; j++) { if (own || o[a + j] === V[a + j]) o[a + j] = l[j]; V[a + j] = l[j]; } } }
  function addList(w, d) {
    var V = w.v, ch = d[0], gone = d[1], fresh = d[2], order = d[3], all = d[4], i, x, out, drop, l = w.o, news = [], left; path.push('[]');
    if (ch) for (i = 0; i < ch.length; i += 2) { x = V[ch[i]]; if (w.v2 !== null && w.v2.indexOf(x) < 0) { clash('' + ch[i], 'in what is gone'); if (!own) continue; } path[path.length - 1] = ch[i]; add(x, ch[i + 1]); }
    path[path.length - 1] = '[]';
    if (all) { open(w); if (w.v2.length !== V.length || w.v2.some(function (x, i) { return !same(x, V[i]); })) { clash('all', 'set'); if (own) stack(w, null); path.pop(); return; } w.v2 = all.map(keep); if (!own) { l.length = 0; for (i = 0; i < all.length; i++) l.push(bare(w.v2[i])); } path.pop(); return; }
    if (!gone && !fresh && !order) { path.pop(); return; } open(w); out = w.v2; drop = new Set();
    if (typeof gone === 'number') { out = out.slice(gone); w.v2.slice(0, gone).forEach(function (x) { drop.add(x); }); } else if (gone) { gone.forEach(function (i) { drop.add(V[i]); }); out = out.filter(function (x) { return !drop.has(x); }); }
    if (fresh) for (i = 0; i < fresh.length; i++) news.push(keep(fresh[i]));
    if (order) { left = new Set(out); out = []; order.forEach(function (i) { var x = i < 0 ? news[-1 - i] : V[i]; if (i < 0) out.push(x); else if (left.has(x)) { left.delete(x); out.push(x); } }); left.forEach(function (x) { out.push(x); }); } else out = out.concat(news);
    w.v2 = out; stack(w, drop); path.pop();
  }
  /* The list itself follows its memory. What stands in it that nobody else knows of yet stays, at the end. */
  function stack(w, drop) {
    var l = w.o, V = w.v2, i, out = V.map(bare), have, more; if (!own && !strict) { have = new Set(out); more = l.filter(function (a) { return !have.has(a) && !(drop && drop.size && dropped(drop, a)); }); } else more = [];
    l.length = 0; for (i = 0; i < out.length; i++) l.push(out[i]); for (i = 0; i < more.length; i++) l.push(more[i]);
  }
  function dropped(drop, a) { var y = false; drop.forEach(function (x) { if (bare(x) === a) y = true; }); return y; }
  var strict = false;
  /* All differences are in: this is how it was from now on. */
  function settle() { var i, w; for (i = 0; i < touched.length; i++) { w = touched[i]; w.k = w.k2; w.v = w.v2; w.k2 = w.v2 = null; } touched.length = 0; }

  /* ================================================================ the whole world
     What G.S only points to because some town is having its turn is left out: it belongs to the towns. So are the streams of chance and the counters, which every copy has for itself: G._.streams. */
  var TURN = { map: 1, nodes: 1, animals: 1, stock: 1, projects: 1, known: 1, shelved: 1, sky: 1, tick: 1, rng: 1, next: 1, woeRng: 1 }, HERDS = { rng: 1, next: 1 }, memory = null, asked = 0;
  function left(k) { return k === 'herds' ? HERDS : null; }
  function long(v) { return Array.isArray(v) && v.length > 7 && thing(v[0]); }
  /* From now on: this is how it is, and everybody knows. Piece by piece, for the page. */
  G._.remember = function* () {
    var S = G.S, W = memory = new Was(S, [], []), k, v, x, y, i, last; touched.length = 0;
    for (k in S) {
      if (TURN[k] || (v = S[k]) === undefined) continue; W.k.push(k); if (!long(v)) { W.v.push(thing(v) ? was(v, left(k)) : v); continue; } x = new Was(v, null, []); W.v.push(x);
      for (last = undefined, i = 0; i < v.length; i++) { if (thing(v[i])) { y = was(v[i], null, last); last = y.k || last; x.v.push(y); } else x.v.push(v[i]); if (k === 'towns' || (i & 63) === 63) yield; }
    }
  };
  G.forgetWorld = function () { memory = null; touched.length = 0; };
  /* What has changed since then, as text. If this is the first difference that is put together (the page's), it goes into the memory in the same breath, so that nothing somebody does in between is lost. */
  G._.changes = function* (first, out) {
    var W = memory, S = G.S, text = [], known = {}, k, v, x, d, i, j, n; out = out || {}; out.parts = first ? null : [];
    function put(k, what, d) { var q = [k, what, d], s = JSON.stringify(k === 'towns' && d[2] ? [k, what, [d[0], d[1], d[2].map(founded), d[3]]] : q); text.push(s.slice(1, -1)); if (first) { own = true; addThing(W, q); own = false; } else out.parts.push(k, what, d); }
    for (k in S) {
      if (TURN[k] || (v = S[k]) === undefined) continue; known[k] = 1; i = at(W.k, k); if (i < 0) { put(k, 0, v); continue; } x = W.v[i]; if (v === x || (v !== v && x !== x)) continue;
      if (!(x instanceof Was) || !thing(v) || !like(v, x)) { put(k, 0, v); continue; }
      n = x.v.length; if (x.k === null && n > 23 || k === 'towns') { for (i = 0; i < n && i < v.length; i++) if (!(x.v[i] instanceof Was) || x.v[i].o !== v[i]) break; if (i === n) {          // the same ones as before, and perhaps new ones: a few at a time
        if (x.o !== v) x.o = v; for (i = 0; i < n; ) { for (d = null, j = Math.min(n, i + (k === 'towns' ? 1 : 32)); i < j; i++) { v = diff(S[k][i], x.v[i]); if (v) (d || (d = [])).push(i, v); } if (d) put(k, 1, [d, 0, 0, 0]); yield; }
        if (S[k].length > n) put(k, 1, [0, 0, S[k].slice(n), 0]); continue;
      } }
      d = diff(v, x, left(k)); if (x.o !== v) x.o = v; if (d) put(k, 1, d); yield;
    }
    for (i = 0; i < W.k.length; i++) if (!known[W.k[i]]) put(W.k[i], 2, 0);
    out.text = '[' + text.join(',') + ']'; return out;
  };
  /* A town that is new comes with its land, and long rows of numbers do not survive as text by themselves. */
  function founded(t) { var o = Object.assign({}, t), k; o.map = Object.assign({}, t.map); for (k in o.map) if (ArrayBuffer.isView(o.map[k])) o.map[k] = { row: Array.from(o.map[k]) }; return o; }
  function settled(t) { for (var k in t.map) if (t.map[k] && t.map[k].row) t.map[k] = Uint8Array.from(t.map[k].row); }
  /* Puts one difference into the memory and into the world. mine: it is this copy's own. All of them in the same order in every copy, and then G.agreed(). */
  G._.adding = function* (d, mine) {
    var W = memory, i, n = 0, l; for (i = 0; i < d.length; i += 3) {
      if (!mine && d[i] === 'towns' && d[i + 1] === 1 && d[i + 2][2]) d[i + 2][2].forEach(settled);
      own = !!mine; path.length = 0; addThing(W, [d[i], d[i + 1], d[i + 2]]); own = false; l = d[i + 2]; if (d[i] === 'towns' || (l && l[0] && (n += l[0].length || 1) > 40)) { n = 0; yield; }
    }
  };
  /* What people talk about and what the chronicle says: in the order in which it happened, whoever has written it down. */
  var STORY = { log: 't', talks: 't', thoughts: 't', verdicts: 't' };
  G.agreed = function () {
    var k, x, V, old, i, l; for (k in STORY) {
      x = now(memory, k); if (!(x instanceof Was) || x.v2 === null) continue; V = x.v2; old = new Set(x.v); for (i = V.length; i > 0 && !old.has(V[i - 1]); i--); if (V.length - i < 2) continue;
      l = V.slice(i); if (l.every(function (e, i) { return !i || !(e.o[STORY[k]] < l[i - 1].o[STORY[k]]); })) continue; l = l.map(function (e, i) { return [e.o[STORY[k]], i, e]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (q) { return q[2]; }); x.v2 = V.slice(0, i).concat(l); stack(x, null);
    }
    settle();
  };
  /* Runs one of these from beginning to end. */
  G._.atOnce = function (g) { var r; do r = g.next(); while (!r.done); return r.value; };
  G._.clashes = function (fn, tell) { clashes = fn || null; say = tell || null; };

  /* Every copy has chance of its own and hands out numbers of its own. The page carries on with its streams; a helper gets a beginning for every span that is made of the page's number, the first moment of the
     span and its place in the row. Of the numbers for things copy n of m gives every m-th one. */
  function mixed(a, b, c) { a = Math.imul(a ^ (a >>> 15) ^ Math.imul(b, 0x9E3779B1), 0x2C1B3C6D); a = Math.imul(a ^ (a >>> 13) ^ Math.imul(c + 1, 0x85EBCA77), 0x297A2D39); return (a ^ (a >>> 16)) | 0; }
  G._.streams = function (set, copy, copies) {
    var S = G.S, h = S.herds, was = [S.rng, S.woeRng, h ? h.rng : null, S.next, h ? h.next : null], i; if (!set) return was;
    for (i = 0; i < 3; i++) if (copy && set[i] !== undefined && set[i] !== null) set[i] = mixed(set[i], S.tick * 3 + i, copy);
    S.rng = set[0]; if (set[1] === undefined || set[1] === null) delete S.woeRng; else S.woeRng = set[1]; if (h && set[2] !== null) h.rng = set[2];
    S.next = set[3] + (copy || 0); if (h && set[4] !== null) h.next = set[4] + (copy || 0); G.idStep = copies || 1; return was;
  };

  /* ================================================================ one number for a whole world. Two worlds with the same number are the same, to the letter; the order of names in a thing does not count. */
  var F = new Float64Array(1), U = new Uint32Array(F.buffer), words = new Map();
  function mix(a, b) { a = Math.imul(a ^ b, 0x9E3779B1); return a ^ (a >>> 15); }
  function wordOf(s) { var h = words.get(s), i; if (h !== undefined) return h; for (h = 2166136261, i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = mix(h, s.length); if (s.length < 24) { if (words.size > 20000) words.clear(); words.set(s, h); } return h; }
  function number(v) {
    var h, i, k; if (v === null || v !== v || v === Infinity || v === -Infinity) return 77; switch (typeof v) { case 'number': F[0] = v + 0; if (F[0] === 0) return 5; return mix(mix(11, U[0]), U[1]); case 'string': return mix(23, wordOf(v)); case 'boolean': return v ? 31 : 37; case 'undefined': return 77; }
    if (ArrayBuffer.isView(v)) { for (h = 41, i = 0; i < v.length; i++) h = Math.imul(h ^ v[i], 16777619); return mix(h, 43); }
    if (Array.isArray(v)) { for (h = 47, i = 0; i < v.length; i++) h = mix(h + 1, number(v[i])); return h; }
    for (k in v) if (v[k] !== undefined) h = (h | 0) + mix(wordOf(k), number(v[k])) | 0; return mix(h | 0, 53);
  }
  G.sameness = function (parts) {
    var S = G.S, h = mix(S.tick, 59), k, v, x, n; for (k in S) { if (TURN[k] || S[k] === undefined) continue; v = S[k]; if (k === 'herds') { v = Object.assign({}, v); delete v.rng; delete v.next; } x = mix(wordOf(k), number(v)); if (parts) parts[k] = x >>> 0; h = h + x | 0; }
    if (parts && parts.towns) S.towns.forEach(function (t) { for (n in t) if (t[n] !== undefined) parts['town ' + t.id + ' ' + n] = number(t[n]) >>> 0; }); return h >>> 0;
  };

  /* The same number, worked out in pieces: in a full world it takes as long as several pictures. */
  G._.samenessOn = function* () {
    var S = G.S, h = mix(S.tick, 59), k, v, x, i; for (k in S) {
      if (TURN[k] || S[k] === undefined) continue; v = S[k]; if (k === 'herds') { v = Object.assign({}, v); delete v.rng; delete v.next; }
      if (Array.isArray(v)) for (x = 47, i = 0; i < v.length; i++) { x = mix(x + 1, number(v[i])); if (k === 'towns' || (i & 7) === 7) yield; } else x = number(v);
      h = h + mix(wordOf(k), x) | 0; yield;
    } return h >>> 0;
  };

  /* ================================================================ between two spans
     What belongs to no single town is done by the page alone, while nobody else touches the world: at the end of a day the late chores of that day (faiths, journeys, laws, wars, works), and the first moment
     of the next one with births, deaths and everything that a new day does to everybody. In which order js/50-sim.js does it in a day that one core lives alone. done: the day whose late chores are over. */
  var done = { S: null, day: -1 };
  G.on('day', function (d) { done.S = G.S; done.day = d.days; });
  G.on('loaded', function () { G.mine = null; G.idStep = 1; done.S = G.S; done.day = G.S && G._.canPart() ? Math.floor(G.S.tick / C.DAY) : -1; });          // somebody who lives alone has done them by then
  G._.owesChores = function () { return G._.canPart() && (done.S !== G.S || done.day !== Math.floor(G.S.tick / C.DAY)); };
  G._.lateChores = function* () { var N = G.S.towns.length, i; for (i = N + 1; i <= 2 * N + 7; i++) { yield* G._.choresOn(i, true); yield; } yield* G._.dawn(G.date()); };
  G._.firstChores = function* () { G.S.tick++; G.turnPage(); try { yield* G._.choresOn(0); } finally { G.S.tick--; } };
  /* The last tick of the span that begins now: of the day, or of a quarter of it. */
  G._.spanEnd = function (long) { var t = G.S.tick + 1; return Math.floor(t / long) * long + long - 1; };
  /* Not in the first moments of a day: there the chores of the morning are half done. */
  G._.canPart = function () { return G.S.tick % C.DAY >= 2 * G.S.towns.length + 8; };

  /* ================================================================ who lives what
     Towns that may touch each other before the span is over stay together: towns with a war band on the way to them, past them (js/49-meeting.js) or in them, and whatever a great disaster falls on, stay with the page, which looks after
     the journeys, and so does the town in view. Mines that have met below ground belong together. */
  G._.groups = function () {
    var S = G.S, up = {}, page = {}, by = {}, out; S.towns.forEach(function (t) { up[t.id] = t.id; }); function top(i) { while (up[i] !== i) i = up[i]; return i; } function join(a, b) { if (up[a] !== undefined && up[b] !== undefined) up[top(a)] = top(b); }
    page[G.focus] = 1; (S.trips || []).forEach(function (t) { if (t.why === 'war' || (t.word && t.word.k === 'guard') || t.hole) { if (t.to && t.st !== 'gather' && t.st !== 'back') page[t.to] = 1; else if (t.for && t.st !== 'back') page[t.for] = 1; } if (G.fieldTowns) G.fieldTowns(t).forEach(function (id) { page[id] = 1; }); });
    (S.woe || []).forEach(function (w) { if (w.town === null || w.town === undefined) S.towns.forEach(function (t) { if (!w.falls || w.falls[t.id]) page[t.id] = 1; }); });
    (S.galleries || []).forEach(function (g) { if (g.shut) return; if (g.k === 'siege') page[g.town] = 1; else if (g.town && g.foe && g.foe !== g.town) join(g.town, g.foe); });
    S.towns.forEach(function (t) { var k = top(t.id); (by[k] || (by[k] = [])).push(t.id); }); out = { page: [], rest: [] };
    Object.keys(by).forEach(function (k) { if (by[k].some(function (id) { return page[id]; })) out.page = out.page.concat(by[k]); else out.rest.push(by[k]); }); return out;
  };
  /* What a town costs, in ms for every tick: measured in the last span, or guessed by how many live there. */
  function guess(t) { var n = 0; G.S.people.forEach(function (p) { if (p.town === t.id && !p.at) n++; }); return 0.08 + n * 0.03; }
  /* The groups are shared out by how much work they were, the heaviest first, each to whoever has the least to do. The page has the journeys, the chores of everybody and the pictures as well: `busy` is what
     that comes to for every tick, and `page` how much slower it is than a helper because of the pictures. Gives [{id: 1, ...}, ...], the page first. */
  G._.shareOut = function (copies, cost, busy, page) {
    var g = G._.groups(), load = [], out = [], i; for (i = 0; i < copies; i++) { load.push(0); out.push({}); } load[0] = (busy || 0) * (page || 1);
    function price(ids) { return ids.reduce(function (n, id) { var t = G.byId(G.S.towns, id); return n + ((cost && cost[id]) || (t ? guess(t) : 0)); }, 0); }
    function give(ids, i) { ids.forEach(function (id) { out[i][id] = 1; }); load[i] += price(ids) * (i ? 1 : page || 1); }
    give(g.page, 0); g.rest.map(function (ids) { return [price(ids), ids]; }).sort(function (a, b) { return b[0] - a[0] || a[1][0] - b[1][0]; }).forEach(function (q) { var best = 0, j, l, top = Infinity; for (j = copies - 1; j >= 0; j--) { l = load[j] + q[0] * (j ? 1 : page || 1); if (l < top - 1e-9) { top = l; best = j; } } give(q[1], best); });
    return out;
  };

  /* ================================================================ a copy lives its part
     plan: {towns: {id: 1, ...}, copy: its place in the row, copies: how many there are, streams}. */
  var clock = null, spent = {}, began = 0;
  G.partTime = function (fn) { clock = fn; };
  G._.partBegin = function (plan) {
    var S = G.S, first = null, i, M; for (i = 0; i < S.towns.length && !first; i++) if (plan.towns[S.towns[i].id]) first = S.towns[i]; spent = {};
    M = { towns: plan.towns, world: !plan.copy, first: first }; if (clock) { M.begin = function () { began = clock(); }; M.end = function (t) { spent[t.id] = (spent[t.id] || 0) + clock() - began; }; }
    G.mine = M; had = {}; S.people.forEach(function (p) { if (p.at ? M.world : M.towns[p.town]) had[p.id] = 1; }); G._.streams(plan.streams.slice(), plan.copy, plan.copies);
  };
  /* Gives what each town has cost, and the numbers for things as far as this copy has used them. */
  G._.partEnd = function () {
    var S = G.S, s = G._.streams(null), day = Math.floor(S.tick / C.DAY), M = G.mine; mine = M.towns; if (G.packMinds) G.packMinds(S.people.filter(function (p) { return (p.at ? M.world : M.towns[p.town]) ? (p.id + day) % MINDS === 0 || !p.brain || !p.sense : had[p.id]; }));
    G.mine = null; G.idStep = 1; return { spent: spent, next: s[3], beasts: s[4] };
  };
  /* Minds are kept outside of the world and written into it when it is saved (js/35-brain.js). A copy writes down those of its people every so many days, and at once when somebody has left for another town. */
  var MINDS = 12, had = {}, mine = {};
  /* Everything that is looked up once and kept is out of date: other copies have changed the world. */
  G._.refreshed = function (all) { var own = {}; if (all) G.S.towns.forEach(function (t) { own[t.id] = 1; }); G.emit('patched', { mine: all ? own : mine }); };

  /* ================================================================ the whole world as text, exactly as it is, for a helper that begins */
  G._.written = function* () {
    var S = G.S, out = { parts: [], rows: [], focus: G.focus }, k, i; function text(v) { return JSON.stringify(v, function (k, v) { return ArrayBuffer.isView(v) ? { row: out.rows.push(v.slice()) - 1 } : v; }); }
    for (k in S) { if (S[k] === undefined || (TURN[k] && !/^(tick|rng|next|woeRng)$/.test(k))) continue; if (k !== 'towns') { out.parts.push(k, JSON.stringify(S[k])); yield; continue; } out.parts.push('towns', '[]'); for (i = 0; i < S.towns.length; i++) { out.parts.push('+', text(S.towns[i])); yield; } }
    return out;
  };
  G._.readWritten = function (m) {
    var S = {}, i, k, t; for (i = 0; i < m.parts.length; i += 2) { k = m.parts[i]; if (k !== '+') { S[k] = JSON.parse(m.parts[i + 1]); continue; } t = JSON.parse(m.parts[i + 1]); for (k in t.map) if (t.map[k] && t.map[k].row !== undefined) t.map[k] = m.rows[t.map[k].row].slice(); S.towns.push(t); }
    G.S = S; t = S.towns[0]; S.map = t.map; S.nodes = t.nodes; S.animals = t.animals; S.stock = t.stock; S.projects = t.projects; if (t.sky) S.sky = t.sky; G.focus = m.focus; S.towns.forEach(function (t, i) { G.useLand(i); }); G.useLand(0); return S;
  };

  /* ================================================================ what is told
     Panels, notices and pictures listen to events, and a helper has none of them. So it writes down what it has heard, with numbers in place of people and things, and the page tells it to its panels once
     the world is put together. Whatever listens in the logic has done its part in the helper and does not hear it a second time. */
  var LISTS = ['people', 'towns', 'gone', 'trips', 'builds', 'lands', 'faiths', 'sides', 'idols', 'causes', 'grudges', 'feuds', 'works', 'beasts', 'deals', 'realms', 'blocs', 'mines', 'woe', 'woes', 'cases', 'galleries', 'passes', 'wars', 'battles', 'frays', 'meets'],
    DEAF = { loaded: 1, patched: 1, focus: 1, fx: 1, day: 1, season: 1, sky: 1, sense: 1, made: 1, ground: 1, crash: 1, flash: 1, scar: 1, dug: 1, drained: 1, game: 1, saved: 1, trod: 1 }, mineEars = {}, heard = null;
  function named(v, deep) {
    var S = G.S, i, k, o; if (!thing(v)) return typeof v === 'function' ? null : v; if (v.a !== undefined && v.b !== undefined && S.ties) for (k in S.ties) if (S.ties[k] === v) return { '@': 'ties', id: k };
    if (v.id !== undefined) for (i = 0; i < LISTS.length; i++) if (Array.isArray(S[LISTS[i]]) && S[LISTS[i]].indexOf(v) >= 0) return { '@': LISTS[i], id: v.id }; if (v.id !== undefined && v.gives === undefined && v.uses) return { '@': 'item', id: v.id };
    if (deep > 3) return null; if (Array.isArray(v)) return v.slice(0, 40).map(function (x) { return named(x, deep + 1); }); if (ArrayBuffer.isView(v)) return null; o = {}; for (k in v) o[k] = named(v[k], deep + 1); return o;
  }
  function meant(v) { var k, o; if (!thing(v)) return v; if (Array.isArray(v)) return v.map(meant); if (v['@']) return v['@'] === 'ties' ? (G.S.ties || {})[v.id] : v['@'] === 'item' ? G.item(v.id) : G.byId(G.S[v['@']] || [], v.id) || (v['@'] === 'people' ? G.person(v.id) : null); o = {}; for (k in v) o[k] = meant(v[k]); return o; }
  var emit = G.emit; G.emit = function (type, data) { emit(type, data); if (heard && !DEAF[type] && heard.length < 400) heard.push([type, named(data, 0)]); };
  /* On the page: only those who have come after the logic. A line of the chronicle is there already; what listens to it gets the line itself. */
  G._.retell = function (list) { var S = G.S; list.forEach(function (q) { var l = G._ears[q[0]] || [], i, d = meant(q[1]), n; if (q[0] === 'log' && d) { for (n = S.log.length - 1; n >= 0 && n > S.log.length - 200; n--) if (S.log[n].t === d.t && S.log[n].text === d.text) { d = S.log[n]; break; } } for (i = mineEars[q[0]] || 0; i < l.length; i++) try { l[i](d); } catch (e) { if (typeof console !== 'undefined') console.error(e); } }); };
  for (var type in G._ears) mineEars[type] = G._ears[type].length;

  /* ================================================================ a helper
     It is given messages and answers with send(). First the world, then one span after the other: live your towns for so many ticks, tell what has changed, and hear what everybody else has to tell. */
  G.helper = function (send, watch) {
    var parts = null, got = {}, next = null, copy = 0, copies = 1, now = watch || function () { return 0; }; G.partTime(watch || null);
    function put() {                                                           // everybody has told: the world is whole again
      var j; for (j = 0; j < copies; j++) if (j !== copy && got[j] === undefined) return false; for (j = 0; j < copies; j++) G._.atOnce(G._.adding(j === copy ? parts : JSON.parse(got[j]), j === copy)); G.agreed(); parts = null; got = {}; return true;
    }
    function live(m) {
      var t0 = now(), n = m.ticks, t1, t2, e, q, same, which = m.check === 2 ? {} : null; if (m.between) { G._.atOnce(G._.adding(JSON.parse(m.between))); G.agreed(); } G.focus = m.focus; G.S.tick = m.tick; G.S.flow = m.flow; if (m.lively) G._.lively = m.lively; same = m.check ? G.sameness(which) : 0; G._.refreshed(); t1 = now();
      if (m.steps) G.C.STEPS = m.steps; copy = m.copy; copies = m.copies; heard = []; G._.partBegin(m); n += m.tick; while (G.S.tick < n - 1e-6) G.tick(); e = G._.partEnd(); /* a tick may have several steps: js/00-core.js */ t2 = now(); q = G._.atOnce(G._.changes(false)); parts = q.parts;
      send({ is: 'part', round: m.round, copy: copy, text: q.text, told: heard, spent: e.spent, next: e.next, beasts: e.beasts, same: same, which: which, faults: G.faults.hand(), ms: [t1 - t0, t2 - t1, now() - t2] }); heard = null;          /* faults: js/05-faults.js */
    }
    return function (m) {
      var q; if (m.do === 'world') { parts = next = null; got = {}; G._.readWritten(m); G.emit('loaded'); G.enterTown(G.town(G.focus)); G._.atOnce(G._.remember()); send({ is: 'ready', same: m.check ? G.sameness() : 0 }); return; }
      if (m.do === 'part') got[m.copy] = m.text; else if (m.do === 'span') next = m; if (parts && !put()) return; if (next && !parts) { q = next; next = null; live(q); }
    };
  };

  /* ================================================================ the page's side
     ports: [post(message), ...], one for every helper. o: {long(): ticks of a span; shares(copies, cost, busy): who lives what; page: how much slower the page is because it has to draw as well;
     before(): the world is whole, and whatever has to be decided for the next span is decided now; hold(): true as long as the world has to stay as it is, because it is being saved; told(list); check()}.
     step(until, now) goes on with whatever there is to do until that moment. It gives 'alone' (live ticks as if there were no helpers), 'live' (one step of this span may be lived: left is how many there are, and
     lived(ms) has to be called for each), 'wait' (a helper has not told yet), 'whole' (being saved), 'work' (there is more to do) or 'end' (somebody has broken, and the page goes on alone). */
  G.crew = function (ports, o) {
    var copies = ports.length + 1, parts = {}, cost = null, took = 0, busy = 0, ready = 0, alone = true, work, crew = { copies: copies, left: 0, round: 0, state: 'new', rest: false, whole: true, out: false, broken: null, back: false, ms: [], share: null };
    function all(m) { ports.forEach(function (p) { p(m); }); }
    crew.hear = function (i, m) {                                              // i: from which helper, 1 is the first
      if (m.is === 'ready') { ready++; if (crew.same && m.same !== crew.same) crew.odd = 'a helper has read another world'; } else if (m.is === 'broken') crew.broken = m.why || 'broken';
      else if (m.is === 'part' && m.round === crew.round) { parts[i] = m; if (m.faults && m.faults.length) G.faults.take(m.faults); crew.ms[i] = m.ms; ports.forEach(function (p, j) { if (j + 1 !== i) p({ do: 'part', copy: i, text: m.text }); }); if (crew.same && m.same !== crew.same) { crew.odd = 'span ' + m.round + ': helper ' + i + ' began in another world'; if (o.odd) o.odd(i, m); } }
    };
    crew.lived = function (ms) { took += ms || 0; };
    crew.step = function (until, now) { var r; do { r = work.next(); if (r.done) return (crew.state = 'end'); if (r.value) return (crew.state = r.value); } while (!until || now() < until); return (crew.state = 'work'); };
    function* check() { var r = o.check ? o.check() : 0; return r && r.next ? yield* r : r; }          // a number, or the work of finding it
    function* life() {
      var S = G.S, w, q, j, n, share, text, streams, ends, most; yield* G._.remember(); w = yield* G._.written(); w.do = 'world'; crew.same = yield* check(); w.check = crew.same ? 1 : 0; all(w); w = null;
      while (ready < ports.length && !crew.broken) yield 'alone';
      while (!crew.broken) {
        /* the world is whole, and only the page touches it */
        if (G._.owesChores()) { crew.whole = false; yield* G._.lateChores(); } crew.whole = true; if (o.before) o.before(); while (o.hold && o.hold()) yield 'whole'; if (crew.rest || !G._.canPart()) { alone = true; yield 'alone'; continue; }
        crew.whole = false; if (S.tick % C.DAY === C.DAY - 1) { yield* G._.firstChores(); yield; } if ((S.trips || []).some(function (t) { return t.knock; })) G.letIn(); G.enterTown(G.town(G.focus)); q = yield* G._.changes(true); G.agreed(); text = q.text === '[]' ? '' : q.text; G._.refreshed(alone); alone = false;
        crew.round++; parts = {}; share = crew.share = (o.shares || G._.shareOut)(copies, cost, busy, o.page); streams = G._.streams(null); n = G._.spanEnd(o.long()) - S.tick; crew.same = yield* check();
        ports.forEach(function (p, j) { p({ do: 'span', round: crew.round, copy: j + 1, copies: copies, towns: share[j + 1], tick: S.tick, ticks: n, steps: G.C.STEPS, flow: S.flow, lively: G._.lively, focus: G.focus, streams: streams, between: text, check: crew.same ? (o.odd ? 2 : 1) : 0 }); });
        crew.out = true; crew.from = S.tick; took = 0; G._.partBegin({ towns: share[0], copy: 0, copies: copies, streams: streams }); while ((crew.left = Math.ceil((crew.from + n - S.tick) * G.steps() - 1e-6)) > 0) yield 'live'; /* by the clock: how many steps a tick has may change on the way */ ends = G._.partEnd(); cost = ends.spent; busy = took; for (j in cost) { busy -= cost[j]; cost[j] /= n; } busy = Math.max(0, busy / n);
        /* everybody tells, the page first */
        q = yield* G._.changes(true); all({ do: 'part', copy: 0, text: q.text }); q = null; while (!crew.broken) { for (j = 1; j < copies && parts[j]; j++); if (j === copies) break; yield 'wait'; } if (crew.broken) break;
        for (most = [ends.next, ends.beasts], j = 1; j < copies; j++) { q = parts[j]; yield* G._.adding(JSON.parse(q.text)); for (w in q.spent) cost[w] = q.spent[w] / n; most[0] = Math.max(most[0], q.next); if (q.beasts) most[1] = Math.max(most[1], q.beasts); }
        G.agreed(); streams = G._.streams(null); streams[3] = most[0]; streams[4] = most[1]; G._.streams(streams); G._.refreshed(); crew.out = false; for (j = 1; j < copies; j++) if (parts[j].told.length) (o.told || G._.retell)(parts[j].told); yield;
      }
      /* Somebody has broken or says nothing. What they did not tell the page lives itself, from the beginning of the span, and then it goes on alone. */
      if (crew.out) {
        for (n = S.tick, j = 1; j < copies; j++) if (parts[j]) { yield* G._.adding(JSON.parse(parts[j].text)); S.next = Math.max(S.next, parts[j].next); if (S.herds) S.herds.next = Math.max(S.herds.next, parts[j].beasts || 0); } G.agreed();
        for (w = {}, j = 1; j < copies; j++) if (!parts[j]) for (q in share[j]) w[q] = 1; crew.back = true; S.tick = crew.from; G.mine = { towns: w, world: false, first: S.towns.filter(function (t) { return w[t.id]; })[0] }; G._.refreshed();
        try { while (S.tick < n) { G.tick(); yield; } } finally { G.mine = null; S.tick = n; crew.back = false; } crew.out = false;
      }
      G._.refreshed(true); G.forgetWorld(); if (G._.owesChores()) yield* G._.lateChores(); crew.whole = true;
    }
    work = life(); return crew;
  };

  G._.together = { Was: Was, was: was, diff: diff, add: add, settle: settle, memory: function () { return memory; }, swap: function (m) { memory = m; } };
})();
