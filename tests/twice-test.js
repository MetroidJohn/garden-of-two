/* Two traps that nobody sees when it happens. The first: two functions of the same name in one file: the engine does not say a word, and the second one silently takes the place of the first. Inside a block in strict mode it does say something. So every file is read once more with its
   whole content in such a block. Nothing is run.
   The second: a // comment in the middle of a long line switches off everything behind it. What stands in a comment must not look like code.
   node tests/twice-test.js [folder with js]      Exit code 1 if there is a name twice. */
'use strict';
const vm = require('vm'), fs = require('fs'), path = require('path'), J = process.argv[2] || path.join(__dirname, '../js'); let bad = 0, n = 0;
for (const f of fs.readdirSync(J).filter(f => f.endsWith('.js')).sort()) {
  const s = fs.readFileSync(path.join(J, f), 'utf8'), blocks = (s.match(/^\s*'use strict';/gm) || []).length; let ends = (s.match(/^\}(?=\)|\(\)\))/gm) || []).length - blocks; const t = s.replace(/^(\s*'use strict';)/gm, '$1 {').replace(/^\}(?=\)|\(\)\))/gm, m => ends-- > 0 ? m : '}}'); if (!blocks) continue; n++;          // the last of them close what is around everything
  try { new vm.Script(t, { filename: f }); } catch (e) { bad++; console.log(f + ': ' + e.message + '   ' + String(e.stack).split('\n')[0]); }
}
/* Where a // comment begins in a line, or -1: not in a text, not in a block comment, not in an address. */
function comment(l) { let q = null; for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; } else if (c === '"' || c === "'" || c === '`') q = c; else if (l.startsWith('/*', i)) { i = l.indexOf('*/', i); if (i < 0) return -1; i++; } else if (l.startsWith('//', i) && l[i - 1] !== ':' && l[i - 1] !== '\\') return i; } return -1; }
const CODE = /\bif \(|\bvar \w+ =|\breturn\b[^.]*;|\bfor \(|=> |\) \{|\w\);|\w\] = |\w = \w+\(|\}\);|;\s*\}\s*$|\w\.\w+\([^)]*\);/; let off = 0;
for (const f of fs.readdirSync(J).filter(f => f.endsWith('.js')).sort()) fs.readFileSync(path.join(J, f), 'utf8').split('\n').forEach((l, i) => { const c = comment(l); if (c > 0 && l.slice(0, c).trim() && CODE.test(l.slice(c))) { off++; console.log(f + ':' + (i + 1) + ' has code behind a comment: ' + l.slice(c, c + 160)); } });
bad += off; console.log(n + ' files read, ' + (bad ? bad + ' with a name that is there twice, code behind a comment, or something that could not be read this way.' : 'no name is there twice, and no comment has swallowed anything.')); process.exit(bad ? 1 : 0);
