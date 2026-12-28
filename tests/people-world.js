/* A village without a map, to try out js/30-people.js for hundreds of years in a second or two. It stands in for the lead's
   simulation, with rates measured in the real one: how much people talk, how content they are, how fast they learn and invent,
   and how often there are too few beds or too little food for one more.

   const { run } = require('./people-world.js');
   run({ seed: 1, years: 400 })  ->  { stats, problems, ledger }

   The ledger is a strict second opinion. It writes down births, couples and deaths by itself as they happen and judges them
   with its own arithmetic and its own family tree; it never calls G.related, G.couldPair, G.kin, G.age or G.stage. */
'use strict';
const path = require('path');
const js = f => path.join(__dirname, '..', 'js', f);
if (!globalThis.G || !G.peopleDaily) { require(js('00-core.js')); require(js('10-catalog.js')); require(js('30-people.js')); }

const DAY = 480, YEARDAYS = 8, YEAR = DAY * YEARDAYS;
const SKILLS = ['gather', 'craft', 'build', 'farm', 'hunt', 'fish', 'cook', 'care', 'art', 'study'];
const TRAITS = ['curious', 'hardy', 'kind', 'playful', 'careful'];

/* How much room there is for another person, n being how many there are. The first is like the lead's, with nothing left at 45. */
const ROOMS = {
  village: n => {
    const early = G.S.tick < 10 * YEAR, r = G.rnd(), q = G.rnd();
    return Math.max(0, Math.min(1, (45 - n) / 14)) * (n <= 4 || r < 0.75 ? 1 : r < 0.95 ? 0.55 : 0.2) * (!early || q < 0.6 ? 1 : q < 0.96 ? 0.5 : 0.15);
  },
  beds: n => Math.max(0, Math.min(1, (45 - n) / 30)),       // full below 15, nothing left at 45
  line: n => Math.max(0, (45 - n) / 45),
  step: n => (n < 45 ? 1 : 0),
  tight: n => 0.4 * Math.max(0, Math.min(1, (45 - n) / 30)),
  zero: () => 0,
  one: () => 1,
  odd: () => NaN
};

