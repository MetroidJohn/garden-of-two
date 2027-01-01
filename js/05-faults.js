/* Garden of Two — when something goes wrong. A world of this size has mistakes in it that nobody has met yet. When one of them shows, it must not stop everybody else: whoever runs what other files have written catches what goes wrong,
   hands it to G.fault, and goes on with the next one. That happens in five places: for every person and every chore of a day (js/50-sim.js), for every wish somebody weighs (js/40-mind.js), for everybody who listens to news
   (G.emit in js/00-core.js), for whatever goes on in a list of journeys, fights or disasters (G.each, below), and for everything that is drawn (js/70-view.js).

   As long as G.strict is true a fault is as loud as ever: it is thrown. So it is in every test. js/99-main.js and js/helper.js switch that off for the game. There the same fault at the same place is one line in a list: how often, from
   when to when, where, and what somebody was doing. The menu shows it (js/92-faults-ui.js), and one can copy it for whoever repairs the game. Nothing of it belongs to the world or changes it.

     G.fault(error, who)       who: the person, town, journey, or a word for the part that was running
     G.each(list, fn, gone)    fn(x, i) for everything in a list that may shrink meanwhile, the last one first. What goes wrong forty times without a break is taken out of the list; gone(x) may clear up before that
     G.faults.list()           [{text, where: ['free 43-gear.js:98:12', ...], what, n, first: {year, day}, last, u: update}, ...], the most frequent first
     G.faults.count()          how often altogether      G.faults.clear()
     G.faults.hand()           the list as it is, and an empty one from here on: what a helper on another core tells the page (js/50-together.js)
     G.faults.take(list, old)  what a helper has told, or (old) what is left from the last time the game was open
     G.faults.report()         all of it as text
     G.emit('fault', {fault})  a kind of fault that has not been seen before */
