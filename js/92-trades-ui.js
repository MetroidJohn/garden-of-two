/* Garden of Two — on the cards: what somebody does, how good they are and who taught them, what they are making and for whom, and what they get for it; who does what in a town, and
   whom they are missing; and a small notice when somebody becomes a master. All of it is asked from js/49-trades.js. Nothing in here changes the world. */
(function () {
  'use strict';
  const UI = G.ui, K = UI && UI.kit; if (!K || !G.workWords) return;
  const { el, button, put, show, swap, keep, paint, pic, icon, tile, tiles, face, part, every, note, inText } = K, LEVEL = [', learning', '', ', good at it', ', a master'];
  /* Asks without touching the dice, so that a world goes on the same whether anybody reads about it or not. */
  function ask(fn, other) { const r = G.S.rng; let x; try { x = fn(); } catch (e) { if (!ask.told) { ask.told = 1; console.error(e); } x = other; } G.S.rng = r; return x; }
  function signOf(d) { const it = d.what.item && G.item(d.what.item); return G.icon(it ? d.what.item : 'job_' + (d.job || 'toolmaker')); }
  /* One line for everything that has been agreed on: what it is about, and the words. */
  function lines(box, list, side) {
    show(box, list.length > 0);
    keep(box, list, q => q.d.id, q => { const c = pic(signOf(q.d), 2), t = el('span', 'text'), n = button('news-row deal-row', () => n._go(), c, t); n._c = c; n._t = t; return el('li', '', n); }, (li, q) => { const n = li.firstChild; paint(n._c, signOf(q.d), 2); put(n._t, q.text); n._go = () => { const other = G.person(side && q.d.who === side.id ? q.d.by : q.d.who); if (other) K.openPerson(other.id); }; });
  }

  /* ---- somebody ---- */
  UI.jobPart = function (p) {
    const sign = pic(G.icon('ui_deal'), 3), head = el('b', 'big-word'), does = el('span', ''), how = el('p'), more = el('p', 'dim'), now = el('ul', 'news deals'), past = el('p', 'dim'), row = el('div', 'lead-row', sign, el('div', '', head, does));
    const own = tiles([], 'small'), ownText = el('p', 'dim', 'What is really ' + K.she(p).her + ' own:'), purse = el('p', 'belief'), box = part('Work', row, how, more, now, past, ownText, own, purse);
    return { node: show(box, false), tell: every(1400, () => {
      const w = ask(() => G.workWords(p), null); show(box, !!w && !!(w.job || w.now.length || w.past.length || w.own.length || w.purse || w.fine.length)); if (!w) return;
      show(row, !!w.job); if (w.job) { paint(sign, G.icon(w.job.sign), 3); put(head, w.title); put(does, w.does); }
      const a = [w.how, w.known].filter(Boolean).join(' '), b = [w.taught, w.best].concat(w.fine).filter(Boolean).join(' '); put(how, a); show(how, !!a); put(more, b); show(more, !!b);
      lines(now, w.now, p); const last = w.past.map(q => q.text).join(' '); put(past, last ? 'Before that: ' + last : ''); show(past, !!last);
      const l = w.own.filter(id => G.item(id)); show(ownText, l.length > 0); show(own, l.length > 0); keep(own, l, id => id, id => tile(id, { scale: 2 }));
      show(purse, w.purse > 0); if (w.purse > 0 && purse._n !== w.purse) { purse._n = w.purse; swap(purse, icon('ui_purse', 2), el('span', '', w.purse === 1 ? 'One coin in the purse.' : w.purse + ' coins in the purse.')); }
    }) };
  };

  /* ---- a town ---- */
  UI.workPage = function (t) {
    const few = el('p', 'dim', 'Everybody does a little of everything here. There are few enough of them for that.'), rows = el('ul', 'folk-rows trades'), who = part('Who does what', few, rows), gone = el('ul', 'folk-rows trades'), miss = part('Whom they are missing', gone);
    const now = el('ul', 'news deals'), open = part('What they have agreed on', now), past = el('ul', 'news deals'), was = part('Not long ago', past);
    return { id: 'work', word: 'Work', art: () => G.icon('ui_deal'), node: el('div', '', who, miss, open, was), tell: every(1700, () => {
      const w = ask(() => G.workOfTown(t), null); if (!w) return; show(few, !w.jobs.length); show(rows, w.jobs.length > 0);
      keep(rows, w.jobs, q => q.k, q => { const c = pic(G.icon(q.sign), 2), nm = el('b', 'name'), box = el('div', 'chips'), li = el('li', 'trade', el('span', 'badge', c), el('div', '', nm, box)); li._c = c; li._n = nm; li._b = box; return li; }, (li, q) => {
        paint(li._c, G.icon(q.sign), 2); put(li._n, q.name); keep(li._b, q.people.slice(0, 4), p => p.id + ':' + p.job.level, p => button('chip', () => K.openPerson(p.id), face(p, 1), el('span', 'text', p.name + (p.job.with ? LEVEL[0] : LEVEL[p.job.level]))));
      });
      show(miss, w.missing.length > 0); keep(gone, w.missing, q => q.k, q => el('li', 'trade', el('span', 'badge faint', pic(G.icon(q.sign), 2)), el('div', '', el('b', 'name', q.name), el('p', 'dim', q.text))));
      const say = d => ({ d, text: ask(() => G.dealWords(d), '') }); show(open, w.deals.length > 0); lines(now, w.deals.slice(-6).reverse().map(say)); show(was, w.last.length > 0); lines(past, w.last.map(say));
    }) };
  };

  /* ---- the chronicle, and notices ---- */
  const art = UI.entryArt, go = UI.entryGo;
  UI.entryArt = e => { if (e.kind !== 'deal') return art ? art(e) : null; const p = e.who && e.who.length ? G.person(e.who[0]) : null; return e.what && G.item(e.what) ? icon(e.what, 2) : pic(G.icon(p && p.job && !/shaken hands|agreed/.test(e.text) ? 'job_' + p.job.k : 'ui_deal'), 2); };
  UI.entryGo = e => e.kind === 'deal' && e.who && e.who.length ? () => K.openPerson(e.who[0]) : go ? go(e) : null;
  G.on('deal', e => {
    if (!K.playing() || !e) return; const p = e.p, t = e.town;
    if (e.what === 'first') { const d = e.deal; note(d.names[0] + ' and ' + d.names[1] + ' have agreed on something: a thing for a day of work. Nobody had ever done that.', { kind: 'deal', art: G.icon('ui_deal'), gold: true, ms: 9000, act: () => K.openPerson(d.who) }); }
    else if (e.what === 'master') note('They call ' + p.name + ' a master in ' + inText(t.name) + ' now: ' + G.calling(p).toLowerCase() + '.', { kind: 'master', art: G.icon('job_' + p.job.k), gold: true, ms: 8000, act: () => K.openPerson(p.id) });
    else if (e.what === 'called') note(p.name + ' has been asked for in ' + inText(e.to.name) + '.', { kind: 'called', art: G.icon('job_' + p.job.k), ms: 7000, act: () => K.openPerson(p.id) });
    else if (e.what === 'lost') note('With ' + p.name + ' went the last one in ' + inText(t.name) + ' who really knew the trade.', { kind: 'lost', art: G.icon('job_' + e.k), ms: 8000, act: () => K.openTown && UI.town(t.id, 'work') });
  });
})();
