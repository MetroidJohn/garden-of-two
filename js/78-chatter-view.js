/* Garden of Two — who mutters something just now, and for how long one sees it. js/45-chatter.js says what is true for somebody and finds the words, js/70-view.js draws the bubbles, the same ones as for
   conversations. Nobody in the world hears any of it: nothing is written into the people, and nothing is saved but how much of it one likes to see, and what has been said lately.

   Only at normal speed and three times as fast, only for those one can see and read, never while somebody really talks with them, and never where it would hide a conversation, a panel or a face.
   A picture over a head that stands for a mood and nothing else (a star, a heart) becomes a fitting line three times out of four.

   V.aside(r)     asked by js/70-view.js for everybody it draws: {text, icon, kind} while they mutter, {text: ''} if only the picture is to go, or null
   G._.chatty       {LEVELS, get(), set(v)} for the menu: 'little', 'normal' or 'lots' */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit, B = G.chatter; if (!K || !K.room || !B) return;           // no display here
  var KEY = 'garden-of-two-chatter', SAID = 'garden-of-two-said', T = K.T;
  /* gap: seconds from one to the next, from and to. most: how many at once, and in a full town on a big screen. */
  var LEVELS = [
    { v: 'little', word: 'Little', say: 'Now and then somebody says something to themselves. Most of the time one hears the wind.', gap: [13, 24], most: 1, more: 1 },
    { v: 'normal', word: 'Normal', say: 'Every few seconds somebody grumbles, hums, or calls something over to somebody.', gap: [4, 8], most: 2, more: 3 },
    { v: 'lots', word: 'A lot', say: 'Somebody is always saying something. In a big town, several of them are.', gap: [1.8, 3.6], most: 3, more: 5 }
  ], level = LEVELS[1];
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function keep(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* no storage: fine */ } }
  function pick(v) { return LEVELS.filter(function (l) { return l.v === v; })[0]; }
  level = pick(load(KEY)) || level;
  G._.chatty = { LEVELS: LEVELS, get: function () { return level.v; }, set: function (v) { var l = pick(v); if (!l || l === level) return; level = l; keep(KEY, v); next = time + 600; } };

  /* What one has read lately is not said again tomorrow either. */
  try { B.recall(JSON.parse(load(SAID) || '[]')); } catch (e) { B.recall([]); }
  var fresh = 0;
  function remember() { if (!fresh) return; fresh = 0; keep(SAID, JSON.stringify(B.memory())); }
  function said(c) { B.say(c); if (++fresh > 11) remember(); }
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('pagehide', remember);

  /* time runs only while the world does, in milliseconds: whoever pauses can finish reading. */
  var on = new Map(), later = [], quiet = new Map(), moods = new Map(), time = 0, last = 0, next = 1500, at = {}, seed = Date.now() % 1000003;          /* not the same ones every time one opens the game */
  function dice(a, b) { return a + K.dice() * (b - a); }
  function clear() { on.clear(); later.length = 0; }
  G.on('loaded', function () { clear(); quiet.clear(); moods.clear(); next = time + 1500; }); G.on('focus', function () { clear(); next = time + 900; });
  /* As long as it takes to read: a glance to find it, and then some sixteen letters a second. */
  function long(text) { return G.clamp(1250 + text.length * 62, 2300, 5000); }

  var WALKS = { walk: 1, carry: 1 };
  function talks(p) { return !!(p.say && p.say.text && G.S.tick <= p.say.until) || !!(p.act && /^(talk|fight)$/.test(p.act.type)); }
  function wake(r) { return r && r.out && r.p.pose !== 'sleep' && r.stage !== 'baby' && r.p.died === undefined && !r.p.at; }
  /* Inside what one sees between the panels, with some air above for the words, and not on the way behind one of the plates. */
  function seen(r) {
    var m = K.margin, d = at.dpr, x = (r.x * at.Z - at.left) / d, y = (r.y * at.Z - at.top) / d, i, w, far = WALKS[r.p.pose] ? 100 : 26; for (i = 0; i < walls.length; i++) { w = walls[i]; if (x > w.x - far && x < w.x + w.w + far && y > w.y - far * 0.7 && y < w.y + w.h + far * 0.7 + 70) return false; }
    return x > m.left + 26 && x < at.W / d - m.right - 26 && y > m.top + 96 && y < at.H / d - m.bottom - 6;
  }
  /* The plates and panels that lie over the land, looked up twice a second, and five times while somebody has something to say. What lets the pointer through is only a frame around them. */
  var walls = K.walls = [], looked = -1e9, watched = null;          // and at once when a note comes up: nobody talks from behind it
  function plates(ms) {
    var root = document.getElementById('ui'), notes; if (!watched && window.MutationObserver && (notes = root && root.querySelector('.notes'))) { watched = new MutationObserver(function () { looked = -1e9; }); watched.observe(notes, { childList: true }); }
    if (ms - looked < (on.size ? 200 : 500) && ms >= looked) return; looked = ms; walls.length = 0; if (root) down(root, 0);
    function down(e, n) {
      for (var c = e.firstElementChild, s, r; c; c = c.nextElementSibling) {
        s = getComputedStyle(c); if (s.display === 'none' || s.visibility === 'hidden') continue; if (s.pointerEvents === 'none' || s.display === 'contents') { if (n < 7) down(c, n + 1); continue; }
        r = c.getBoundingClientRect(); if (r.width > 3 && r.height > 3) walls.push({ x: r.left, y: r.top, w: r.width, h: r.height });
      }
    }
  }
  V.aside = function (r) {
    var c = on.size ? on.get(r.id) : null; if (!c) return null; if (r.p.say && r.p.say.text && G.S.tick <= r.p.say.until) { off(r.id, 'real talk'); return null; } return c;          // somebody really talks with them: that comes first
  };
  /* way: to which side of them the bubble hangs, 0.5 is above. Two who talk in passing have theirs side by side. */
  function show(r, text, ctx, ms, way) { on.set(r.id, { text: text, icon: 'ui_talk', kind: 'say', context: ctx, from: time, to: time + (ms || long(text)), way: way }); quiet.set(r.id, time); }
  var tally = { asked: 0, answered: 0, why: {}, gone: {} };                      // for tests
  function off(id, why) { if (on.get(id).text) tally.gone[why] = (tally.gone[why] || 0) + 1; on.delete(id); }
  function count() { var n = 0; on.forEach(function (c) { if (c.text) n++; }); return n; }

  /* ---- a star, a heart: what kind of line would say the same ---- */
  var LIKE = {
    ui_star: 'stars night moon remember history fireside wish', ui_heart: 'love couple thankful happy new_parent', ui_talk: 'greet gossip neighbor news_thing', ui_joy: 'happy music dance feast', ui_note: 'music bored dance', ui_food: 'hungry smell_food eat', ui_water: 'thirsty drink', ui_warmth: 'cold fireside', ui_rest: 'tired rest', ui_sun: 'noon heat morning summer',
    ui_spring: 'spring flowers morning', ui_summer: 'summer heat noon', ui_autumn: 'fall', ui_winter: 'winter snow cold', ui_rain: 'rain after_rain storm', ui_snow: 'snow winter', ui_cloud: 'rain wind think idle', ui_moon: 'moon night', ui_grave: 'mourn miss sad', ui_health: 'sick well_again hurt', ui_traveler: 'traveler stranger guest_here new_here', ui_town: 'town_near friends_town small_town big_town', fruit: 'pick_food eat hungry'
  };
  Object.keys(LIKE).forEach(function (k) { LIKE[k] = LIKE[k].split(' '); });
  function mood(r) {
    var s = r.p.say, k, c, m; if (!s || s.text || !LIKE[s.icon] || G.S.tick > s.until) return; k = s.icon + s.until; m = moods.get(r.id); if (m && m.k === k) { if (m.gone && !on.has(r.id)) on.set(r.id, { text: '', to: 1e15, k: k }); return; }
    m = { k: k, gone: false }; moods.set(r.id, m); if (K.dice() > 0.75 || count() >= most() || on.has(r.id)) return;
    for (k = 0; k < 3; k++) { c = B.find(r.p, seed++, LIKE[s.icon]); if (c && LIKE[s.icon].indexOf(c.context) >= 0 && !c.again && K.room(r, c.text) <= 60) break; c = null; } if (!c) return; said(c); m.gone = true; show(r, c.text, c.context); next = Math.max(next, time + 2500);
  }

  /* ---- who is next ---- */
  function most() { var d = at.dpr, big = at.W / d * at.H / d > 1.1e6; return big && crowd > 11 ? level.more : level.most; }
  var crowd = 0;
  /* Whoever is about to go through a door would take the words along. */
  function leaving(p) { var a = p.act, s = a && a.steps && a.steps[a.i], n = s && a.steps[a.i + 1]; return !!n && s[0] === 'go' && n[0] === 'do' && n[1] === 'enter' && Math.abs(s[1] - p.x) + Math.abs(s[2] - p.y) < 11 * (G.game.speed || 1); }
  function free(r) { return wake(r) && seen(r) && !on.has(r.id) && !talks(r.p) && !leaving(r.p); }
  /* Those who have been quiet for the longest time first, whoever one is following a little more often, and rather somebody at work or on a bench than somebody walking past: words that stand still are easier to read. */
  var STILL = { work: 3, sit: 2, eat: 2, think: 2, dance: 1.4, stand: 1.4, walk: 0.8, carry: 1.2 };
  function turns(l) {
    var f = V.following && V.following(), loud = K.all.filter(function (r) { return r.out && (talks(r.p) || on.has(r.id)); }); return l.map(function (r) {
      var q = quiet.has(r.id) ? time - quiet.get(r.id) : 90000, w = Math.min(1, 0.02 + q * q / 3.6e9) * (r.id === f ? 3 : 1) * (STILL[r.p.pose] || 1) * (r.stage === 'child' ? 0.55 : 1) * (r.p.say ? 0.3 : 1) * (loud.some(function (q) { return Math.abs(q.x - r.x) < 95 && q.y - r.y < 40 && r.y - q.y < 75; }) ? 0.12 : 1); return          /* and rather where nobody else is talking: their words need the room */ [-Math.log(1 - K.dice()) / w, r];
    }).sort(function (a, b) { return a[0] - b[0]; }).map(function (q) { return q[1]; });
  }
  function speak() {
    var l = [], i, j, r, q, c, best = null, two = most() - count() > 1, n; K.all.forEach(function (r) { if (free(r)) l.push(r); }); if (!l.length) return false; n = l.length; l = turns(l);
    for (i = 0; i < n && i < 6; i++) {
      r = l[i];
      if (K.dice() < 0.5 && (two || (level.most < 2 && !count()))) for (j = 0; j < n; j++) {                     // two who are close to each other: one of them says something, and the other one has an answer
        q = l[j]; if (q === r || Math.abs(q.x - r.x) > 62 || Math.abs(q.y - r.y) > 50 || (WALKS[q.p.pose] && WALKS[r.p.pose] && q.p.dir !== r.p.dir)) continue; c = B.meet(r.p, q.p, seed++); if (!c && (c = B.meet(q.p, r.p, seed++))) { q = r; r = l[j]; } if (!c || c.again || K.room(r, c.text[0]) > 40 || K.room(q, c.text[1]) > 400) { r = l[i]; continue; }
        said(c); show(r, c.text[0], c.context, Math.max(long(c.text[0]), 3000), r.x <= q.x ? 1 : 0); quiet.set(q.id, time); tally.asked++; later.push({ t: time + 1500, r: q, p: r, text: c.text[1], c: c.context }); return true;
      }
      c = B.find(r.p, seed++); if (!c) continue; j = K.room(r, c.text); if (j > 40) continue; if (!c.again) { best = [r, c]; break; } if (!best || c.again > best[1].again) best = [r, c];
    }
    if (!best || (best[1].again && best[1].again < 60 && n > 3)) return false; said(best[1]); show(best[0], best[1].text, best[1].context); return true;
  }

  /* ---- every picture ---- */
  function fits() { var g = G.game; return !!g && g.state === 'playing' && !g.trip && (g.speed === 0 || ((g.speed === 1 || g.speed === 3) && (g.flow || 1) === 1)) && at.Z / at.dpr >= 1.9 && !(G.far && G.far.on) && !(G.sky && G.sky.on); }
  function tend(ms) {
    var dt = last ? G.clamp(ms - last, 0, 200) : 0, i, a, r; last = ms; if (!G.S || !G.game) return; K.at(at);
    if (!fits()) { if (on.size || later.length) clear(); next = Math.max(next, time + 900); return; } if (!G.game.speed) return;          // everybody stands still, and so do the words
    time += dt; plates(ms);
    on.forEach(function (c, id) { var r = K.folk.get(id); if (!r || !wake(r)) return off(id, r && !r.out ? 'gone inside' : 'asleep or away'); if (!c.text) { if (!r.p.say || r.p.say.text || r.p.say.icon + r.p.say.until !== c.k) on.delete(id); return; } if (time > c.to) off(id, 'read'); else if (r.over > 0) off(id, 'no room anymore'); else if (r.p.act && r.p.act.type === 'fight') off(id, 'fight'); });
    for (i = 0; i < later.length; i++) { a = later[i]; if (time < a.t) continue; later.splice(i--, 1); r = a.r; if (wake(r) && !on.has(r.id) && !talks(r.p) && on.has(a.p.id) && Math.abs(r.x - a.p.x) < 170 && Math.abs(r.y - a.p.y) < 130 && K.room(r, a.text) < 700) { tally.answered++; show(r, a.text, a.c, 0, r.x < a.p.x ? 1 : 0); } else { i = !on.has(a.p.id) ? 'the first one is gone' : talks(r.p) ? 'really talks' : !wake(r) || on.has(r.id) ? 'not free' : K.room(r, a.text) >= 700 ? 'no room' : 'too far'; tally.why[i] = (tally.why[i] || 0) + 1; break; } }
    for (crowd = 0, i = 0; i < K.all.length; i++) { r = K.all[i]; if (!wake(r) || !seen(r)) continue; crowd++; if (r.p.say && !talks(r.p)) mood(r); }
    if (time < next) return; if (count() >= most() || later.length) { next = time + 350; return; }
    next = time + (speak() ? dice(level.gap[0], level.gap[1]) * 1000 : 800); if (quiet.size > 400) quiet.clear(); if (moods.size > 400) moods.clear();
  }
  var draw = V.draw; V.draw = function (alpha, ms) { tend(ms === undefined ? performance.now() : ms); return draw.apply(this, arguments); };
  G._.chatter = { on: on, tally: tally, free: free, tend: tend, clear: clear, time: function () { return time; }, soon: function () { next = time; }, show: show };          // for tests
})();