(function () {
  'use strict';
  var list = new Map(), heard = new Map(), often = new WeakMap(), all = 0, telling = false, MOST = 24, LOOKS = 20;
  G.strict = true;

  /* The places in our own files it has come through, the innermost first. */
  function places(stack) {
    var out = []; String(stack || '').split('\n').forEach(function (l) {
      var m = /((?:\d\d-[\w-]+|helper)\.js)(?:\?[^:\s)]*)?:(\d+):(\d+)/.exec(l), f; if (!m || out.length > 5) return;
      f = /at (?:new |async )?([\w$.<>]+) [\[(]/.exec(l) || /^([\w$.<>\/]+)@/.exec(l); out.push((f ? f[1].replace(/^(?:Object|Array|Map|Set|Function)\.(?=\w)/, '') + ' ' : '') + m[1] + ':' + m[2] + ':' + m[3]);
    }); return out;
  }
  /* What was going on, without a name. */
  function doing(w) {
    var a, s; if (w === undefined || w === null) return ''; if (typeof w !== 'object') return String(w);
    if (w.need && w.trait) { a = w.act; s = a && a.steps && a.steps[a.i]; return a ? 'a person: ' + a.type + (s ? ' (' + s[0] + (s[0] === 'do' || s[0] === 'craft' ? ' ' + s[1] : '') + ')' : '') : 'a person who decides what to do'; }
    if (w.legs || w.crew) return 'a journey: ' + w.why + ' (' + w.st + ')'; if (w.stock && w.camp) return 'a town'; return w.k || w.kind ? String(w.k || w.kind) : '';
  }
  function today() { try { var d = G.date(); return { year: d.year, day: d.day }; } catch (e) { return { year: 0, day: 0 }; } }
  function keyOf(q) { return q.text.replace(/\d+/g, '#') + ' | ' + (q.where[0] || ''); }
  function add(q) { var m = null; if (list.size >= MOST) { list.forEach(function (x, k) { if (m === null || x.n < list.get(m).n) m = k; }); list.delete(m); } list.set(keyOf(q), q); }
  function tell(q) { if (telling) return; telling = true; try { G.emit('fault', { fault: q }); } finally { telling = false; } }
  function note(e, who) {
    var text = String((e && e.message) || e).replace(/\s+/g, ' ').slice(0, 220), h = heard.get(text), now = today(), q, l, k; all++;
    if (h && h.looks > LOOKS) q = h.last;                                      // to read where it was takes longer than everything else, and by now it is known
    else { l = places(e && e.stack); k = keyOf({ text: text, where: l }); q = list.get(k); if (heard.size > 80) heard.clear(); if (!h) heard.set(text, h = { looks: 0, last: null }); h.looks++; }
    if (q) { q.n++; q.last = now; q.u = G.UPDATE; if (h) h.last = q; return; }
    q = h.last = { text: text, where: l || [], what: doing(who), n: 1, first: now, last: now, u: G.UPDATE }; add(q); tell(q);
    if (G.faults.loud && typeof setTimeout === 'function') setTimeout(function () { throw e; }, 0);          // whoever is testing the page hears it as loudly as before
    else if (typeof console !== 'undefined') console.error(e);
  }

  G.fault = function (e, who) { if (G.strict) throw e; try { note(e, who); } catch (x) { /* nothing may go wrong in here */ } };
  /* A listener that has a lot to do (fn is a function*): whoever calls it gets all of it at once, and G._.dawn in js/50-sim.js goes through its pieces and lets a picture be drawn in between. */
  G._.inPieces = function (fn) { var all = function (a) { var g = fn(a); while (!g.next().done); }; all.pieces = fn; all.toString = function () { return String(fn); }; return all; };
  G.each = function (l, fn, gone) {
    var i, x, n; if (Array.isArray(l)) for (i = l.length - 1; i >= 0; i--) {
      x = l[i]; if (!x || typeof x !== 'object') continue; try { fn(x, i); if (often.has(x)) often.delete(x); } catch (e) {
        G.fault(e, x); G.enterTown(G.town(G.focus)); n = (often.get(x) || 0) + 1; often.set(x, n); if (n < 40) continue;
        often.delete(x); if (gone) try { gone(x); } catch (e2) { G.fault(e2, x); } n = l.indexOf(x); if (n >= 0) l.splice(n, 1); i = Math.min(i, l.length);
      }
    }
  };
  G.faults = {
    loud: false,
    count: function () { return all; },
    list: function () { return Array.from(list.values()).sort(function (a, b) { return b.n - a.n; }); },
    clear: function () { list.clear(); heard.clear(); all = 0; },
    hand: function () { var l = G.faults.list(); if (l.length) { list.forEach(function (q, k) { list.set(k, Object.assign({}, q, { n: 0 })); }); heard.clear(); all = 0; } return l.filter(function (q) { return q.n; }); },
    take: function (l, old) {
      (l || []).forEach(function (q) {
        if (!q || typeof q.text !== 'string' || !(q.n > 0)) return; q = { text: q.text.slice(0, 220), where: (Array.isArray(q.where) ? q.where : []).slice(0, 6).map(String), what: String(q.what || ''), n: Math.floor(q.n), first: q.first || today(), last: q.last || today(), u: q.u };
        var was = list.get(keyOf(q)); all += q.n; if (was) { was.n += q.n; if (!old) { was.last = q.last; was.u = q.u; } return; } add(q); if (!old) tell(q);
      });
    },
    report: function () {
      var S = G.S, l = G.faults.list().filter(function (q) { return q.n; }), out = ['Garden of Two, update ' + G.UPDATE + ' from ' + G.BUILD], d = S && today(), c = G.cores && G.cores.state && G.cores.state(), when = function (t) { return 'year ' + t.year + ', day ' + t.day; };
      if (S) out.push('The world: seed ' + S.seed + ', ' + when(d) + ', ' + S.people.length + ' people in ' + S.towns.length + ' towns' + (G.game ? ', at ' + (G.game.trip ? 'full speed' : G.game.speed + 'x') : '') + (c && c.helpers ? ' on ' + (c.helpers + 1) + ' cores' : '') + ', ' + G.steps() + ' steps to a tick');
      if (c && c.trouble) out.push('A helper stopped: ' + c.trouble); out.push(l.length ? 'What went wrong: ' + all + ' times in ' + l.length + (l.length === 1 ? ' place' : ' places') : 'Nothing went wrong.');
      l.forEach(function (q, i) { out.push('', (i + 1) + '. ' + q.n + (q.n === 1 ? ' time, ' + when(q.last) : ' times, from ' + when(q.first) + ' to ' + when(q.last)) + ', update ' + q.u, '   ' + q.text); if (q.what) out.push('   ' + q.what); q.where.forEach(function (w) { out.push('   at ' + w); }); });
      return out.join('\n');
    }
  };
})();
