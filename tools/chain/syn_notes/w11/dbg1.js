const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js'));
const L = require(path.join(root, 'l11_episode.js'));
const world = L.programWorld('bbba'), sh = L.shuttle();
let nC = 0, nP = 0, n = 40;
for (let i = 0; i < n; i++) {
  const seed = 21000000 + i, sit = L.situation(world, seed, sh);
  const c = L.outcome(sit, Infinity, sh);
  // probe-style: z-plane of centre, |x| < 1.25
  const tf = sit.z0 / 8, xp = sit.x0 - 1.4 * tf, hitP = Math.abs(xp) < 1.25;
  nC += c.collision; nP += hitP;
  if (i < 8) console.log(seed, 'z0', sit.z0.toFixed(2), 'x0', sit.x0.toFixed(2), 'r', sit.r.toFixed(2), 'tf', c.tf.toFixed(2), 'x(tf)', (sit.x0 - sit.u * c.tf).toFixed(2), c.collision, hitP);
}
console.log('mine coast', nC / n, 'probe-style', nP / n);