/* ---- the second opinion ---- */
class Ledger {
  constructor() { this.p = new Map(); this.problems = []; this.couples = []; this.births = []; this.deaths = []; this.strangers = []; this.met = ''; this.phi = new Map(); this.day = 0; }
  bad(text) { if (this.problems.length < 50) this.problems.push(`Year ${(G.S.tick / YEAR + 1).toFixed(1)}: ${text}`); }
  years(r, at) { return (at - r.born) / YEAR; }
  join(p) {                                                   // someone the ledger has not seen before
    const at = G.S.tick, r = { id: p.id, name: p.name, sex: p.sex, born: p.born, from: p.from, mom: p.mom, dad: p.dad, kids: [], mate: null, mates: 0, died: null, widowed: -1e9, lastBirth: -1e9, due: null, came: at, drawn: p.drawn };
    if (this.p.has(p.id)) this.bad(`id ${p.id} was used twice`);
    if (p.from === 'born') {
      const m = this.p.get(p.mom), d = this.p.get(p.dad);
      if (!m || !d) this.bad(`${p.name} was born without two known parents`);
      else {
        if (m.sex !== 'f' || d.sex !== 'm') this.bad(`${p.name} has parents of the wrong kind`);
        if (this.years(m, at) < 18.75) this.bad(`${m.name} was a mother at ${this.years(m, at).toFixed(2)}`);
        if (this.years(d, at) < 18.75) this.bad(`${d.name} was a father at ${this.years(d, at).toFixed(2)}`);
        if (this.years(m, at) > 43) this.bad(`${m.name} was a mother at ${this.years(m, at).toFixed(2)}`);
        if (!m.due || m.due.dad !== d.id) this.bad(`${p.name} was born, but nobody had been expecting with ${d.name}`);
        else if (at - m.due.at !== 6 * DAY) this.bad(`${m.name} was expecting for ${(at - m.due.at) / DAY} days`);
        if (Math.abs(p.born - at) > 0) this.bad(`${p.name} was not newborn at birth`);
        m.kids.push(p.id); d.kids.push(p.id);
        this.births.push({ id: p.id, mom: m.id, dad: d.id, at, momAge: this.years(m, at), dadAge: this.years(d, at) });
        r.birthMates = [m.id, d.id];
      }
    }
    this.p.set(p.id, r);
    if (p.from === 'traveler') this.stranger(r, p);
    return r;
  }
  /* The first twelve: six men and six women, 18 to 32, the first half a year after the fire, and nobody while there is little to eat. */
  stranger(r, p) {
    const S = G.S, at = S.tick, age = this.years(r, at), n = this.strangers.push(r), fire = S.known.campfire, lit = Math.min(fire ? fire.tick : 1e9, 2 * YEAR);
    if (age < 18) this.bad(`a traveler of ${age.toFixed(1)}`);
    if (p.mom || p.dad || p.kids.length) this.bad(`${p.name} came with a family`);
    if (G.comfort && G.comfort().food < 35) this.bad(`${p.name} came while people were hungry`);
    if (p.arrived !== at) this.bad(`${p.name} does not know when they came`);
    if (n <= 12) {
      r.gift = p.gift; r.folk = G._.people.folk(p);
      if (age > 32) this.bad(`${p.name}, one of the twelve, is ${age.toFixed(1)}`);
      if (at < lit + 3 * DAY) this.bad(`${p.name} came before there was any smoke to follow`);
      const best = SKILLS.slice().sort((a, b) => p.skill[b] - p.skill[a]); if (best[0] !== p.gift || p.skill[best[0]] < p.skill[best[1]] + 12) this.bad(`${p.name} is not clearly good at anything`);
      const six = this.strangers.filter(q => q.sex === r.sex).length; if (six > 6) this.bad(`a seventh ${r.sex} among the twelve`);
      const m = this.strangers.filter(q => q.sex === 'm').length; if (!S.met || S.met.m !== m || S.met.f !== n - m) this.met = `${n}: G.S.met says ${JSON.stringify(S.met)}, not ${m} men and ${n - m} women`;
      else this.met = '';
    }
    if (p.mate && this.p.has(p.mate)) this.love(p, S.people.find(q => q.id === p.mate), true);
  }
  /* All forebears as id -> fewest generations up. */
  up(id) {
    const out = new Map(), go = (x, n) => { const r = this.p.get(x); if (!r) return; for (const q of [r.mom, r.dad]) if (q && !(out.get(q) <= n)) { out.set(q, n); go(q, n + 1); } };
    go(id, 1); return out;
  }
  /* The chance that a piece of what two people inherited came from the same forebear: 1/4 for siblings, 1/16 for cousins. */
  kinship(a, b) {
    if (!a || !b) return 0;
    const ra = this.p.get(a), rb = this.p.get(b);
    if (!ra || !rb) return 0;
    if (a === b) return 0.5 * (1 + this.kinship(ra.mom, ra.dad));
    const key = a < b ? a * 1e6 + b : b * 1e6 + a;
    if (this.phi.has(key)) return this.phi.get(key);
    const [old, young] = ra.born < rb.born || (ra.born === rb.born && a < b) ? [ra, rb] : [rb, ra];
    const v = 0.5 * (this.kinship(old.id, young.mom) + this.kinship(old.id, young.dad));
    this.phi.set(key, v); return v;
  }
  love(a, b, before) {
    const at = G.S.tick, x = this.p.get(a.id), y = this.p.get(b.id);
    if (!x || !y) return this.bad('a couple nobody has heard of');
    const ax = this.years(x, at), ay = this.years(y, at), names = `${x.name} (${ax.toFixed(2)}) and ${y.name} (${ay.toFixed(2)})`;
    if (ax < 18 || ay < 18) this.bad(`${names}: too young`);
    if (x.mate || y.mate) this.bad(`${names}: already taken`);
    if (x.died !== null || y.died !== null) this.bad(`${names}: one of them is dead`);
    if (Math.abs(x.born - y.born) > 14 * YEAR) this.bad(`${names}: more than 14 years apart`);
    if (at - x.widowed < 2 * YEAR || at - y.widowed < 2 * YEAR) this.bad(`${names}: still in mourning`);
    if (x.drawn && (x.drawn !== y.sex || y.drawn !== x.sex)) this.bad(`${names}: not drawn to each other`);
    const ux = this.up(x.id), uy = this.up(y.id);
    if (ux.has(y.id) || uy.has(x.id)) this.bad(`${names}: one descends from the other`);
    for (const [k, n] of ux) if (uy.has(k) && ((n <= 2 && uy.get(k) <= 2) || n === 1 || uy.get(k) === 1)) this.bad(`${names}: closely related through ${this.p.get(k).name}`);
    const kin = 2 * this.kinship(x.id, y.id), again = x.mates + y.mates > 0;
    if (kin >= 1 / 16) this.bad(`${names}: as close as half cousins, ${kin}`);
    x.mate = y.id; y.mate = x.id; x.mates++; y.mates++;
    this.couples.push({ a: x.id, b: y.id, at, ages: [ax, ay], kin, again, garden: x.from === 'garden' && y.from === 'garden', same: x.sex === y.sex, before: !!before });
  }
  death(rec, p) {
    const at = G.S.tick, r = this.p.get(rec.id), age = r ? this.years(r, at) : -1;
    if (!r || r.died !== null) return this.bad(`${rec.name} died twice or never lived`);
    if (age < 18) this.bad(`${rec.name} died as a child of ${age.toFixed(1)}`);
    if (age < 58) this.bad(`${rec.name} died at ${age.toFixed(1)}`);
    if (r.from === 'garden') {
      if (age < 55) this.bad(`${r.name} of the first two died at ${age.toFixed(1)}`);
      for (const k of r.kids) if (this.years(this.p.get(k), at) < 16) this.bad(`${r.name} of the first two left a child of ${this.years(this.p.get(k), at).toFixed(1)}`);
    }
    if (rec.mate !== (r.mate || r.lost || null)) this.bad(`${r.name}'s record names the wrong partner`);
    if (rec.kids.join() !== r.kids.join()) this.bad(`${r.name}'s record has the wrong children`);
    r.died = at;
    if (r.mate) { const m = this.p.get(r.mate); m.mate = null; m.widowed = at; m.lost = r.id; }
    this.deaths.push({ id: r.id, age, why: rec.why, bytes: JSON.stringify(rec).length, made: rec.made.length, kids: r.kids.length, mates: r.mates, from: r.from, calling: rec.calling });
  }
  /* Every day: does the world itself agree with the ledger? */
  audit(deep) {
    if (this.met) { this.bad(this.met); this.met = ''; }
    const S = G.S, at = S.tick, names = new Set(), ids = new Set();
    for (const p of S.people) if (!this.p.has(p.id)) this.bad(`${p.name} appeared from nowhere`);
    for (const p of S.people) {
      const r = this.p.get(p.id) || this.join(p), age = this.years(r, at), n = p.name.toLowerCase();
      if (ids.has(p.id)) this.bad(`${p.name} is listed twice`); ids.add(p.id);
      if (names.has(n)) this.bad(`two people are called ${p.name}`); names.add(n);
      if (r.died !== null) this.bad(`${p.name} is dead and walks about`);
      if (p.born !== r.born || p.sex !== r.sex || p.mom !== r.mom || p.dad !== r.dad) this.bad(`${p.name} has been changed`);
      if ((p.mate || null) !== r.mate) this.bad(`${p.name}'s partner changed without a word`);
      if (p.mate && age < 18) this.bad(`${p.name} is ${age.toFixed(2)} and has a partner`);
      if (p.preg) {
        const m = this.p.get(p.preg.dad);
        if (p.sex !== 'f' || age < 18 || !m || this.years(m, at) < 18) this.bad(`${p.name}, ${age.toFixed(2)}, is expecting`);
        if (!r.due) {
          r.due = { at, dad: p.preg.dad };
          if (r.mate !== p.preg.dad) this.bad(`${p.name} is expecting with someone else`);
          if (age > 43) this.bad(`${p.name} is expecting at ${age.toFixed(2)}`);
          if (at - r.lastBirth < 14 * DAY) this.bad(`${p.name} is expecting ${(at - r.lastBirth) / DAY} days after a birth`);
        }
      } else if (r.due) { if (at - r.due.at < 6 * DAY) this.bad(`${p.name} is no longer expecting`); r.due = null; r.lastBirth = at; }
      for (const k in p.bond) {
        const q = this.live.get(+k), v = p.bond[k];
        if (!q) { this.bad(`${p.name} is close to nobody (${k})`); continue; }
        if (!(v >= 0 && v <= 100) || q.bond[p.id] !== v) this.bad(`${p.name} and ${q.name} do not agree how close they are`);
        if (v > 40 && age < 18 && !this.family(r, this.p.get(q.id))) this.bad(`${p.name}, ${age.toFixed(1)}, is too close to ${q.name}`);
      }
      if (deep) {
        const t = JSON.stringify(p);
        if (JSON.stringify(JSON.parse(t)) !== t || /null,"(born|name|sex)"|NaN/.test(t) || Object.keys(p).some(k => p[k] === undefined && k !== 'town')) this.bad(`${p.name} does not survive saving`);
        for (const k of TRAITS) if (!(p.trait[k] >= 0 && p.trait[k] <= 1)) this.bad(`${p.name}'s ${k} is ${p.trait[k]}`);
        for (const k of SKILLS) if (!(p.skill[k] >= 0 && p.skill[k] <= 100)) this.bad(`${p.name}'s ${k} is ${p.skill[k]}`);
        const l = p.look; if (!(l.skin >= 0 && l.skin <= 5 && l.hair >= 0 && l.hair <= 7 && l.style >= 0 && l.style <= 5 && l.eyes >= 0 && l.eyes <= 3 && l.dye >= 0 && l.dye <= 7 && (l.beard === 0 || l.beard === 1))) this.bad(`${p.name} looks odd: ${JSON.stringify(l)}`);
      }
    }
  }
  family(x, y) { return 2 * this.kinship(x.id, y.id) >= 1 / 16 || this.up(x.id).has(y.id) || this.up(y.id).has(x.id); }
}

