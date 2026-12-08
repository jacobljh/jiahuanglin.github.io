// proto/15.js — lesson 15: eager-copy fork vs copy-on-write fork, as a function of how many pages the child writes
// before exec; and a pipe as a bounded buffer (producer faster than consumer -> writer blocks).
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
function forkCost(resident, writesBeforeExec, cow) {
  const pool = new OSL.FramePool(64), par = new OSL.AddressSpace(pool, 'shell');
  for (let v = 0; v < 16; v++) par.map(v, { write: true });
  for (let v = 0; v < resident; v++) par.access(v, true);
  const before = 64 - pool.free();
  let copies;
  if (!cow) copies = resident; // eager: copy every resident frame at fork time
  else { const ch = par.fork('child'); for (let v = 0; v < writesBeforeExec; v++) ch.access(v, true); copies = 64 - pool.free() - before; }
  return copies;
}
for (const w of [0, 1, 4, 12]) console.log('resident 12 pages; child writes', w, 'before exec -> frames copied: eager', forkCost(12, w, false), '| COW', forkCost(12, w, true));
// pipe: capacity C bytes; writer produces 4096-byte chunks every tick, reader consumes R bytes per tick
function pipe(C, chunk, readRate, ticks) {
  let buf = 0, written = 0, blockedTicks = 0;
  for (let t = 0; t < ticks; t++) {
    if (buf + chunk <= C) { buf += chunk; written += chunk; } else blockedTicks++;
    buf = Math.max(0, buf - readRate);
  }
  return { written, blockedPct: (100 * blockedTicks / ticks).toFixed(0) + '%' };
}
console.log('pipe 65536 B, writer 4096 B/tick, reader 1024 B/tick, 1000 ticks:', JSON.stringify(pipe(65536, 4096, 1024, 1000)));
console.log('pipe 65536 B, writer 4096 B/tick, reader 8192 B/tick:', JSON.stringify(pipe(65536, 4096, 8192, 1000)));
