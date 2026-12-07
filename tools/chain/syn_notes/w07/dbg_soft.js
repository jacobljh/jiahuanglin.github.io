const path = require('path'); const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(root + '/street.js'); require(root + '/tables.js'); const L = require(root + '/l07_labels.js'); require(root + '/l07_data.js'); const D = SV.L07;
const PIPE = SV.hybrid(SV.SIM0, SV.REAL, { scene: 'b', look: 'b', sensor: 'b', label: 'a' });
const sum = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s; };
function ownBlur(cov, sigma) { const W = SV.CAM.W, H = SV.CAM.H, kh = Math.ceil(3 * sigma), k = []; let z = 0; for (let u = -kh; u <= kh; u++) { k.push(Math.exp(-u * u / (2 * sigma * sigma))); z += k[k.length - 1]; } const out = new Float64Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let t = 0; for (let b = -kh; b <= kh; b++) for (let a = -kh; a <= kh; a++) t += k[a + kh] * k[b + kh] * cov[Math.min(H - 1, Math.max(0, j + b)) * W + Math.min(W - 1, Math.max(0, i + a))]; out[j * W + i] = t / (z * z); } return out; }
const fr = SV.makeSet(PIPE, 120, SV.SEEDS.train + 100000), W = 96, H = 24, sx = D.sigX;
const cells = (cov, y) => { const out = []; for (let jv = 0; jv < 12; jv++) for (let iu = 0; iu < 48; iu++) { const u = Math.min(W - 1, 2 * iu + 1), v = Math.min(H - 1, 2 * jv + 1); out.push({ u, v, on: (Math.max(cov[v * W + u], cov[Math.max(0, v - 1) * W + u]) >= 0.5 && y) ? 1 : 0 }); } return out; };
let pos = 0, rem = 0, posE = 0, remE = 0;
fr.forEach((f) => { if (!f.scene.ped) return;
  const a = cells(f.cov, f.area >= 1 ? 1 : 0), cs = ownBlur(f.cov, sx), b = cells(cs, sum(cs) >= 1 ? 1 : 0);
  const ae = L.cellLabels({ cov: f.cov, y: f.area >= 1 ? 1 : 0 }), be = L.cellLabels(L.strip(f, L.ARMS.soft));
  a.forEach((c, k) => { if (c.on) pos++; if (c.on && !b[k].on) rem++; });
  for (let c = 0; c < ae.lab.length; c++) { if (ae.lab[c]) posE++; if (ae.lab[c] && !be.lab[c]) remE++; }
  // compare the two blur maps
  const eb = L.blur(f.cov, sx); let md = 0; for (let q = 0; q < eb.length; q++) md = Math.max(md, Math.abs(eb[q] - cs[q])); if (md > 1e-5) console.log('blur differs', md);
});
console.log('oracle-style', pos, rem, ' engine-style', posE, remE);
// detail on first frame with a difference
for (const f of fr) { if (!f.scene.ped) continue;
  const cs = ownBlur(f.cov, sx), st = L.strip(f, L.ARMS.soft), y1 = sum(cs) >= 1 ? 1 : 0;
  const b = cells(cs, y1), be = L.cellLabels(st); let nb = 0, nbe = 0; b.forEach((c, k) => { nb += c.on; nbe += be.lab[k]; });
  if (nb !== nbe) { console.log('frame', f.seed, 'oracle cells', nb, 'engine cells', nbe, 'y', y1, st.y, 'area', sum(cs), st.area, 'sigma', L.ARMS.soft.blur, sx); 
    // compare cov arrays
    let md = 0; for (let q = 0; q < cs.length; q++) md = Math.max(md, Math.abs(cs[q] - st.cov[q])); console.log('max cov diff', md); break; } }
