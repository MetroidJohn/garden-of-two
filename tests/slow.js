/* How many times as slow as usual this computer is right now, because other programs want it as well: the same sum as always, counted in processor time. 1 or more. */
'use strict';
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; }, sum = () => { const t = cpu(); let x = 0; for (let i = 0; i < 4e6; i++) x += Math.sin(i) * 0.5; return x === 0.1 ? 0 : cpu() - t; };
module.exports = () => Math.max(1, Math.min(sum(), sum(), sum()) / 165);
