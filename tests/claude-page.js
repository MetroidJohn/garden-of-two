/* The link to Claude in a real browser, against a stand-in for the platform that is strict about the platform's own rules:
   asking (allowed, declined, limited, broken answers), keeping the world (slow, failing, cached and full stores, two windows, two
   computers, closing in the middle of a save), the desktop app and files.
   node tests/claude-page.js            all of it
   node tests/claude-page.js window     only the checks whose name contains "window" */
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const root = path.join(__dirname, '..'), only = process.argv[2] || '';
const FILES = ['js/00-core.js', 'js/10-catalog.js', 'js/12-forms.js', 'js/60-art.js', 'tests/fixture.js', 'js/80-claude.js'];

/* ---- the other side: one store shared by every page, and whatever Claude is made to say ---- */
class Platform {
  constructor() {
    this.docs = new Map(); this.pages = new Set(); this.log = []; this.busy = {}; this.wait = 0; this.offline = false; this.fail = null; this.hang = -1;
    this.asked = []; this.answer = () => ({ value: [] }); this.uid = 'u_7Qe'; this.overlaps = 0; this.biggest = 0;
  }
  path(p, odd) {
    const s = p.split('/');
    if (s.some(x => !/^[\w\-.~:@+]{1,200}$/.test(x) || x === '.' || x === '..') || s.length % 2 !== (odd ? 1 : 0) || s.length > 16) throw new Error('bad path ' + p);
    return p;
  }
  mine(p, uid) { const m = /^data\/users\/([^/]+)\//.exec(p); return !m || m[1] === uid; }
  async db(op, p, data, uid) {
    const writes = op !== 'get';
    this.path(p);
    if (this.wait) await new Promise(r => setTimeout(r, typeof this.wait === 'function' ? this.wait(op, p) : this.wait));
    if (this.offline) return { error: { code: 'unavailable', message: 'offline' } };
    if (this.fail) { const e = this.fail(op, p); if (e) return { error: { code: e, message: e } }; }
    if (!writes) { const d = this.mine(p, uid) ? this.docs.get(p) : undefined; return { exists: d !== undefined, data: d === undefined ? null : JSON.parse(d) }; }
    if (!this.mine(p, uid)) return { error: { code: 'invalid_argument', message: 'not yours' } };
    if (this.hang === 0) return new Promise(() => { });                      // the line goes dead in the middle of a save
    if (this.hang > 0) this.hang--;
    if (this.busy[p]) this.overlaps++;
    this.busy[p] = (this.busy[p] || 0) + 1;
    try {
      let next;
      if (op === 'delete') next = undefined;
      else if (op === 'update') {
        if (!this.docs.has(p)) return { error: { code: 'invalid_argument', message: 'no such document' } };
        const merge = (a, b) => { const o = Object.assign({}, a); for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? merge(o[k], b[k]) : b[k]; return o; };
        next = merge(JSON.parse(this.docs.get(p)), data);
      } else next = data;
      const text = next === undefined ? '' : JSON.stringify(next), size = Buffer.byteLength(text);
      if (!next && op !== 'delete' || Array.isArray(next) || size > 262144) return { error: { code: 'invalid_argument', message: 'document of ' + size + ' bytes' } };
      this.biggest = Math.max(this.biggest, size);
      if (op === 'delete') this.docs.delete(p); else this.docs.set(p, text);
      this.log.push(op + ' ' + p.split('/').pop());
      for (const pg of this.pages) pg.evaluate(([q, d]) => window.__push && window.__push(q, d), [p, this.mine(p, pg.uid) && next !== undefined ? next : null]).catch(() => { });
      return { ok: true };
    } finally { this.busy[p]--; }
  }
  head(uid) { const d = this.docs.get('data/users/' + (uid || this.uid) + '/world'); return d ? JSON.parse(d) : null; }
}

/* ---- this side: window.claude as a page sees it. o: { sample, db, user, desktop, downloads: true | false | 'slow' | 'never', cached } ---- */
function standIn(o) {
  const freeze = v => { if (v && typeof v === 'object') { Object.values(v).forEach(freeze); Object.freeze(v); } return v; };
  const ears = [], snap = (p, d, cache, pending) => ({ id: p.split('/').pop(), exists: d !== null && d !== undefined, data: () => (d === null || d === undefined ? undefined : freeze(JSON.parse(JSON.stringify(d)))), metadata: { fromCache: !!cache, hasPendingWrites: !!pending } });
  const later = {}, call = async (op, p, d) => { const r = await window.__db(op, p, d === undefined ? null : JSON.parse(JSON.stringify(d)), o.uid); if (r.error) throw r.error; return r; };
  window.__push = (p, d) => { later[p] = d; ears.filter(e => e.p === p && !e.dead).forEach(e => e.next(snap(p, d))); };
  window.__kill = code => ears.forEach(e => { e.dead = true; e.error && e.error({ code, message: code }); });
  const check = (p, odd) => { const s = String(p).split('/'); if (typeof p !== 'string' || s.length % 2 !== (odd ? 1 : 0) || s.some(x => !/^[\w\-.~:@+]+$/.test(x))) throw new TypeError('bad path with ' + s.length + ' segments: ' + p); return p; };
  const doc = p => ({
    id: check(p).split('/').pop(), path: p,
    get: async () => { if (o.cached) return snap(p, o.cached[p] || null, true); const r = await call('get', p); return snap(p, r.exists ? r.data : null); },
    set: d => { if (!d || typeof d !== 'object' || Array.isArray(d)) return Promise.reject({ code: 'invalid_argument', message: 'not an object' }); echo(p, d); return call('set', p, d).then(() => undefined); },
    update: d => call('update', p, d).then(() => undefined),
    delete: () => call('delete', p).then(() => undefined),
    onSnapshot: (next, error) => {
      const e = { p, next, error, dead: false }; ears.push(e);
      if (o.cached) setTimeout(() => !e.dead && next(snap(p, o.cached[p] || null, true)), 5);
      else { const go = () => call('get', p).then(r => { if (!e.dead) next(snap(p, r.exists ? r.data : null)); }, x => { if (x.code === 'unavailable' && !e.dead) setTimeout(go, 60); else if (!e.dead) { e.dead = true; error && error(x); } }); go(); }
      return () => { e.dead = true; };
    },
    collection: q => coll(p + '/' + q)
  });
  const echo = (p, d) => ears.filter(e => e.p === p && !e.dead).forEach(e => setTimeout(() => !e.dead && e.next(snap(p, d, false, true)), 0));
  const coll = p => ({ path: check(p, true), doc: id => doc(p + '/' + id) });
  const sample = (input, opt) => {
    opt = opt || {};
    if (typeof input !== 'string' || !input) return Promise.reject({ code: 'invalid_request', message: 'input' });
    if (Object.getPrototypeOf(opt) !== Object.prototype || (opt.signal && !(opt.signal instanceof AbortSignal)) || (opt.modelTier && !['default', 'complex', 'quick'].includes(opt.modelTier))) return Promise.reject({ code: 'invalid_request', message: 'options' });
    if (window.__no) return Promise.reject({ code: 'not_granted', message: 'declined' });
    return new Promise((yes, no) => {
      if (opt.signal) { if (opt.signal.aborted) return no({ code: 'cancelled', message: '' }); opt.signal.addEventListener('abort', () => no({ code: 'cancelled', message: '' })); }
      window.__ask(input).then(r => { if (r.error) { if (r.error.code === 'not_granted') window.__no = true; no(r.error); } else yes({ text: r.text, truncated: false }); });
    });
  };
  sample.json = (input, opt) => sample(input, opt).then(({ text }) => {
    const tries = [text, (/```(?:json)?\s*([\s\S]*?)```/.exec(text) || [])[1], text.slice(Math.max(0, Math.min(...['{', '['].map(c => { const i = text.indexOf(c); return i < 0 ? 1e9 : i; }))), Math.max(text.lastIndexOf('}'), text.lastIndexOf(']')) + 1)];
    for (const t of tries) { try { return JSON.parse(t); } catch (e) { /* the next way */ } }
    throw { code: 'invalid_json', message: 'no JSON value', text };
  });
  sample.limits = async () => ({ maxPromptBytes: 262144 });
  const desktop = { install: { state: async () => o.install || 'unavailable', request: () => { window.__clicked = navigator.userActivation.isActive; return Promise.resolve(o.answer || 'installed'); }, open: async () => 'opened' } };
  if (o.desktop === 'inside') { desktop.app = { dock: { setIcon: async u => { (window.__icons = window.__icons || []).push(u); return { written: true }; } } }; desktop.window = { setOptions: async w => { (window.__windows = window.__windows || []).push(JSON.stringify(w)); if (o.windowFails) throw new Error('ENOTSUP: hidden'); return { applied: 'now', reloading: false, options: w }; } }; }
  const all = { db: { doc, collection: coll }, user: { id: async () => (o.uid === undefined ? null : o.uid) }, sample, desktop, downloads: { save: q => { (window.__files = window.__files || []).push([q.filename, q.data.length]); return o.decline ? Promise.reject({ code: o.decline, message: '' }) : Promise.resolve({ status: 'saved' }); } } };
  window.claude = Object.freeze({
    use: n => { const v = o[n]; if (v === 'never') return new Promise(() => { }); const r = v ? all[n] : null; return v === 'slow' ? new Promise(y => setTimeout(() => y(r), 400)) : Promise.resolve(r); }
  });
}

let browser;
const HTML = '<!DOCTYPE html><html><head><title>Garden of two</title></head><body>' + FILES.map(f => `<script src="/${f}"></script>`).join('') + '</body></html>';
/* A computer: its own storage, one platform behind it. */
async function computer(platform, before) {
  const ctx = await browser.newContext();
  await ctx.route('https://garden.test/**', r => {
    const u = new URL(r.request().url()).pathname, f = path.join(root, u);
    if (u === '/') return r.fulfill({ contentType: 'text/html', body: HTML });
    return fs.existsSync(f) ? r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' });
  });
  await ctx.exposeFunction('__db', (op, p, d, uid) => platform.db(op, p, d, uid));
  await ctx.exposeFunction('__ask', async t => { platform.asked.push(t); const r = await platform.answer(t); return r.error ? r : { text: typeof r.value === 'string' ? r.value : JSON.stringify(r.value) }; });
  if (before) await ctx.addInitScript(before);
  return ctx;
}
/* A window: opens the page, finds out what is there, and notes every event. */
async function openPage(ctx, platform, o, opt) {
  const page = await ctx.newPage(); opt = opt || {};
  o = Object.assign({ sample: true, db: true, user: true, desktop: true, downloads: true, uid: platform && platform.uid }, o);
  page.uid = o.uid; page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) page.errors.push(m.text()); });
  if (platform) { platform.pages.add(page); page.on('close', () => platform.pages.delete(page)); }
  if (o.claude !== false) await page.addInitScript(standIn, o);
  await page.goto('https://garden.test/');
  await page.evaluate(limits => {
    window.seen = []; ['claude', 'elsewhere', 'found'].forEach(e => G.on(e, d => seen.push(e === 'claude' ? 'claude:' + d.sample + '/' + d.cloud : e)));
    Object.assign(G.claude.limits, limits);
    window.keep = (text, year) => G.claude.keep(text, { year: year || 1, day: 1, season: 0, people: 2, inventions: 3, names: ['Wren', 'Ash'], bytes: text.length }).then(r => r, e => 'failed: ' + e.message);
    window.world = (n, extra) => JSON.stringify({ v: 1, n, note: 'Ash said "\u00e9" \\ <b>', extra: extra || '' });
    window.find = () => G.claude.find().then(w => w && { n: JSON.parse(w.text).n, where: w.where, year: w.summary && w.summary.year });
    window.sleep = ms => new Promise(r => setTimeout(r, ms));
    G.claude.init();
  }, Object.assign({ account: 1500, again: 800, pieces: 3000, write: 4000, sample: 1500 }, opt.limits));
  return page;
}

