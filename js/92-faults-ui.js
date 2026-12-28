/* Garden of Two — what went wrong behind the scenes, as a small part of the menu: how often, and all of it as text that one can copy for whoever repairs the game. js/05-faults.js has the list and says what it is good for.
   The list is kept on this computer until two updates later, so that it is still there after the game has been closed. The first time something goes wrong there is one small notice, and not another one until the game is opened again. */
(function () {
  'use strict';
  const UI = G.ui, K = UI && UI.kit, F = G.faults, KEY = 'garden-faults'; if (!K || !F) return;
  const { el, button, put, show, attr, named } = K; let was = 0, news = false, said = false;
  const sheet = document.createElement('style'); sheet.textContent = '#ui textarea{pointer-events:auto}.faults-text{display:block;width:100%;height:132px;resize:none;border:4px solid transparent;border-image:var(--b-well);background:none;color:var(--text);font:12px/1.35 ui-monospace,Consolas,monospace;padding:7px 9px;white-space:pre;overflow:auto;user-select:text}.faults-text:focus{outline:3px solid var(--gold)}'; document.head.append(sheet);
  function read() { try { const l = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(l)) F.take(l.filter(q => q && q.u >= G.UPDATE - 2), true); } catch (e) { /* no storage, or nothing in it: fine */ } }
  function write() { try { const l = F.list(); if (l.length) localStorage.setItem(KEY, JSON.stringify(l)); else localStorage.removeItem(KEY); } catch (e) { /* no storage: fine */ } }
  read(); was = F.count(); window.addEventListener('pagehide', write);
  G.on('fault', () => { news = true; });
  setInterval(() => {
    if (F.count() !== was) { was = F.count(); write(); }
    if (news && !said && G.game && G.game.state === 'playing' && !G.game.trip && UI.note) { said = true; UI.note('Something went wrong behind the scenes. Everybody else goes on with their day.', { pic: 'ui_question', kind: 'fault', ms: 9000, act: () => { UI.menu(); const p = document.querySelector('dialog .faults-text'); if (p) p.closest('section').scrollIntoView({ block: 'center' }); }, go: 'Show it' }); }
  }, 2500);

  /* Into the clipboard. Where a page may not do that by itself, the text is marked, and the old way often still works. */
  function copy(area, done) {
    const old = () => { let ok = false; area.focus(); area.select(); try { ok = document.execCommand('copy'); } catch (e) { ok = false; } done(ok); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(area.value).then(() => done(true), old); else old();
  }
  UI.faultsPart = function () {
    const say = attr(el('p', 'dim'), 'role', 'status'), area = named(el('textarea', 'faults-text'), 'What went wrong, to copy'); let shown = -1, held = 0; area.readOnly = true; area.spellcheck = false; area.wrap = 'off';
    const take = button('plain', () => copy(area, ok => { held = Date.now() + 9000; put(say, ok ? 'Copied. Now paste it into your conversation with Claude.' : 'The game may not copy by itself here. The text is marked: press Ctrl and C, then paste it into your conversation with Claude.'); }), 'Copy it for Claude');
    const drop = button('plain', () => { F.clear(); was = 0; write(); held = 0; tell(true); }, 'Forget it'), row = el('div', 'choices-row', take, drop), p = K.part('Behind the scenes', say, area, row);
    const tell = now => {
      const n = F.count(), l = F.list().length; if (!now && (n === shown || document.activeElement === area || Date.now() < held)) return; shown = n; show(area, n > 0); show(row, n > 0); if (n) area.value = F.report();
      put(say, !n ? 'Nothing has gone wrong. If something ever does, everybody else goes on with their day, and what happened is written down here.' : (n === 1 ? 'Something went wrong once.' : 'Something went wrong ' + n.toLocaleString('en-US') + ' times' + (l > 1 ? ', in ' + l + ' places.' : ', always in the same place.')) + ' Everybody else went on with their day. Copy this for Claude, and it can be repaired.');
    };
    tell(true); const t = setInterval(() => { if (p.isConnected) tell(); else clearInterval(t); }, 1500); return p;
  };
})();
