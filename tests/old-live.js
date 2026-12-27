/* An old save is loaded and lived on for 32 days, saved, loaded and lived on again.   node tests/old-live.js tests/worlds/w66.txt */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
for (const f of fs.readdirSync(root+'/js').sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(root,'js', f));
let t=fs.readFileSync(process.argv[2],'utf8'); let o=JSON.parse(t); if(typeof o==='string'){t=o;o=JSON.parse(o);} console.log('version',o.v,'was',G.S?'':'-'); G.unpack(t); console.log(G.stamp(), G.S.people.length,'people');
for(let i=0;i<3840*4;i++)G.tick(); const a=G.pack(); G.unpack(a); for(let i=0;i<2000;i++)G.tick();
console.log(G.stamp(), G.S.people.length,'people', G.S.towns.map(t=>t.name+' '+(t.rule?t.rule.kind:'none')).join(', '), 'trips', G.S.trips.length, 'saved', Math.round(a.length/1024)+' KB'); console.log(G.S.log.slice(-5).map(e=>e.text).join('\n'));