let led = null;
G.on('love', e => led && led.love(e.a, e.b));
G.on('birth', e => { if (led) led.join(e.p); });
G.on('arrive', e => led && led.join(e.p));
G.on('death', e => led && led.death(e.rec, e.p));

/* ---- the stand-in simulation ---- */
function order() {                                            // a believable order of inventions: by age, as listed, with a fire among the first things
  const list = Object.values(G.INV).map((it, i) => ({ it, i })).sort((a, b) => a.it.era - b.it.era || a.i - b.i).map(x => x.it.id);
  return list.sort((a, b) => (b === 'campfire' || b === 'leaf_bed' ? 1 : 0) - (a === 'campfire' || a === 'leaf_bed' ? 1 : 0));
}
/* How many inventions they know after so many years. */
const KNOWN = [[0, 0], [0.4, 2], [1, 8], [5, 30], [10, 50], [15, 65], [20, 76], [30, 96], [40, 115], [50, 140], [60, 165]];
function knownBy(y) { for (let i = 1; i < KNOWN.length; i++) if (y < KNOWN[i][0]) { const [a, m] = KNOWN[i - 1], [b, n] = KNOWN[i]; return m + (n - m) * (y - a) / (b - a); } return 999; }
function newWorld(opt) {
  G.S = { cal: [[0, 0, G.C.LEAP]], flow: G.C.LEAP,
    v: 1, seed: opt.seed, rng: Math.imul(opt.seed, 7919) + 13 | 0, tick: 25, next: 1, map: { w: 96, h: 72, camp: { x: 47, y: 36 } }, sky: { kind: 'clear', until: 0 },
    nodes: [], animals: [], builds: [], people: [], gone: [], stock: {}, known: {}, projects: [], custom: {}, pool: [], log: []
  };
  G.emit('loaded');
  G.roomToGrow = opt.room === 'missing' ? undefined : () => (typeof opt.room === 'function' ? opt.room : ROOMS[opt.room || 'village'])(G.S.people.length);
  G.comfort = () => { const g = G.S.people.filter(p => G.S.tick - p.born >= 2 * YEAR); return { food: g.reduce((n, p) => n + p.need.food, 0) / (g.length || 1) }; };
  const levels = {};
  G.knowledgeChanged = () => { for (const k in levels) delete levels[k]; for (const id in G.S.known) { const it = G.item(id); for (const d in it.fx) levels[d] = (levels[d] || 0) + it.fx[d]; } };
  G.level = d => levels[d] || 0;
  G.entrySpot = () => ({ x: G.int(2, 90), y: G.int(2, 60) });
  G.log = (kind, text, o) => { const e = { t: G.S.tick, kind, text, who: o.who || [], what: null, big: !!o.big }; G.S.log.push(e); if (opt.onLog) opt.onLog(e); if (G.S.log.length > 500) G.S.log.splice(0, 200); };
  G.newPerson({ name: opt.her || 'Wren', sex: 'f', age: opt.herAge || 20, from: 'garden', x: 46.5, y: 32.5 });
  G.newPerson({ name: opt.him || 'Ash', sex: 'm', age: opt.hisAge || 21, from: 'garden', x: 48.5, y: 32.5 });
}
function skillUp(p, k, n) { p.skill[k] = Math.min(100, p.skill[k] + (100 - p.skill[k]) * 0.012 * n); }
/* The lead's rule for whom people walk over to and talk with, and how much closer it brings them. */
function talks(opt) {
  const S = G.S, times = { lead: 0.4 + 2.4 * G.clamp((S.tick / YEAR - 5) / 50, 0, 1), slow: 0.15, none: 0, wild: 3, daily: 0 }[opt.bond || 'lead'];
  const age = p => (S.tick - p.born) / YEAR;
  for (const p of S.people) {
    if (age(p) < 2) continue;
    for (let i = 0; i < times; i++) {
      if (times - i < 1 && !G.chance(times - i)) break;
      let best = null, bs = -1e9;
      for (const q of S.people) {
        if (q === p || age(q) < 2) continue;
        const d = G.rnd() * 26, s = 14 - d + (p.bond[q.id] || 0) * 0.12 + (100 - q.need.company) * 0.08 + (p.mate === q.id ? 8 : 0) + (G.couldPair(p, q) ? 12 : 0) + G.rnd() * 6;
        if (s > bs) { bs = s; best = q; }
      }
      if (best) G.bond(p, best, 2.4 + p.trait.kind * 1.6 + (G.couldPair(p, best) ? 3.2 : 0));
    }
    if (G.chance(times * 0.2)) for (let i = 0; i < 4; i++) { const q = G.pick(S.people); if (q !== p) G.bond(p, q, 1); }        // an evening by the fire
  }
  if (opt.bond === 'daily') {                                  // everybody grown sees everybody; couples more
    const g = S.people.filter(p => age(p) >= 14);
    g.forEach((a, i) => g.slice(i + 1).forEach(b => G.bond(a, b, a.mate === b.id ? 1.5 : G.range(0.2, 1.2))));
  }
  if (opt.bond === 'wild') for (let i = 0; i < S.people.length * 3; i++) { const a = G.pick(S.people), b = G.pick(S.people); if (a !== b) G.bond(a, b, G.range(5, 60)); }        // everybody pushed at everybody, children and family too
}
function live(opt, todo) {
  const S = G.S, d = G.date(), age = p => (S.tick - p.born) / YEAR, mood = opt.mood === undefined ? 62 + 24 * G.clamp((S.tick / YEAR - 5) / 45, 0, 1) : opt.mood;
  for (const p of S.people) {
    const a = age(p), cold = d.season === 3 ? 14 : 0;
    for (const k in p.need) p.need[k] = G.clamp(mood + G.range(-22, 22) - (k === 'warm' ? cold : 0), 0, 100);
    p.health = G.clamp(p.health + (p.sick ? -7.2 : 10.8), 4, a > 60 ? 100 - (a - 60) * 1.2 : 100);
    if (a >= 7) for (let i = 0; i < 8; i++) {                    // eight jobs a day, more often what they are good at
      let best = 'gather', bs = -1;
      for (const k of SKILLS) { const s = p.skill[k] * 0.16 + G.rnd() * 14 + (k === 'gather' ? 5 : 0); if (s > bs) { bs = s; best = k; } }
      skillUp(p, best, 0.8 * G.lean(p, best));
    }
  }
  while (todo.length && Object.keys(S.known).length < knownBy(S.tick / YEAR / (opt.slow || 1)) && !(opt.noFire && todo[0] === 'campfire' && S.tick < opt.noFire * YEAR)) {        // someone invents the next thing
    const who = S.people.filter(p => age(p) >= 14), id = todo.shift();
    if (!who.length) break;
    const by = who.reduce((a, p) => (p.trait.curious * G.rnd() > a.trait.curious * G.rnd() ? p : a));
    S.known[id] = { tick: S.tick, by: by.id, byName: by.name, n: 1 }; by.made.push(id); G.knowledgeChanged();
  }
  if (d.day % 3 === 0) S.sky.kind = G.pick(d.season === 3 ? ['snow', 'cloud', 'clear'] : ['clear', 'clear', 'cloud', 'rain']);
}

