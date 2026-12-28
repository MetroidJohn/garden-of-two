/* Garden of Two — the way to a fight and back. js/49-war.js knows why there is a war, who goes, and how a blow falls. This file is about everything that somebody at the window sees of it.

   Those who go meet at the stores of their town. Each takes a weapon down, they wait for each other, and then they walk out over the edge of the land in a loose row, while the others stand still and look
   after them. In the other town they come in over the edge on the side they really come from, one behind the other. Whoever looks up first calls out, and the word goes from ear to ear: some run to the stores
   for whatever hangs there, the others close a door behind them. Afterward they carry home what they carry home, on foot, and hang everything back where it was.

   As long as days are lived one after the other (S.flow = 1, at every speed). While years fly by, js/49-war.js does all of this in one moment, and whatever is half done here is brought to an end at once.

   trip.tail: [ids] still outside the land, tailAt: when the next one steps over      trip.off: tick when they left the stores      trip.looked: [ids] who have looked after them
   trip.load: {person id: {id, n}} what each of them carries home      trip.inn: tick when they came home, until everything hangs in the stores again, racked: [ids] who are done with that
   trip.fight: more of it: step 'come' until the first blow, seen: tick when somebody called out, by: who that was, told: {person id: tick when they hear of it}, meet: {x, y} where the row closes up,
   from: tick of the first blow      p.bed: the bed at home of somebody on a journey (js/48-voyage.js) */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, K = G.politics, NONE = [];
  function person(id) { return G.byId(G.S.people, id); }
  function crewOf(t) { return t.crew.map(person).filter(Boolean); }
  function low(t) { return String(t.name).replace(/^The /, 'the '); }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function slow() { return (G.S.flow || 1) <= 2; }
  function act(type, label, steps) { return { type: type, label: label, steps: steps, i: 0, n: 0, busy: true }; }
  function dist(p, q) { return Math.max(Math.abs(G.dx(p.x, q.x + 0.5)), Math.abs(p.y - q.y - 0.5)); }          // the way js/20-world.js measures "near": the longer of both sides
  function apart(p, q) { return Math.max(Math.abs(G.dx(p.x, q.x)), Math.abs(p.y - q.y)); }
  function face(p, q) { var dx = G.dx(p.x, q.x), dy = q.y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); }
  function own(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest; }); }
  function pile(t) { return inTown(t, function () { return G.built('stock')[0] || { x: t.camp.x, y: t.camp.y, w: 1, h: 1 }; }); }
  function toPile(t, near) { var b = pile(t); return ['go', b.x, b.y, b.w, b.h, near || 1]; }
  function toEdge(t, near) { var e = t.exit; return ['go', e.x, e.y, e.w || 1, e.h || 1, near || 2]; }
  function below(p) { return !!(p.in && G.mineAt && G.mineAt(p.in)); }
  function where(t) { return G.town(t.inn || t.st === 'gather' ? t.home : t.to || t.home); }          // the town whose ground they are standing on
  G.outOfEar = function (p) { return slow() && below(p); };
  /* Is it too late in the day to begin? Nobody walks toward strange houses when it will be dark before they are there. */
  G.tooLate = function () { return slow() && G.date().t > C.DUSK - 170; };
  /* Whoever stands in a town that is not theirs in order to fight it. They are nobody's guest there. */
  G.isFoe = function (p) { var t = G.trip(p.guest); return !!t && t.why === 'war' && !!t.word && t.word.k !== 'guard' && !!K.war && (!!t.fight || !!t.word.side || !!G.atWar(G.town(t.home), G.town(t.to))); };

  /* ================================================================ at the stores
     Asked when a band has been called: true if they are going to see to their weapons themselves. */
  G.muster = function (t, home) {
    if (!slow()) return false;
    t.off = 0; t.call = {}; crewOf(t).forEach(function (p, i) { t.call[p.id] = G.soon(2 + i * 5 + G.int(0, 9)); });
    G.emit('war', { trip: t, tie: G.tie(home, G.town(t.to || t.foe)), what: 'muster', friend: !!t.word.side || t.word.k !== 'war' }); return true;          // foe: they go to meet them on the way, js/49-meeting.js
  };
  var ARMS = ['musket', 'sword', 'bow', 'stone_spear', 'wooden_spear'], TOOLS = ['stone_axe', 'copper_axe', 'bronze_tools', 'iron_tools', 'hand_axe', 'hammer', 'sickle', 'hoe', 'stone_pick', 'digging_stick'];
  /* One weapon leaves the stores and is in somebody's hand. If there is none left they take a tool, and if there is no tool a stick. */
  function arm(p, t) {
    var a, n; if (p.armed) return p.armed;
    if (p.carry) { if (p.carry.id && !p.carry.parts) G.addStock(p.carry.id, p.carry.n); p.carry = null; }
    n = G.S.people.filter(function (q) { return q.armed && q.armed.h && G.homeTown(q) === t; }).length; a = K.war.equip(t, [p])[p.id]; if (a.h && (t.stock.helmet || 0) <= n) a.h = 0;          // a helmet hangs in the stores until somebody has it on
    if (a.w === 'stick' && G.takeGear) TOOLS.some(function (id) { if (!(t.stock[id] >= 1) || !G.takeGear(p, id) || !p.gear || p.gear.hand !== id) return false; a.w = id; a.p = 0.7; return true; });
    p.armed = a; return a;
  }
  /* And back on the rack, with whatever they have brought. */
  function rack(p) {
    var a = p.armed, g = p.gear; if (p.carry) { if (p.carry.id && !p.carry.parts) G.addStock(p.carry.id, p.carry.n); p.carry = null; }
    if (g && G.putGear) { if (a && g.hand === a.w || g.hand && ARMS.indexOf(g.hand) >= 0) G.putGear(p, 'hand'); if (p.gear && p.gear.back === 'shield') G.putGear(p, 'back'); }
    p.armed = undefined; p.took = undefined; p.tool = null;
  }
  /* What somebody does with it when all is over. A stick is simply put down. */
  function back(p, town, id) {
    var w = p.armed.w; if (w === 'stick' && !p.armed.s && !p.carry) return act('war', 'Putting the stick down', [['pose', 'stand', 12 + p.id % 15], ['war', 'rack', id]]);
    return act('war', 'Hanging the ' + String(G.nameOf(w)).toLowerCase() + ' back', [toPile(town), ['war', 'rack', id]]);
  }

  /* ---- leaving home ---- */
  var leave = G.leaveAct; G.leaveAct = function (p) { var t = G.trip(p.leaving); return (t && t.why === 'war' && slow() && setting(p, t)) || leave(p); };
  function setting(p, t) {
    var home = where(t), i = t.crew.indexOf(p.id), stop, b;
    if (t.st === 'pack') return act('leave', p.sick ? 'Wounded, and on the way home' : 'On the way home', [toEdge(t, 2), ['war', 'edge', t.id], ['do', 'depart']]);
    if (t.st !== 'gather') return null;
    if (!p.armed) return act('leave', 'Going to the stores for a weapon', [toPile(home), ['war', 'arm', t.id]]);
    if (!t.off) { b = beside(home, t, i); return act('leave', 'Waiting at the stores for the others', [['go', b[0], b[1], 1, 1, b[2]], ['war', 'wait', t.id]]); }
    stop = G.idolStop && G.idolStop(p, t); if (stop) return stop;                // a moment in front of the idol first
    return act('leave', t.word && t.word.k === 'meet' ? (t.word.home ? 'Going after them' : 'Going out to meet them on the way') : 'Setting out to ' + (t.word && t.word.k === 'guard' ? 'help ' : 'fight ') + low(G.town(t.to)), [['war', 'turn', t.id], toEdge(t, 2), ['war', 'edge', t.id], ['do', 'depart']]);
  }
  /* A place for each of them beside the stores, on the side where they will leave, and not on top of each other. */
  function beside(home, t, i) {
    var b = pile(home), side = t.exit.x < b.x ? -1 : 1, n = 0, r, y, x; for (r = 2; r < 7; r++) for (y = -1; y < 4; y++) { x = Math.round(b.x + (b.w || 1) / 2 - 0.5 + side * r); if ((r + y) % 2 === 0 && G.canStand(x, b.y + y) && n++ === i) return [x, b.y + y, 0]; }
    return [b.x, b.y, 3];
  }
  /* Everybody who can still walk stands at the edge, or has had time enough to get there. */
  function together(t) { return crewOf(t).every(function (p) { return p.at === t.id || dist(p, t.exit) < 5; }); }
  function stays(t, p) { t.crew = t.crew.filter(function (id) { return id !== p.id; }); p.leaving = null; G.release(p); p.pose = 'stand'; if (p.armed) p.act = back(p, G.town(t.home), 0); }
  function gathering(t) {
    var S = G.S, home = G.town(t.home), crew = crewOf(t), k, late;
    inTown(home, function () {
      if (t.call) {
        for (k in t.call) if (S.tick >= t.call[k]) { heed(person(+k)); delete t.call[k]; }
        if (!Object.keys(t.call).length) { delete t.call; kin(t, home, crew); }
      } else if (!t.off) {
        late = S.tick - t.since > 300; if (late && crew.filter(function (p) { return p.armed; }).length < 2) late = S.tick - t.since > 460;
        if (crew.every(function (p) { return p.armed && dist(p, pile(home)) < 12; }) || late) { t.off = S.tick; t.looked = []; crew.forEach(function (p) { if (p.act && p.act.type === 'leave') { G.release(p); p.pose = 'stand'; } }); }
      } else {
        if (G.beat() % 4 === 0) lookAfter(t, home, crew);
        if (S.tick - t.off > 460 && !together(t)) crew.forEach(function (p) { if (p.at !== t.id && (dist(p, t.exit) >= 5 || crewOf(t).length < 2)) stays(t, p); });          // the others are not going to wait any longer, and nobody goes alone
      }
    });
    return true;
  }
  /* They have been called: whatever they had in hand can wait. */
  function heed(p) { if (!p || p.at || (p.act && p.act.type === 'leave')) return; G.release(p); p.pose = 'stand'; }
  /* Whoever loves one of them comes to the stores as well. */
  function kin(t, home, crew) {
    var seen = {}; crew.forEach(function (p) { p.kids.concat([p.mate, p.mom, p.dad]).forEach(function (id) {
      var q = id && person(id); if (!q || seen[id] || t.crew.indexOf(id) >= 0 || q.town !== home.id || q.at || q.guest || q.leaving || q.sick || q.in || G.age(q) < 3 || (q.act && q.act.busy) || (q.carry && q.carry.parts)) return;
      seen[id] = 1; G.release(q); q.pose = 'stand'; q.act = act('look', t.inn ? 'Going to meet ' + p.name : 'Saying goodbye to ' + p.name, [toPile(home, 4), ['war', 'look', t.id]]);
    }); });
  }
  /* The others stop where they are. */
  function lookAfter(t, home, crew) {
    var walks = crew.filter(function (p) { return !p.at; }), n = 0; if (!walks.length) return;
    own(home).forEach(function (q) {
      if (n > 1 || q.leaving || q.sick || q.in || q.pose === 'sleep' || G.age(q) < 3 || !q.act || q.act.busy || (q.carry && q.carry.parts) || t.crew.indexOf(q.id) >= 0 || t.looked.indexOf(q.id) >= 0 || !walks.some(function (p) { return apart(p, q) < 9; })) return;
      n++; t.looked.push(q.id); G.release(q); q.pose = 'stand'; q.act = act('look', 'Looking after them', [['war', 'look', t.id]]);
    });
  }

  /* ================================================================ one behind the other */
  var STEP = 5;
  /* js/48-voyage.js lets somebody into a town: true if only the first one of them steps over the edge now. */
  G.inARow = function (t, crew) {
    if (t.why !== 'war' || !slow() || crew.length < 2) return false;
    t.tail = crew.slice(1).map(function (p) { return p.id; }); t.tailAt = G.soon(STEP); return true;
  };
  function tailIn(t, all) {
    var p, m;
    while (t.tail && (all || G.S.tick >= t.tailAt)) {
      p = person(t.tail.shift()); if (!t.tail.length) { delete t.tail; delete t.tailAt; } else t.tailAt = G.soon(STEP + G.int(-1, 2));
      if (!p || p.at !== t.id) continue; G.setFoot(t, p, 0); if (t.climb && t.st === 'stay') inTown(G.town(t.to), function () { G.fx('puff', p.x, p.y); });
      m = !t.inn && !t.fight && t.word && t.word.k === 'guard' && G.fightIn(G.town(t.to)); if (m && m.fight && m.fight.seen !== 0 && !m.fight.over && G.friendsGuard) G.friendsGuard(m, m.fight);      // in the middle of it
    }
  }
  function outside(t) { return t.fight.a.some(function (id) { var p = person(id); return p && p.at; }); }

  /* ================================================================ in the other town
     js/49-war.js: the band stands at the edge. True if it goes on here, step by step. */
  G.comeOver = function (t, f, crew) {
    var town = G.town(t.to), way, i; if (!slow()) return false;
    f.step = 'come'; f.seen = 0; f.by = null; f.told = {};
    crew.forEach(function (p) { p.armed = f.arms[p.id] = p.armed || { w: 'stick', s: 0, h: 0, p: 0.5 }; f.hp[p.id] = K.war.bold(p); });
    inTown(town, function () {
      f.rally = K.war.rally(t); f.meet = { x: t.exit.x, y: t.exit.y }; if (t.climb) return;
      way = G.path(t.exit.x, t.exit.y, { x: f.rally.x, y: f.rally.y, near: 2 }); if (way && way.length > 6) { i = Math.max(1, Math.min((way.length >> 1) - 13, way.length >> 1)); f.meet = { x: way[i * 2], y: way[i * 2 + 1] }; }          // just out of reach of the first houses
    });
    if (t.climb) callOut(t, null); return true;
  };
  var CALLS = ['There is somebody at the edge of the fields. They have {arms}.', 'People, over there. They are not bringing baskets.', 'Come here, all of you. Look at that.', 'They are coming. From over there, one behind the other.', 'Get the little ones inside.'],
    SAW = ['{p} looked up from work in {b} and saw them first: {who} from {a}, one behind the other, with {arms}.', 'In {b} it was {p} who saw them, far out at the edge of the fields. {who} had come from {a}, and they had {arms} in their hands.', '{p} was the first in {b} to stand still. {who} were coming over the hill from {a} with {arms}.'],
    TOWERS = ['{p} stood on the tower of {b} and counted twice: {who} from {a}, with {arms}. Then {p} rang everything that could be rung.'], CLOSE = ['Nobody in {b} had looked up. When {p} did, {who} from {a} already stood in front of the houses, with {arms}.'];
  /* Somebody has seen them, or nobody has and they stand in front of the door. From here on the word spreads from ear to ear. */
  function callOut(t, who, how) {
    var S = G.S, f = t.fight, town = G.town(t.to), home = G.town(t.home), crew = f.a.map(person).filter(Boolean), all = own(town), n, list, o, met;
    inTown(town, function () {
      n = f.a.length + (f.tower || f.watch ? 2 : 1) + (G.law('arms', town) ? 1 : 0) + (t.awaited ? 1 : 0); if (t.climb) n = G.fromBelow(t, f, n); met = f.below === 'met';          // awaited: somebody had brought the news
      list = K.war.called(t, town, n); if (!who) who = list[0] || all.filter(function (p) { return G.age(p) > 8 && !below(p); })[0] || null;
      f.seen = S.tick; f.by = who ? who.id : null; f.d = list.map(function (p) { return p.id; }); list.forEach(function (p) { f.hp[p.id] = K.war.hearty(town, p); });
      o = { p: who ? who.name : 'Somebody', a: low(home), b: low(town), who: K.war.namesOf(crewOf(t)), arms: K.war.plural((crew[0] && crew[0].armed || { w: 'stick' }).w) };
      if (who && !who.in) { who.say = { icon: 'ui_war', until: G.soon(75), kind: 'say', text: f.below ? 'The ground is moving. There is somebody down there.' : fill(G.pick(CALLS), o) }; if (crew[0]) face(who, crew[0]); }
      all.forEach(function (p) { if (G.age(p) < 2) return; f.told[p.id] = G.soon(p === who ? 14 : Math.round(8 + Math.min(46, who ? apart(p, who) * 0.55 : 20) + (p.in ? 7 : 0) + (p.pose === 'sleep' ? 12 : 0) + p.id % 7)); });
    });
    if (!f.below) G.log('war', G.cap(fill(G.pick(how === 'awaited' ? G.MET.awaited : how === 'tower' ? TOWERS : how === 'close' ? CLOSE : SAW), o)), { who: (who ? [who.id] : []).concat(t.crew) });
    G.emit('war', { tie: G.tie(home, town), trip: t, what: 'seen', by: who, met: met });
  }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? '' : o[k]; }); }
  /* It has reached somebody's ears. */
  function hears(t, p) {
    var f = t.fight, fights = f.d.indexOf(p.id) >= 0; if (!p || p.at || below(p)) return;
    if (!fights && p.in && !(G.S.woe || NONE).length) { G.byId(G.S.builds, p.in) && (p.act = act('hide', G.pick(['Behind the door', 'Holding the little ones', 'Listening at the wall']), [['hide', t.id], ['do', 'leave']])); return; }          // already where the others are running to
    G.release(p); p.pose = 'stand';
  }
  /* Every tick from the edge of the land to the first blow. */
  function coming(t) {
    var S = G.S, f = t.fight, town = G.town(t.to), foes = f.a.map(person).filter(function (p) { return p && !p.at && p.town === town.id && f.hp[p.id] > 0; }), k, eye = null, far, ready, near, i, j, q, c = town.camp;
    if (!foes.length && !outside(t)) { begin(t); return; }
    inTown(town, function () {
      if (!f.seen && G.beat() % 2 === 0 && foes.length) {
        far = f.tower ? 70 : f.watch ? 26 : 15; if (t.awaited) eye = K.war.called(t, town, 1)[0] || null;          // somebody had brought the news, and somebody has been sitting there ever since: js/49-meeting.js
        if (!eye) own(town).some(function (p) { if (p.in || p.pose === 'sleep' || G.age(p) < 5 || !foes.some(function (q) { return apart(p, q) < far; })) return false; eye = p; return true; });
        if (eye) callOut(t, eye, t.awaited ? 'awaited' : f.tower && !foes.some(function (q) { return apart(eye, q) < 20; }) ? 'tower' : 'seen');
        else if (foes.some(function (q) { return dist(q, f.meet) < 6 || dist(q, c) < 12; })) callOut(t, null, 'close');
      }
      if (f.seen) for (k in f.told) if (S.tick >= f.told[k]) { q = person(+k); delete f.told[k]; hears(t, q); }
    });
    if (S.noWar) return;
    ready = !outside(t) && foes.every(function (p) { return dist(p, f.meet) < 6; });
    for (i = 0; !near && i < foes.length; i++) for (j = 0; j < f.d.length; j++) { q = person(f.d[j]); if (q && q.armed && f.told[q.id] === undefined && G.dist(q.x, q.y, foes[i].x, foes[i].y) < 7) { near = true; break; } }
    if (f.seen && !outside(t) && ((ready && G.stepsSince(f.seen) > 12) || near) || S.tick - f.since > 520) begin(t);
  }
  /* The first blow is about to fall. The rest is told in js/49-war.js. */
  function begin(t) {
    var f = t.fight, S = G.S, town = G.town(t.to), k; if (!f.seen) callOut(t, null, 'close');
    inTown(town, function () { for (k in f.told) hears(t, person(+k)); f.a.map(person).forEach(function (p) { if (p && p.act && !p.at) { G.release(p); p.pose = 'stand'; } }); });
    delete f.told; delete f.step; f.from = S.tick; f.until = S.tick + 460; if (G.friendsGuard) G.friendsGuard(t, f);
    if (!f.d.length) { G.endFight(t, 'none'); return; }
    G.emit('war', { tie: G.tie(G.town(t.home), town), trip: t, what: 'fight' });
  }
  var tick = G.fightTick; G.fightTick = function (t) { if (!t.fight.step) tick(t); };

  /* What somebody does in a town that others are walking toward: asked before anything else, like the rest of js/49-war.js. Undefined: it is none of this file's business. */
  var warAct = G.warAct; G.warAct = function (p) { var a = p.at ? undefined : mine(p); return a === undefined ? warAct(p) : a; };
  function mine(p) {
    var S = G.S, l = S.trips, i, t, f, b, tr, home;
    if (!slow()) return undefined;
    for (i = 0; i < l.length; i++) if (l[i].inn && l[i].crew.indexOf(p.id) >= 0 && (l[i].racked || NONE).indexOf(p.id) < 0) return act('war', p.sick ? 'Wounded, and home again' : p.carry ? 'Home again, with full arms' : 'Home again', [toPile(G.town(l[i].home)), ['war', 'rack', l[i].id]]);
    t = G.fightIn(G.town(p.town)); if (!t || t.why !== 'war') return p.armed && !p.guest && !p.leaving && t === null ? back(p, G.town(p.town), 0) : undefined;
    f = t.fight; tr = p.guest && G.trip(p.guest) || t;
    if (f.a.indexOf(p.id) >= 0) {
      if (f.step) return act('war', 'On the way to the houses of ' + low(G.town(t.to)), [['go', f.meet.x, f.meet.y, 1, 1, 2 + f.a.indexOf(p.id) % 3], ['war', 'near', t.id]]);
      if (!f.over) return undefined;
      b = f.hp[p.id] > 0; home = low(G.town(tr.home));
      if (f.won === 'a' && b && !p.took) return act('war', 'Carrying off what they can', [toPile(G.town(t.to)), ['war', 'load', tr.id], toEdge(tr, 3), ['war', 'edge', tr.id]]);
      return act('war', !b ? 'Wounded, and on the way back' : f.won === 'none' ? 'Standing around' : p.carry ? 'On the way back to ' + home + ' with full arms' : 'Falling back', (f.won === 'none' ? [['pose', 'stand', 30 + p.id % 20]] : []).concat([toEdge(tr, 3), ['war', 'edge', tr.id]]));
    }
    if (p.guest && f.d.indexOf(p.id) < 0 && !(tr.word && tr.word.k === 'guard')) return f.seen === 0 ? null : undefined;
    if (f.over) return p.armed && !p.guest && f.hp[p.id] !== 0 ? back(p, G.town(t.to), t.id) : undefined;
    if (!f.seen && f.step || f.told && f.told[p.id] !== undefined) return null;   // they do not know yet
    if (f.hp[p.id] > 0 && !p.armed) { if (t.climb || cutOff(p, f, t)) { f.arms[p.id] = arm0(p); return undefined; } return act('fight', 'Running to the stores for whatever hangs there', [toPile(G.town(t.to)), ['war', 'arm', t.id]]); }
    return undefined;
  }
  /* The others stand between them and the stores: then it has to be whatever they hold. */
  function cutOff(p, f, t) { var b = pile(G.town(t.to)), d = dist(p, b); return !f.step && f.a.some(function (id) { var q = person(id); return q && f.hp[id] > 0 && !q.at && dist(q, b) < Math.min(9, d); }); }
  function arm0(p) { var g = p.gear && p.gear.hand, a = g && G.INV[g] && G.INV[g].tool; return (p.armed = { w: a ? g : 'stick', s: 0, h: 0, p: a ? a.fight || a.hunt || 0.7 : 0.5 }); }
  /* js/49-war.js: a fight is over. Whoever has a weapon out of the stores of this town brings it back there. */
  G.keepsArms = function (t, p) { return slow() && !p.at && !!p.armed && t.why === 'war'; };
  /* The wounded go to bed with it. What they hold comes back to the stores when they are up again. */
  function asleep(f) { var i, p; for (i = 0; i < f.d.length; i++) if (f.hp[f.d[i]] === 0 && (p = person(f.d[i])) && p.armed && !p.guest && (p.in || p.pose === 'sleep' || (f.over && G.stepsSince(f.over) > 160))) p.armed = undefined; }
  /* Nobody stands inside somebody else: whoever is too close to one of their own takes half a step to the side. */
  function elbow(p, ids) {
    var i, q, dx, dy, d, x, y; for (i = 0; i < ids.length; i++) {
      q = ids[i] === p.id ? null : person(ids[i]); if (!q || q.at || q.town !== p.town || q.in) continue; dx = G.dx(q.x, p.x); dy = p.y - q.y; if (dx > 0.95 || dx < -0.95 || dy > 0.8 || dy < -0.8) continue;
      d = Math.sqrt(dx * dx + dy * dy); if (d < 0.05) { dx = Math.cos(p.id * 2.4); dy = Math.sin(p.id * 2.4); d = 1; } x = G.wrapX(p.x + dx / d * 0.09); y = p.y + dy / d * 0.07; if (G.canStand(Math.floor(x), Math.floor(y))) { p.x = x; p.y = y; } return;
    }
  }
  var clash = G.clash; G.clash = function (p, a, go) {
    var x = p.x, y = p.y, r = clash(p, a, go), t; if (r || p.x !== x || p.y !== y || !slow()) return r;          // only those who stand
    t = G.trip(a.steps[a.i][1]); if (t && t.fight) elbow(p, t.fight.a.indexOf(p.id) >= 0 ? t.fight.a : t.fight.d); return r;
  };

  /* ================================================================ the way back */
  /* What was taken is divided: each of them carries one kind of thing. */
  function load(p, t) {
    var k, best = null, c = t.cargo, n; p.took = true; for (k in c) if (c[k] >= 1 && (!best || c[k] > c[best])) best = k; if (!best) return;
    n = Math.min(12, Math.floor(c[best])); c[best] -= n; if (!(c[best] > 0)) delete c[best]; (t.load = t.load || {})[p.id] = { id: best, n: n }; if ((t.took = t.took || []).indexOf(best) < 0) t.took.push(best); p.carry = { id: best, n: n };
  }
  /* Somebody has come in over the edge at home with it. */
  function arms(t, p) { var l = t.load && t.load[p.id]; if (l && !p.at && !p.carry) { p.carry = l; delete t.load[p.id]; } }
  /* js/48-voyage.js: they stand at the edge of their own land. */
  G.bandIn = function (t) { if ((G.fieldIn && G.fieldIn(t)) || !slow()) return false; t.inn = G.S.tick; t.racked = []; crewOf(t).forEach(function (p) { arms(t, p); }); return true; };
  function homeward(t) {
    var S = G.S, home = G.town(t.home), crew = crewOf(t); if (t.tail) { tailIn(t); }
    crew.forEach(function (p) { arms(t, p); }); if (!t.met && !t.tail) { t.met = 1; inTown(home, function () { kin(t, home, crew); }); }
    if (t.tail || (crew.some(function (p) { return t.racked.indexOf(p.id) < 0; }) && S.tick - t.inn < 700)) return true;
    finishHome(t); return true;
  }
  function finishHome(t) { var home = G.town(t.home), k; tailIn(t, true); inTown(home, function () { crewOf(t).forEach(function (p) { arms(t, p); if (t.racked.indexOf(p.id) < 0) { rack(p); if (p.act && p.act.type === 'war') { G.release(p); p.pose = 'stand'; } } }); for (k in t.load) G.addStock(t.load[k].id, t.load[k].n); }); (t.took || NONE).forEach(function (k) { if (!t.cargo[k]) t.cargo[k] = 0; }); delete t.load; G.homeAgain(t); }          // js/38-knowing.js looks at what they have brought

  /* ================================================================ every tick, for every band: true if there is nothing left for js/48-voyage.js to do */
  G.bandTick = function (t) {
    var f = t.fight, S = G.S, m;
    if (G.fieldTick && G.fieldTick(t)) return true;                              // face to face with somebody on the road, or waiting for them there: js/49-meeting.js
    if (!slow()) return hurry(t);
    if (f && f.over && f.step) { delete f.step; delete f.told; }                    // called off before the first blow
    if (f && !f.step) asleep(f);
    if (t.st === 'gather' && t.off === undefined) { t.off = S.tick; t.looked = []; }          // called while years were still flying: they have everything they need
    if (t.inn) return homeward(t);
    if (t.go && t.st !== 'gather' && t.st !== 'pack') delete t.go;
    if (t.tail) tailIn(t);
    if (t.st === 'gather' && t.off !== undefined) return gathering(t);
    if (t.st === 'pack') { if (t.go && t.go < t.since2) delete t.go; if (S.tick - t.since2 > 900) crewOf(t).forEach(function (p) { if (p.leaving === t.id) G.depart(p); }); return true; }
    if (t.st !== 'stay') return false;
    if (f && f.step) { coming(t); return true; }
    if (f && f.over) { if (!f.out) { f.out = 1; t.until = S.tick + 900; } if (S.tick < t.until && !t.tail && G.stepsSince(f.over) > 30 && together(t)) t.until = S.tick; }
    else if (t.word && t.word.side && t.word.k !== 'guard' && t.stood) { m = G.trip(t.word.with); if (!t.out) { t.out = 1; t.until = S.tick + 900; } if (S.tick < t.until && together(t) && !(m && m.fight && !m.fight.over)) t.until = S.tick; }
    return false;
  };
  /* js/48-voyage.js wants to send somebody off who has not come to the edge yet. Whoever is on the way there is not lifted out of the town. */
  G.stillGoing = function (t, p) {
    var n = G.S.tick - (t.st === 'pack' ? t.since2 : t.since); if (!slow() || n > 1300) return false; if (dist(p, t.exit) < 3) return false;
    if (p.act && p.act.type !== 'leave' && n % 60 === 21 && !below(p)) inTown(G.town(p.town), function () { G.release(p); p.pose = 'stand'; }); return true;
  };
  /* Years fly by. Whatever is half done is done. */
  function hurry(t) {
    var f = t.fight, S = G.S, home = G.town(t.home), town = G.town(t.to || t.home), list;
    if (t.inn) { finishHome(t); return true; }
    if (t.tail) tailIn(t, true);
    if (t.st === 'gather' && t.off !== undefined) { delete t.call; delete t.off; inTown(home, function () { crewOf(t).forEach(function (p) { arm(p, home); keep(t, p); }); }); }
    if (f && f.step) {
      if (!f.seen) callOut(t, null, 'close'); begin(t); if (f.over) return false;
      inTown(town, function () { list = f.d.map(person).filter(function (p) { return p && !p.armed; }); list.forEach(function (p) { f.arms[p.id] = arm(p, town); }); });
    }
    if (f && f.over) { inTown(town, function () { f.d.map(person).forEach(function (p) { if (p && p.armed && !p.at && !p.guest && p.town === town.id) rack(p); }); }); if (!f.out) f.out = 1; t.until = Math.min(t.until, S.tick + 120); }
    return false;
  }
  function keep(t, p) { if (t.word && (t.word.side || t.word.k === 'guard')) (t.arms = t.arms || {})[p.id] = p.armed; if (t.fight) t.fight.arms[p.id] = p.armed; }

  /* ================================================================ one step of somebody: js/40-mind.js */
  function nearestOf(p, t) { var best = null, bd = 17, i, q, d; for (i = 0; i < t.crew.length; i++) { q = person(t.crew[i]); if (!q || q.at || q === p) continue; d = apart(p, q); if (d < bd) { bd = d; best = q; } } return best; }
  G.warStep = function (p, a, s) {
    var S = G.S, k = s[1], t = s[2] ? G.trip(s[2]) : null, q, town = G.town(p.town);
    if (k === 'rack') { p.pose = 'work'; if (++a.n < 9) return 0; rack(p); if (t && t.racked) t.racked.push(p.id); return 1; }
    if (!t) return 1;
    if (k === 'wait' || k === 'near' || k === 'edge') elbow(p, t.fight && k === 'near' ? t.fight.a : t.crew);
    if (k === 'arm') { p.pose = 'work'; p.tool = null; if (++a.n < 7) return 0; arm(p, town); keep(t, p); if (t.fight) t.fight.arms[p.id] = p.armed; return 1; }
    if (k === 'look') { q = nearestOf(p, t); p.pose = 'stand'; a.n++; if (q) face(p, q); return (!q && a.n > (t.st === 'gather' || t.tail ? 60 : 20)) || a.n > 170 ? 1 : 0; }
    if (k === 'wait') { p.pose = 'stand'; a.n++; if (a.n % 40 < 26) p.dir = 0; else { q = nearestOf(p, t); if (q) face(p, q); } return t.off || t.st !== 'gather' ? 1 : 0; }
    if (k === 'turn') { p.pose = 'stand'; return S.tick >= t.off + t.crew.indexOf(p.id) * (t.word && t.word.k === 'meet' ? 6 / G.steps() : 6) ? 1 : 0; }          // whoever goes out to meet them does not wait to be in a row
    if (k === 'load') { p.pose = 'work'; if (++a.n < 14 + t.crew.indexOf(p.id) * 9) return 0; load(p, t); return 1; }          // one after the other, and one behind the other on the way back
    if (k === 'near') { p.pose = 'stand'; a.n++; if (t.fight && t.fight.rally) face(p, t.fight.rally); return !t.fight || !t.fight.step ? 1 : 0; }
    if (k === 'edge') { p.pose = p.sick || (a.n > 60 && p.id % 2) ? 'sit' : 'stand'; a.n++; if (t.st === 'stay') return 0;
      if (!t.go && (together(t) || S.tick - (t.st === 'pack' ? t.since2 : t.off || S.tick) > 470)) t.go = S.tick; return t.go && S.tick >= t.go + (t.climb && t.st === 'pack' ? t.crew.indexOf(p.id) * 6 : 0) ? 1 : 0; }          // back down into the hole they go one by one
    return 1;
  };

  /* What the panels say about them on the way. */
  var doing = G.tripDoing; G.tripDoing = function (t) {
    var f = t.fight, b = t.to && low(G.town(t.to)); if (t.why !== 'war' || !b) return doing(t);
    if (t.inn) return 'Home again, and on the way to the stores.'; if (t.st === 'gather' && t.off !== undefined) return t.off ? 'Walking out of ' + low(G.town(t.home)) + '.' : 'At the stores of ' + low(G.town(t.home)) + '.';
    if (f && f.step) return f.seen ? 'In front of the houses of ' + b + '.' : 'Walking toward the houses of ' + b + '.'; if (f && f.over && t.st === 'stay') return f.won === 'a' ? 'Carrying things out of ' + b + '.' : 'Falling back from ' + b + '.'; return doing(t);
  };
  /* A child that is born while its mother is a guest somewhere goes home with her. */
  G.on('birth', function (e) { var c = e && e.p, m = c && c.mom && person(c.mom), t = m && m.guest && G.trip(m.guest); if (t && t.crew.indexOf(c.id) < 0) { c.guest = m.guest; t.crew.push(c.id); G.folkChanged(); } });
  G._.warpath = { arm: arm, rack: rack, together: together, begin: begin, callOut: callOut, slow: slow };      // for tests
})();
