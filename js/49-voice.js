/* Garden of Two — whose voice that is, at night. The first two woke up with nothing and nobody to ask. What is said to them in their sleep is the first thing anybody has ever told them, so they take it for the
   word of something very large, and go and do it. Their children have grown up with the story, and their grandchildren have heard that there is one. It is told less well each time, and it fades when the
   voice is silent for years. A dream that came true keeps it alive for a while.

   G._.sway(p)    0..1: how much a dream from outside weighs with somebody. Everything that becomes of dreams asks for it: js/44-hints.js, js/49-works.js, js/49-persuade.js, js/49-goals.js, js/50-sim.js
   p.gen          how many generations away from the first two: 0 for them, 1 for their children, in between if the parents are not equally far. A stranger counts as FAR. Worlds that never had it work it out.
   S.voice        {since: when the last dream was sent, k: 0..1, how well it is remembered as of then} or nothing in worlds that never had it: then the latest dream anybody has had counts. */
(function () {
  'use strict';
  var C = G.C, FAR = 6, QUIET = 16;                                          // QUIET: after so many years without a word only half of it is left
  function parent(id, deep) { var q = id && G.person(id); return q ? farOf(q, deep) : FAR; }
  function farOf(p, deep) {
    if (p.gen !== undefined) return p.gen; if (p.from === 'garden') return 0; if (!p.mom && !p.dad) return FAR;
    if (deep > 5) return FAR + 2; return between(parent(p.mom, deep + 1), parent(p.dad, deep + 1));
  }
  function between(a, b) { return Math.round((1 + (a + b) / 2) * 100) / 100; }
  var born = G.newPerson; G.newPerson = function (o) { var p = born.apply(this, arguments); if (p && p.gen === undefined) p.gen = farOf(p, 0); return p; };

  function memory() {
    var v = G.S.voice, since, k; if (v) { since = v.since; k = v.k; } else { since = 0; k = 1; G.S.people.forEach(function (p) { if (p.dream && p.dream.sent > since) since = p.dream.sent; }); }
    return G.clamp(k, 0, 1) * Math.pow(0.5, Math.max(0, G.since(since)) / QUIET);
  }
  G._.sway = function (p) { var k = memory(), n = Math.pow(0.72, farOf(p, 0) * (1.3 - 0.5 * k)) * (0.4 + 0.6 * k); return n < 0.02 ? 0 : Math.min(1, n); };
  /* Somebody is spoken to again: js/50-sim.js. Only the copy of the world that the player sees comes by here. */
  G._.spoken = function () { var k = memory(); var v = G.S.voice || (G.S.voice = { since: 0, k: 1 }); v.since = G.S.tick; v.k = Math.round((k + (1 - k) * 0.08) * 1000) / 1000; };
  /* And it came true. */
  function true1() { var v = G.S.voice; if (v) v.k = Math.round(Math.min(1, v.k + (1 - v.k) * 0.14) * 1000) / 1000; }
  G._.cameTrue = true1; G.on('work', function (e) { if (e.what === 'done' && e.work && e.work.text && (!e.work.ended)) true1(); });

  /* One sentence above the line where the dream is written. */
  G._.swayWords = function (p) {
    var n = G._.sway(p), he = p.sex === 'f' ? 'she' : 'he';
    return n >= 0.8 ? p.name + ' would follow such a voice anywhere.' : n >= 0.5 ? 'To ' + p.name + ' such a voice is very nearly an order.' : n >= 0.3 ? p.name + ' has grown up with stories about this voice, and listens.'
      : n >= 0.12 ? p.name + ' has heard that people used to follow their dreams, and half believes it.' : 'To ' + p.name + ', as to most people, it is only a dream. If it fits, ' + he + ' may act on it.';
  };
  /* Would they drop everything that can wait? */
  G._.devoted = function (p) { return G._.sway(p) >= 0.5; };

  /* Whatever takes material for a work that was asked for comes before the things that can wait, for everybody who still believes in the voice. G.workUrge in js/49-works.js sends them there; this is for the hours in between. */
  var pull = G.goalPull; G.goalPull = function (p, j) {
    var s = pull ? pull(p, j) : 0, l, i, pr; if (!j.project && !j.goal) return s;
    for (l = G.S.projects, i = 0; i < l.length; i++) { pr = l[i]; if (pr.vow && (pr.id === j.project || pr.what === j.goal)) return s + 26 * G._.sway(p); } return s;
  };
})();
