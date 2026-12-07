/* tools/music/analyze.js — 独立的"耳朵"：不看乐谱，只看渲染出来的采样，检查里面有什么。
 *   yinF0(samples, sr, i0, n)        盲测基频（YIN）
 *   presence(samples, sr, t0, t1, hz) 该窗口里 hz 附近是否真有能量（多声部时用）
 *   stats(samples)                    峰值 / RMS / NaN / 削波 / 直流 / 采样间跳变（咔哒声）
 *   writeSpectrogram(samples, sr, path) 灰度频谱图 PGM→PNG（需要 ImageMagick）
 */
'use strict';
const fs = require('fs');
const { execFileSync } = require('child_process');

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

/* YIN：de Cheveigné & Kawahara 2002。返回 {hz, conf}（conf=1-最小归一化差，越大越可信）。 */
function yinF0(x, sr, i0, W, fmin = 60, fmax = 2200) {
  const tmin = Math.floor(sr / fmax), tmax = Math.min(Math.floor(sr / fmin), W - 1);
  const d = new Float64Array(tmax + 2);
  for (let tau = 1; tau <= tmax + 1; tau++) {
    let s = 0;
    for (let j = 0; j < W; j++) { const a = x[i0 + j] - x[i0 + j + tau]; s += a * a; }
    d[tau] = s;
  }
  const cm = new Float64Array(tmax + 2); cm[0] = 1;
  let run = 0;
  for (let tau = 1; tau <= tmax + 1; tau++) { run += d[tau]; cm[tau] = run > 0 ? d[tau] * tau / run : 1; }
  let best = -1;
  for (let tau = tmin; tau <= tmax; tau++) {
    if (cm[tau] < 0.15) { while (tau + 1 <= tmax && cm[tau + 1] < cm[tau]) tau++; best = tau; break; }
  }
  if (best < 0) { let m = 1e9; for (let tau = tmin; tau <= tmax; tau++) if (cm[tau] < m) { m = cm[tau]; best = tau; } }
  const a = cm[best - 1], b = cm[best], c = cm[best + 1];
  const den = a - 2 * b + c, shift = den !== 0 ? 0.5 * (a - c) / den : 0;
  return { hz: sr / (best + shift), conf: 1 - cm[best] };
}

const cents = (f, ref) => 1200 * Math.log2(f / ref);

/* 在 [t0,t1] 秒的窗口里，hz 附近 ±40 音分的谱峰比窗口谱的中位数高多少 dB（多声部时的"在场"检验） */
function presence(x, sr, t0, t1, hz) {
  const N = 8192;
  let i0 = Math.max(0, Math.floor(t0 * sr)); i0 = Math.min(i0, x.length - N);
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[i] = (x[i0 + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
  fft(re, im);
  const mag = new Float64Array(N / 2);
  for (let k = 0; k < N / 2; k++) mag[k] = Math.hypot(re[k], im[k]);
  const lo = Math.floor(hz * Math.pow(2, -40 / 1200) * N / sr), hi = Math.ceil(hz * Math.pow(2, 40 / 1200) * N / sr);
  let peak = 0; for (let k = lo; k <= hi; k++) if (mag[k] > peak) peak = mag[k];
  const sorted = Array.from(mag.slice(1, Math.floor(N / 2 * 0.6))).sort((a, b) => a - b);
  const med = sorted[Math.floor(sorted.length / 2)] + 1e-12;
  return 20 * Math.log10(peak / med + 1e-12);
}

function stats(x) {
  let pk = 0, ss = 0, nan = 0, clip = 0, dc = 0, maxJump = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    if (!Number.isFinite(v)) { nan++; continue; }
    const a = Math.abs(v); if (a > pk) pk = a; if (a >= 0.999) clip++;
    ss += v * v; dc += v;
    if (i) { const j = Math.abs(v - x[i - 1]); if (j > maxJump) maxJump = j; }
  }
  return { peak: pk, rms: Math.sqrt(ss / x.length), dc: dc / x.length, nan, clip, maxJump, n: x.length };
}

function writeSpectrogram(x, sr, outPng, opt = {}) {
  const N = 1024, hop = opt.hop || 256, fmax = opt.fmax || 6000, bins = Math.floor(fmax / sr * N);
  const frames = Math.floor((x.length - N) / hop);
  const H = bins, W = frames, img = Buffer.alloc(W * H);
  const re = new Float64Array(N), im = new Float64Array(N);
  let maxdb = -200;
  const db = [];
  for (let f = 0; f < frames; f++) {
    for (let i = 0; i < N; i++) { re[i] = x[f * hop + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1))); im[i] = 0; }
    fft(re, im);
    const col = new Float32Array(H);
    for (let k = 0; k < H; k++) { col[k] = 20 * Math.log10(Math.hypot(re[k], im[k]) + 1e-9); if (col[k] > maxdb) maxdb = col[k]; }
    db.push(col);
  }
  for (let f = 0; f < frames; f++) for (let k = 0; k < H; k++) {
    const v = Math.max(0, Math.min(1, (db[f][k] - (maxdb - 80)) / 80));
    img[(H - 1 - k) * W + f] = Math.round(v * 255);
  }
  const pgm = outPng.replace(/\.png$/, '.pgm');
  fs.writeFileSync(pgm, Buffer.concat([Buffer.from(`P5\n${W} ${H}\n255\n`), img]));
  execFileSync('magick', [pgm, '-resize', `${Math.min(1600, W)}x${Math.max(300, Math.min(500, H))}!`, '-colorspace', 'Gray', '-auto-level', outPng]);
  fs.unlinkSync(pgm);
}

function writeWav(path, x, sr, MK) { fs.writeFileSync(path, Buffer.from(MK.encodeWav(x, sr))); }

module.exports = { fft, yinF0, cents, presence, stats, writeSpectrogram, writeWav };