function run(opt) {
  opt = Object.assign({ seed: 1, years: 400, bond: 'lead', room: 'village' }, opt);
  led = null;
  newWorld(opt);
  const ledger = led = new Ledger(), S = G.S, todo = order(), stats = { seed: opt.seed, pop: [], min: 99, max: 0, singles: [], callings: {}, bytes: 0 };
  S.people.forEach(p => ledger.join(p));
  for (let day = 0; day < opt.years * YEARDAYS; day++) {
    if (day % (YEARDAYS * 5) === 0) {
      stats.pop.push(S.people.length);
      const grown = S.people.filter(p => (S.tick - p.born) / YEAR >= 25);
      stats.singles.push([grown.length, grown.filter(p => !p.mate).length, grown.filter(p => !ledger.p.get(p.id).mates).length]);
    }
    live(opt, todo); talks(opt);
    S.tick += DAY;
    G.peopleDaily();
    if (opt.eachDay) opt.eachDay(day);
    ledger.live = new Map(S.people.map(p => [p.id, p]));
    if (opt.audit !== false) ledger.audit(day % 40 === 0);
    if (day > 8 * 80) { stats.min = Math.min(stats.min, S.people.length); stats.max = Math.max(stats.max, S.people.length); }
    if (!S.people.length) { ledger.bad('the village has died out'); break; }
    if (day % 80 === 0) for (const p of S.people) if ((S.tick - p.born) / YEAR >= 18) { const c = G.calling(p); stats.callings[c] = (stats.callings[c] || 0) + 1; }
  }
  stats.pop.push(S.people.length);
  stats.bytes = JSON.stringify(S.gone).length; stats.peopleBytes = JSON.stringify(S.people).length; stats.gone = S.gone.length; stats.arrivals = [...ledger.p.values()].filter(r => r.from === 'traveler').map(r => r.came / YEAR);
  led = null;
  return { stats, problems: ledger.problems, ledger };
}
module.exports = { run, newWorld, live, talks, order, Ledger, ROOMS, DAY, YEAR, YEARDAYS };
