// proto 02: PPP byte stuffing; Internet checksum vs CRC-32 under random error patterns (seeded).
const NET = require('../../../all_lessons/networking/netsim.js');
function stuff(bytes) { const o = [0x7e]; for (const b of bytes) { if (b === 0x7e || b === 0x7d) o.push(0x7d, b ^ 0x20); else o.push(b); } o.push(0x7e); return o; }
console.log('stuff [41 7e 42 7d 43] ->', stuff([0x41, 0x7e, 0x42, 0x7d, 0x43]).map(b => b.toString(16).padStart(2, '0')).join(' '));
function inet(bytes) { let s = 0; for (let i = 0; i < bytes.length; i += 2) { s += (bytes[i] << 8) + (bytes[i + 1] || 0); s = (s & 0xffff) + (s >>> 16); } return (~s) & 0xffff; }
const T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T.push(c >>> 0); }
function crc32(bytes) { let c = 0xFFFFFFFF; for (const b of bytes) c = T[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
console.log('crc32("123456789") =', crc32([...Buffer.from('123456789')]).toString(16), '(standard check value cbf43926)');
const r = NET.rng('frames');
function trial(kind, len) {
  const f = []; for (let i = 0; i < 64; i++) f.push(Math.floor(r() * 256));
  const g = f.slice();
  if (kind === 'burst') { const st = Math.floor(r() * (512 - len)); for (let b = st; b < st + len; b++) if (b === st || b === st + len - 1 || r() < 0.5) g[b >> 3] ^= 1 << (7 - (b & 7)); }
  else if (kind === 'swap') { const i = 2 * Math.floor(r() * 31); const a = [g[i], g[i + 1]]; g[i] = g[i + 2]; g[i + 1] = g[i + 3]; g[i + 2] = a[0]; g[i + 3] = a[1]; if (g.every((x, k) => x === f[k])) return null; }
  else { for (let k = 0; k < len; k++) { const b = Math.floor(r() * 512); g[b >> 3] ^= 1 << (7 - (b & 7)); } if (g.every((x, k) => x === f[k])) return null; }
  return { ck: inet(f) !== inet(g), crc: crc32(f) !== crc32(g) };
}
for (const [kind, len] of [['random', 1], ['random', 2], ['random', 4], ['burst', 16], ['burst', 32], ['burst', 40], ['swap', 0]]) {
  let n = 0, ck = 0, crc = 0;
  for (let t = 0; t < 20000; t++) { const x = trial(kind, len); if (!x) continue; n++; ck += x.ck; crc += x.crc; }
  console.log(`${kind} ${len}: trials ${n} missed by checksum ${n - ck} (${(100 * (n - ck) / n).toFixed(3)}%) missed by CRC-32 ${n - crc}`);
}
