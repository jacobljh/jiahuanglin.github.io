const path = require('path');
const dir = path.join(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js'));
const t0 = Date.now(); let close = 0, emerge = 0, ped = 0, closeAny = 0; const N = 1000000;
for (let i = 0; i < N; i++) {
  const sc = SV.drawScene(SV.REAL.scene, SV.stream(15000000 + i, 'scene'));
  if (sc.ped) { ped++; if (sc.mode === 'emerge') { emerge++; if (sc.ped.parts[0].z < 12) close++; } }
}
console.log('draws', N, 'ped', ped, 'emerge', emerge, 'close', close, ' 1 in', (N / close).toFixed(1), ' P(z<12|emerge)', (close / emerge).toFixed(4), 'sec', ((Date.now() - t0) / 1000).toFixed(0));
