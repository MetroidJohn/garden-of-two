/* Packs the whole game into one file that runs by double-click, with no connection to anything.
   node tools/make-offline.js [out.html]      default: offline/Garden of Two.html */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = process.argv[2] || path.join(root, 'offline', 'Garden of Two.html');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), missing = [];
const read = p => { const f = path.join(root, p); if (!fs.existsSync(f)) { missing.push(p); return ''; } return fs.readFileSync(f, 'utf8'); };
const fonts = css => css.replace(/url\((['"]?)([^'")]+\.woff2)\1\)/g, (m, q, u) => {
  const f = path.join(root, 'css', u); if (!fs.existsSync(f)) { missing.push(u); return m; }
  return `url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')})`;
});
html = html.replace(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g, (m, h) => `<style>\n${fonts(read(h))}\n</style>`);
html = html.replace(/<script\s+src="([^"]+)"[^>]*><\/script>/g, (m, s) => { const code = read(s); return code ? `<script>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>` : ''; });
html = html.replace(/<!doctype html>/i, '<!DOCTYPE html>\n<!-- Garden of Two, offline copy. Everything it needs is in this one file. Font: Pixelify Sans, SIL Open Font License 1.1, https://scripts.sil.org/OFL -->');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html);
console.log(`${path.relative(root, out)}: ${(html.length / 1024).toFixed(0)} KB`);
if (missing.length) console.log('missing: ' + missing.join(', '));
if (/<(script|link|img)[^>]+(src|href)="(?!data:)[^"#]+"/i.test(html.replace(/<script>[\s\S]*?<\/script>/g, ''))) console.log('Warning: something still loads from outside this file.');