const checks = [];
function check(name, fn) { checks.push([name, fn]); }
function same(got, want, what) { const a = JSON.stringify(got), b = JSON.stringify(want); if (a !== b) throw new Error((what ? what + ': ' : '') + 'got ' + a + ', wanted ' + b); }
function yes(v, what) { if (!v) throw new Error(what); }
const settle = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, what, ms) { const end = Date.now() + (ms || 5000); while (Date.now() < end) { if (await fn()) return; await settle(25); } throw new Error('waited in vain: ' + what); }

require('./claude-page-checks.js')({ check, same, yes, settle, until, Platform, computer, openPage });

(async () => {
  browser = await chromium.launch();
  let bad = 0, n = 0; const t0 = Date.now();
  for (const [name, fn] of checks) {
    if (only && !name.includes(only)) continue;
    n++;
    const p = new Platform();
    try { await fn(p); console.log('ok    ' + name); } catch (e) { bad++; console.log('FAIL  ' + name + '\n      ' + String(e && e.stack || e).split('\n').slice(0, 3).join('\n      ')); }
    if (p.overlaps) { bad++; console.log('FAIL  ' + name + ': ' + p.overlaps + ' overlapping writes to one document'); }
    for (const c of browser.contexts()) await c.close();
  }
  await browser.close();
  console.log(`${n - bad} of ${n} checks passed in ${((Date.now() - t0) / 1000).toFixed(1)} s.`);
  process.exitCode = bad ? 1 : 0;
})();
