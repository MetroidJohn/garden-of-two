/* Garden of Two — diplomacy on the page of a town, in the part "Others": what its word is worth, its treaties like sheets of paper with every line in plain words, who lives with whom to speak for a town, closed gates and
   last words, where the border runs, and how its country decides. The sentences come from js/50-diplomacy.js (G.diploWords), and nothing in here changes the world. */
(function () {
  'use strict';
  const UI = G.ui, K = UI && UI.kit; if (!K || !G.diploWords) return;
  const { el, button, put, show, keep, paint, pic, part } = K;
  const sheet = document.createElement('style'); sheet.textContent = '.treaties{display:grid;gap:9px;margin:8px 0}.treaty{display:grid;gap:3px;padding:6px 8px 10px 16px;border:6px solid transparent;border-image:var(--b-sheet);color:var(--ink);font-size:15px;line-height:1.25}.treaty b{font-size:16px}.treaty .dim{color:var(--c-b)}'
    + '.treaty ul{margin:3px 0 2px;padding:0;list-style:none;display:grid;gap:3px}.treaty li{padding-left:13px;position:relative}.treaty li::before{content:"";position:absolute;left:1px;top:7px;width:6px;height:6px;background:var(--c-q)}.treaty.old{opacity:.62}.treaty.old li::before{background:var(--c-3)}.diplo-rows{margin:6px 0 0;padding:0;list-style:none;display:grid;gap:5px;font-size:15px;line-height:1.25}.diplo-rows .person{width:100%}';
  document.head.append(sheet);
  const text = o => String(o || ''), sure = fn => { try { return fn(); } catch (e) { if (!sure.told) { sure.told = 1; console.error(e); } return null; } };
  function paper(q) {
    const name = el('b', ''), who = el('span', 'dim'), lines = el('ul', ''), signed = el('span', 'dim'), li = el('article', 'treaty', name, who, lines, signed);
    li._tell = q => {
      put(name, q.name || 'A promise'); put(who, 'With ' + q.other + '. ' + text(q.text)); li.classList.toggle('old', q.st !== 'holds' && q.st !== 'talks');
      keep(lines, q.lines.map(l => l.text).concat(q.kept || []), (l, i) => l, l => el('li', '', l)); put(signed, q.who && q.who.length ? 'Signed by ' + G.list(q.who) + '.' : ''); show(signed, !!signed.textContent);
    };
    li._tell(q); return li;
  }
  UI.diploPart = function (t) {
    const word = el('p', ''), house = el('p', 'dim'), list = el('div', 'treaties'), posts = el('ul', 'diplo-rows'), rest = el('ul', 'diplo-rows'), box = part('Treaties and envoys', word, house, list, posts, rest);
    return {
      node: show(box, false), tell() {
        const w = sure(() => G.diploWords(t)), some = w && (w.treaties.length || w.posts.length || w.press.length || w.borders.length || w.house); show(box, !!some); if (!some) return;
        put(word, w.word ? w.word.text : ''); put(house, w.house ? [w.house.text].concat(w.house.charter && w.house.charter.length ? ['Written down there: ' + G.list(w.house.charter.map(c => c.name)) + '.'] : []).join(' ') : ''); show(house, !!house.textContent);
        const rank = { talks: 0, holds: 1, broken: 2, over: 3 }, l = w.treaties.slice().sort((a, b) => rank[a.st] - rank[b.st]).slice(0, 7);
        keep(list, l, q => q.id, paper, (li, q) => li._tell(q)); show(list, l.length > 0);
        keep(posts, w.posts, q => q.id, q => { const p = G.person(q.p), art = p && K.face ? K.face(p, 2) : null, say = el('span', 'words', q.text), li = el('li', '', button('person', () => p && UI.person(p.id), art ? el('span', 'badge', art) : null, say)); li._s = say; return li; }, (li, q) => put(li._s, q.text)); show(posts, w.posts.length > 0);
        const more = w.press.map(q => q.text).concat(w.borders.map(q => q.text)); keep(rest, more, q => q, q => el('li', 'dim', q)); show(rest, more.length > 0);
      }
    };
  };
})();
