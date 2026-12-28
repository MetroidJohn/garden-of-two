/* Two functions of the same name in one file: the engine does not say a word, and the second one silently takes the place of the first. Inside a block in strict mode it does say something. So every file is read once more with its
   whole content in such a block. Nothing is run.
   node tests/twice-test.js [folder with js]      Exit code 1 if there is a name twice. */
'use strict';
const vm = require('vm'), fs = require('fs'), path = require('path'), J = process.argv[2] || path.join(__dirname, '../js'); let bad = 0, n = 0;
for (const f of fs.readdirSync(J).filter(f => f.endsWith('.js')).sort()) {
  const s = fs.readFileSync(path.join(J, f), 'utf8'), blocks = (s.match(/^\s*'use strict';/gm) || []).length; let ends = (s.match(/^\}(?=\)|\(\)\))/gm) || []).length - blocks; const t = s.replace(/^(\s*'use strict';)/gm, '$1 {').replace(/^\}(?=\)|\(\)\))/gm, m => ends-- > 0 ? m : '}}'); if (!blocks) continue; n++;          // the last of them close what is around everything
  try { new vm.Script(t, { filename: f }); } catch (e) { bad++; console.log(f + ': ' + e.message + '   ' + String(e.stack).split('\n')[0]); }
}
console.log(n + ' files read, ' + (bad ? bad + ' with a name that is there twice, or that could not be read this way.' : 'and no name is there twice.')); process.exit(bad ? 1 : 0);
