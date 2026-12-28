/* The recordings travel in packs: the storage of the finished game holds at most 512 files, and there are more than 340 recordings.
     node tools/pack-sounds.js [folder with the single recordings, sounds] [where the packs go, the same folder]
   One pack for each row of the table in js/76-recorded.js: four bytes with the length of the list, the list {"chop_1": [from, how many bytes], ...} as JSON, and then one recording after the other, as they are.
   Neither the recordings nor the packs belong into a public repository (.gitignore). */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), from = process.argv[2] || path.join(ROOT, 'sounds'), to = process.argv[3] || from;
const text = fs.readFileSync(path.join(ROOT, 'js/76-recorded.js'), 'utf8'), rows = [...text.slice(text.indexOf('TABLE = ['), text.indexOf("].join(' ')")).matchAll(/'([^'\n]+:[^'\n]+)'/g)].map(m => m[1]);
fs.mkdirSync(to, { recursive: true }); let all = 0, bytes = 0;
rows.forEach((row, i) => {
  const list = {}, parts = []; let at = 0;
  row.split(' ').forEach(q => { const [name, takes] = q.split(':'); takes.split('').forEach((c, k) => { const id = name.replace('/', '-') + '_' + (k + 1), b = fs.readFileSync(path.join(from, id + (c === 'm' ? '.mp3' : '.wav'))); list[id] = [at, b.length]; at += b.length; parts.push(b); all++; }); });
  const head = Buffer.from(JSON.stringify(list)), n = Buffer.alloc(4); n.writeUInt32LE(head.length); const pack = Buffer.concat([n, head].concat(parts)); fs.writeFileSync(path.join(to, 'pack_' + (i + 1) + '.bin'), pack); bytes += pack.length; console.log('pack_' + (i + 1) + '.bin', Object.keys(list).length, 'recordings,', (pack.length / 1024).toFixed(0), 'KB');
});
console.log(all + ' recordings in ' + rows.length + ' packs, ' + (bytes / 1048576).toFixed(1) + ' MB.');
