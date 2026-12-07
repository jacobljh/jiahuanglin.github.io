#!/usr/bin/env node
/* tools/music/physics.js — 《作曲的逻辑》的"物理预言"：每课样本里那些能用数字说清楚的说法，在这里用独立的测量核对。
 *
 * verify_scores.js 管"音高对不对、有没有削波"；这里管各课正文里的具体说法：
 *   起音间隔（IOI）、重音对比（dB）、摇摆比例、微偏（毫秒）、乐句异同、泛音配方、起音时间、编配厚度……
 * 能从声音里量的就从声音里量（渲染出来的分轨 stem，不看乐谱）；只有"乐谱层面"的说法（如"每小节第 4 个音提前半拍"）才看事件表。
 *
 * 用法：node tools/music/physics.js [--lesson 7] [--verbose]
 * 每条预言打印一行：✓/✗ 名称 —— 测到的数 vs 预言的数。有 ✗ 时退出码为 1。
 * 新的一课：在 ORACLES 里加一节（按课号分块），不要改动别人的块。
 */
'use strict';
const path = require('path');
const LESSONS = path.join(__dirname, '..', '..', 'all_lessons', 'music', 'lessons');
const MK = require(path.join(LESSONS, 'musickit.js'));
const AN = require('./analyze.js');
const fs = require('fs');

require(path.join(LESSONS, 'scores_common.js'));
fs.readdirSync(LESSONS).filter(f => /^scores_\d+\.js$/.test(f)).sort().forEach(f => require(path.join(LESSONS, f)));

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const VERBOSE = args.includes('--verbose');

/* ───────────── 测量工具（只看采样） ───────────── */
const cache = {};
function R(id) { if (!cache[id]) { const p = MK.scores[id]; if (!p) throw new Error('no piece ' + id); cache[id] = MK.render(p, {}); } return cache[id]; }
const dB = (x) => 20 * Math.log10(Math.max(x, 1e-12));

/* 起音检测：|x| 先在阈值下待满 quiet 秒，再越过阈值 → 一个起音。阈值 = rel × 整条信号的峰值。返回秒。 */
function onsets(x, sr, o = {}) {
  const rel = o.rel == null ? 0.05 : o.rel, quiet = o.quiet == null ? 0.03 : o.quiet;
  let pk = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > pk) pk = a; }
  const thr = rel * pk, nq = Math.round(quiet * sr), out = [];
  let below = nq;
  for (let i = 0; i < x.length; i++) {
    if (Math.abs(x[i]) < thr) { below++; continue; }
    if (below >= nq) out.push(i / sr);
    below = 0;
  }
  return out;
}
/* t 秒之后 win 秒内的峰值 */
function peakAt(x, sr, t, win = 0.03) {
  let pk = 0; const i0 = Math.max(0, Math.round(t * sr)), i1 = Math.min(x.length, i0 + Math.round(win * sr));
  for (let i = i0; i < i1; i++) { const a = Math.abs(x[i]); if (a > pk) pk = a; }
  return pk;
}
function rms(x, sr, t0, t1) {
  let s = 0, n = 0; const i0 = Math.max(0, Math.round(t0 * sr)), i1 = Math.min(x.length, Math.round(t1 * sr));
  for (let i = i0; i < i1; i++) { s += x[i] * x[i]; n++; }
  return Math.sqrt(s / Math.max(1, n));
}
/* 窗口里第 k 个谐波（k·f0 ± 3%）的谱峰幅度（线性） */
function harmonicAmps(x, sr, t0, f0, K) {
  const N = 8192, i0 = Math.max(0, Math.min(x.length - N, Math.round(t0 * sr)));
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[i] = (x[i0 + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
  AN.fft(re, im);
  const out = [];
  for (let k = 1; k <= K; k++) {
    const lo = Math.floor(k * f0 * 0.97 * N / sr), hi = Math.ceil(k * f0 * 1.03 * N / sr);
    let pk = 0; for (let b = lo; b <= hi && b < N / 2; b++) pk = Math.max(pk, Math.hypot(re[b], im[b]));
    out.push(pk);
  }
  return out;
}
/* 频谱质心（Hz）：亮度的常用数字 */
function centroid(x, sr, t0) {
  const N = 8192, i0 = Math.max(0, Math.min(x.length - N, Math.round(t0 * sr)));
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[i] = (x[i0 + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
  AN.fft(re, im);
  let num = 0, den = 0;
  for (let b = 1; b < N / 2; b++) { const m = Math.hypot(re[b], im[b]), f = b * sr / N; num += f * m; den += m; }
  return num / den;
}
/* 起音时间：包络（1 ms 峰值）从 10% 升到 90% 用了多久（秒）；从 t0 开始找，看 win 秒 */
function riseTime(x, sr, t0, win = 0.5) {
  const hop = Math.round(sr / 1000), env = [];
  const i0 = Math.round(t0 * sr), i1 = Math.min(x.length, i0 + Math.round(win * sr));
  for (let i = i0; i < i1; i += hop) { let pk = 0; for (let j = i; j < Math.min(i1, i + hop); j++) pk = Math.max(pk, Math.abs(x[j])); env.push(pk); }
  const mx = Math.max.apply(null, env), a = env.findIndex(v => v >= 0.1 * mx), b = env.findIndex(v => v >= 0.9 * mx);
  return (b - a) / 1000;
}

/* 音高轨迹的"换音点"：每 hop 秒做一次 YIN，取整到半音；相邻两点音名不同（且都可信）处记一个换音时刻。
   用于连奏的乐器（长笛、弦乐）：它们的音与音之间没有静音，靠音量起伏找不到起音，但音高一变就知道换音了。 */
function pitchChanges(x, sr, o = {}) {
  const hop = o.hop || 0.005, W = o.W || 1024, out = [];
  let prev = null, cand = null;
  for (let t = 0; t * sr + W * 2 < x.length; t += hop) {
    const i0 = Math.round(t * sr);
    let e = 0; for (let j = i0; j < i0 + W; j++) e += x[j] * x[j];
    if (Math.sqrt(e / W) < (o.floor || 1e-3)) { prev = null; cand = null; continue; }
    const y = AN.yinF0(x, sr, i0, W, o.fmin || 80, o.fmax || 1500);
    if (y.conf < 0.85) continue;
    const m = Math.round(MK.hzToMidi(y.hz));
    if (m === prev) { cand = null; continue; }
    if (!cand || cand.midi !== m) cand = { t, midi: m, n: 0 };
    if (++cand.n >= (o.stable || 4)) { out.push({ t: cand.t, midi: m }); prev = m; cand = null; }   // 新音高要稳住几帧才算（换音瞬间的过渡帧不算）
  }
  return out;
}

/* 乐谱层面：某声部的起音（拍），连音线合并后 */
function scoreOnsets(id, vi) {
  const v = MK.scores[id].voices[vi];
  return MK.mergeTies(MK.parseVoice(v.notes, v).events).filter(e => !e.rest).map(e => ({ beat: e.beat, midi: e.midi, d: e.d }));
}
function uniqBeats(evs) { const s = []; evs.forEach(e => { if (!s.length || Math.abs(s[s.length - 1] - e.beat) > 1e-9) s.push(e.beat); }); return s; }

/* ───────────── 预言表 ───────────── */
let fails = 0, passes = 0;
function check(name, ok, measured) {
  if (ok) passes++; else fails++;
  console.log(`  ${ok ? '✓' : '✗'} ${name} — ${measured}`);
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const f3 = (x) => (+x).toFixed(3);

const ORACLES = {
  /* ═════════════ 第 07 课：节奏与节拍 ═════════════ */
  7: function () {
    // ① 脉搏拧成音高：前 4 下间隔 1 s（60 BPM），接着 8 下间隔 0.5 s（120 BPM），最后一段的音高 = 110 Hz（A2）
    {
      const r = R('pulse-to-pitch'), x = r.stems[0], on = onsets(x, r.sr, { rel: 0.2, quiet: 0.004 });
      const ioiA = [1, 2, 3].map(k => on[k] - on[k - 1]), ioiB = [5, 6, 7, 8, 9, 10, 11].map(k => on[k] - on[k - 1]);
      check('pulse-to-pitch: 60 BPM 段起音间隔 = 1.000 s', ioiA.every(v => near(v, 1, 0.002)), ioiA.map(f3).join(' '));
      check('pulse-to-pitch: 120 BPM 段起音间隔 = 0.500 s', ioiB.every(v => near(v, 0.5, 0.002)), ioiB.map(f3).join(' '));
      const tEnd = r.duration - 1.0, y = AN.yinF0(x, r.sr, Math.round(tEnd * r.sr), 4096, 50, 400);
      check('pulse-to-pitch: 最后一段每秒 110 下，YIN 听成 110 Hz（A2）', near(y.hz, 110, 0.5), y.hz.toFixed(2) + ' Hz (conf ' + y.conf.toFixed(2) + ')');
    }
    // ② 同样的滴答：第一段 12 下一样响；后三段重音周期 2/3/4，重音比其余高 ≥ 8 dB
    {
      const r = R('meter-accents'), x = r.stems[0], sr = r.sr, beat = 60 / 112;
      const pk = []; for (let k = 0; k < 48; k++) pk.push(peakAt(x, sr, k * beat, 0.04));
      const a = pk.slice(0, 12), spread = dB(Math.max(...a) / Math.min(...a));
      check('meter-accents: 第一段 12 下峰值相同（差 < 0.1 dB）', spread < 0.1, spread.toFixed(3) + ' dB');
      [2, 3, 4].forEach((P, s) => {
        const seg = pk.slice(12 * (s + 1), 12 * (s + 2));
        const acc = seg.filter((v, i) => i % P === 0), rest = seg.filter((v, i) => i % P !== 0);
        const c = dB(Math.min(...acc) / Math.max(...rest));
        check(`meter-accents: 第 ${s + 2} 段每 ${P} 下一个重音，重音比最响的轻音高 ≥ 8 dB`, c >= 8, c.toFixed(1) + ' dB');
      });
    }
    // ③ 4 个一组 vs 3 个一组：两遍的前 12 个音高一模一样，只是小节线不同
    {
      const ev = scoreOnsets('ode-3-4', 0), m = ev.map(e => e.midi), A = m.slice(0, 12), B = m.slice(13, 25);
      check('ode-3-4: 两遍的 12 个音高相同', JSON.stringify(A) === JSON.stringify(B), A.map(MK.midiName).join(' '));
      const bb = MK.scores['ode-3-4'].barBeats, d1 = bb.slice(1, 5).map((b, i) => b - bb[i]), d2 = bb.slice(6).map((b, i) => b - bb[5 + i]);
      check('ode-3-4: 第一遍每小节 4 拍，第二遍每小节 3 拍', d1.every(v => v === 4) && d2.every(v => v === 3), d1.join(',') + ' | ' + d2.join(','));
    }
    // ④ 哆来咪：从声音里量旋律起音间隔（拍）：A = 1,1,2；B = ½,½,3
    {
      const r = R('rhythm-cells'), x = r.stems[0], beat = 60 / 92, on = pitchChanges(x, r.sr).map(p => p.t);
      const iois = on.slice(1).map((t, i) => (t - on[i]) / beat);
      const want = [1, 1, 2, 1, 1, 2, 0.5, 0.5, 3, 0.5, 0.5];
      check('rhythm-cells: 旋律换音间隔（拍，从音高轨迹量）= 1 1 2 | 1 1 2 | ½ ½ 3 | ½ ½', on.length === 12 && iois.every((v, i) => near(v, want[i], 0.03)), iois.map(v => v.toFixed(2)).join(' '));
    }
    // ⑤ 只剩节奏：一共 23 下敲击（A 8 下 + B 15 下）；全部同一个音色、同一个力度（峰值差 < 0.1 dB）
    {
      const r = R('rhythm-alone'), x = r.stems[0], on = onsets(x, r.sr, { rel: 0.2, quiet: 0.02 });
      const pk = on.map(t => peakAt(x, r.sr, t, 0.03)), spread = dB(Math.max(...pk) / Math.min(...pk));
      check('rhythm-alone: 23 下敲击（贝五 8 + 欢乐颂第一句 15）', on.length === 23, on.length + ' 下');
      check('rhythm-alone: 每一下一样响（音高、力度都已抹平）', spread < 0.1, spread.toFixed(3) + ' dB');
      const tB = on.slice(8), beatB = 60 / 108, ioi = tB.slice(1).map((t, i) => (t - tB[i]) / beatB);
      const want = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 0.5];
      check('rhythm-alone: B 段的间隔 = 欢乐颂第一句的时值（12 个 1 拍，然后 1.5 + 0.5）', ioi.every((v, i) => near(v, want[i], 0.02)), ioi.map(v => v.toFixed(2)).join(' '));
    }
    // ⑥ 切分：第二遍每小节的起音拍位（乐谱层面）= 0,1,2,2.5（末小节原样 0,1.5,2）；第一遍全部在整拍上
    {
      const ev = uniqBeats(scoreOnsets('ode-syncopated', 0));
      const a = ev.filter(b => b < 16), b = ev.filter(b => b >= 16);
      const st = MK.h.onsetStats(a);
      const offA = a.filter(x => Math.abs(x - Math.round(x)) > 1e-6);
      check('ode-syncopated: 第一遍 15 个起音，只有原曲那个附点后的 D（第 13.5 拍）不在拍上', st.n === 15 && offA.length === 1 && offA[0] === 13.5, `${st.onBeat}/${st.n} 在拍上，不在拍上的：${offA.join(',')}`);
      const bars = [0, 1, 2].map(k => b.filter(x => x >= 16 + 4 * k && x < 20 + 4 * k).map(x => x - 16 - 4 * k));
      check('ode-syncopated: 第二遍前三小节起音 = 0, 1, 2, 2.5', bars.every(p => JSON.stringify(p) === '[0,1,2,2.5]'), bars.map(p => p.join(',')).join(' | '));
      const r = R('ode-syncopated'), kick = r.events.filter(e => e.drum === 'kick'), beat = 60 / 104;
      check('ode-syncopated: 底鼓 32 下，每一下都在整拍上', kick.length === 32 && kick.every(e => near(e.t0 / beat, Math.round(e.t0 / beat), 1e-6)), kick.length + ' 下');
    }
    // ⑦ 乔普林：上谱表大部分起音在拍与拍之间；下谱表全部在八分音符格点上
    {
      const skip = MK.scores['entertainer'].skip;
      const up = uniqBeats(scoreOnsets('entertainer', 0)).filter(b => b >= skip), lo = uniqBeats(scoreOnsets('entertainer', 1)).filter(b => b >= skip);
      const su = MK.h.onsetStats(up), onGrid = lo.filter(b => near(b * 2, Math.round(b * 2), 1e-9)).length;
      check('entertainer: 上谱表起音 ≥ 70 % 不在拍上', su.offFrac >= 0.7, `${su.offBeat}/${su.n} = ${(100 * su.offFrac).toFixed(0)} %`);
      check('entertainer: 下谱表起音 100 % 在八分音符格点上', onGrid === lo.length, `${onGrid}/${lo.length}`);
      const loOn = MK.h.onsetStats(lo);
      check('entertainer: 下谱表一半起音在拍上、一半在拍的正中（"嘭—嚓"）', near(loOn.offFrac, 0.5, 0.06), `${loOn.onBeat} 在拍上 / ${loOn.offBeat} 在半拍`);
    }
    // ⑧ 律动阶梯：从分轨里量
    {
      const r = R('groove-ladder'), sr = r.sr, beat = 60 / 96, bar = 4 * beat;
      const hat = r.stems[2], snare = r.stems[1];
      const hOn = onsets(hat, sr, { rel: 0.02, quiet: 0.02 }), sOn = onsets(snare, sr, { rel: 0.02, quiet: 0.03 });
      const sec = (k) => [k * 4 * bar, (k + 1) * 4 * bar];
      const inSec = (arr, k) => arr.filter(t => t >= sec(k)[0] - 0.05 && t < sec(k)[1] - 0.05);
      // ① 鼓机：踩镲 32 下，峰值相同
      const h1 = inSec(hOn, 0), p1 = h1.map(t => peakAt(hat, sr, t)), sp1 = dB(Math.max(...p1) / Math.min(...p1));
      check('groove-ladder ①: 踩镲每一下一样响', h1.length === 32 && sp1 < 0.1, `${h1.length} 下，峰值差 ${sp1.toFixed(3)} dB`);
      // ② 力度：拍上的踩镲比拍间的响
      const h2 = inSec(hOn, 1), on2 = h2.filter(t => near((t / beat) % 1, 0, 0.02) || near((t / beat) % 1, 1, 0.02)), off2 = h2.filter(t => near((t / beat) % 1, 0.5, 0.02));
      const c2 = dB(Math.min(...on2.map(t => peakAt(hat, sr, t))) / Math.max(...off2.map(t => peakAt(hat, sr, t))));
      check('groove-ladder ②: 拍上的踩镲比拍间的响 ≥ 6 dB', c2 >= 6, c2.toFixed(1) + ' dB');
      // ③ 摇摆：拍间那一下落在拍内 0.667 处（①② 是 0.500）
      const frac = (arr) => arr.map(t => (t / beat) % 1).filter(f => f > 0.2 && f < 0.9);
      const f2 = frac(h2), f3s = frac(inSec(hOn, 2));
      const m2 = f2.reduce((a, b) => a + b, 0) / f2.length, m3 = f3s.reduce((a, b) => a + b, 0) / f3s.length;
      check('groove-ladder ②: 拍间的踩镲在拍内 0.500 处（直）', near(m2, 0.5, 0.005), m2.toFixed(3));
      check('groove-ladder ③: 拍间的踩镲挪到拍内 0.667 处（长—短）', near(m3, 0.667, 0.005) && f3s.length === 16, m3.toFixed(3) + `（${f3s.length} 下）`);
      // ④ 微偏：军鼓重拍（第 2、4 拍）比网格晚 18 ms；③ 里是准的
      const back = (k) => inSec(sOn, k).filter(t => { const b = (t - sec(k)[0]) / beat % 4; return b > 0.9 && b < 1.2 || b > 2.9 && b < 3.2; });
      const lag = (k) => back(k).map(t => (t - Math.round(t / beat) * beat) * 1000);
      const l3 = lag(2), l4 = lag(3);
      const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
      check('groove-ladder ③: 军鼓第 2、4 拍准时（偏差 < 1 ms）', l3.length === 8 && Math.abs(avg(l3)) < 1, avg(l3).toFixed(2) + ' ms');
      check('groove-ladder ④: 军鼓第 2、4 拍整体晚 18 ms', l4.length === 8 && near(avg(l4), 18, 1), avg(l4).toFixed(2) + ' ms（' + l4.map(v => v.toFixed(1)).join(' ') + '）');
    }
  },
  /* ═════════════ 第 08 课：曲式 ═════════════ */
  8: function () {
    // ① 帕赫贝尔：低音四圈完全相同（从大提琴分轨里逐拍量音高）；上声部每圈的音数 0 → 8 → 16 → 32
    {
      const r = R('pachelbel-ground'), x = r.stems[1], beat = 1.0, names = [];
      for (let k = 0; k < 32; k++) { const y = AN.yinF0(x, r.sr, Math.round((k * beat + 0.3) * r.sr), 2048, 60, 300); names.push(MK.midiName(MK.hzToMidi(y.hz))); }
      const rounds = [0, 1, 2, 3].map(i => names.slice(8 * i, 8 * i + 8).join(' '));
      check('pachelbel-ground: 低音四圈逐拍量到的音完全相同', rounds.every(z => z === rounds[0]) && rounds[0] === 'D3 A2 B2 F#2 G2 D2 G2 A2', rounds[0]);
      const up = scoreOnsets('pachelbel-ground', 0), cnt = [0, 1, 2, 3].map(i => up.filter(e => e.beat >= 8 * i && e.beat < 8 * i + 8).length);
      check('pachelbel-ground: 上声部每圈的音数 0 → 8 → 16 → 32', JSON.stringify(cnt) === '[0,8,16,32]', cnt.join(' → '));
      const CH = [['D', 'F#', 'A'], ['A', 'C#', 'E'], ['B', 'D', 'F#'], ['F#', 'A', 'C#'], ['G', 'B', 'D'], ['D', 'F#', 'A'], ['G', 'B', 'D'], ['A', 'C#', 'E']];
      const pcName = (m) => MK.midiName(m).replace(/-?\d+$/, ''), bad = up.filter(e => e.beat >= 8 && e.beat < 40).filter(e => CH[Math.floor(e.beat % 8)].indexOf(pcName(e.midi)) < 0);
      check('pachelbel-ground: 第 2–4 圈上声部的每个音都在当拍的和弦里（I V vi iii IV I IV V）', bad.length === 0, bad.length ? bad.map(e => e.beat + ':' + MK.midiName(e.midi)).join(' ') : '56/56');
    }
    // ② 欢乐颂 A A′ B A′：最后一句与第二句逐音相同（从声音里按拍量音高）；A 与 A′ 只差最后一小节
    {
      const r = R('ode-form'), x = r.stems[0], beat = 60 / 108;
      const ev = r.events.filter(e => e.voice === 0);
      const pitchAt = (e) => MK.midiName(MK.hzToMidi(AN.yinF0(x, r.sr, Math.round((e.t0 + 0.1) * r.sr), 1536, 150, 600).hz));
      const sec = (a, b) => ev.filter(e => e.beat >= a && e.beat < b);
      const s2 = sec(16, 32).map(pitchAt), s4 = sec(48, 64).map(pitchAt);
      check('ode-form: 第四句（回来的 A′）与第二句逐音相同（YIN 量得）', s2.join(' ') === s4.join(' ') && s2.length === 15, s4.join(' '));
      const s1 = sec(0, 12).map(pitchAt), s2a = sec(16, 28).map(pitchAt), e1 = sec(12, 16).map(pitchAt), e2 = sec(28, 32).map(pitchAt);
      check('ode-form: A 与 A′ 前三小节相同、最后一小节不同（停在 D vs 落回 C）', s1.join() === s2a.join() && e1.join() !== e2.join(), e1.join(' ') + ' | ' + e2.join(' '));
      void beat;
    }
    // ③ 致爱丽丝：叠句的第二遍与第一遍相同（乐谱层面，起拍到第 7 小节）
    {
      const ev = scoreOnsets('fur-elise-refrain', 0), a = ev.filter(e => e.beat >= 1 && e.beat < 12).map(e => [e.beat - 1, e.midi]), b = ev.filter(e => e.beat >= 13 && e.beat < 24).map(e => [e.beat - 13, e.midi]);
      check('fur-elise-refrain: 第二遍与第一遍逐音相同（起拍 + 第 1–7 小节）', JSON.stringify(a) === JSON.stringify(b), a.length + ' 个音');
      const e5 = ev.filter(e => e.beat < 12 && (MK.midiName(e.midi) === 'E5' || MK.midiName(e.midi) === 'D#5')).length;
      check('fur-elise-refrain: 第一遍里 E5 与 D♯5 来回 ≥ 10 次', e5 >= 10, e5 + ' 个');
    }
    // ④ K.545：再现部的第二主题 = 呈示部的第二主题整体下移 7 个半音；② 有 F♯，③ 全是白键
    {
      const ev = scoreOnsets('k545-home', 0), two = ev.filter(e => e.beat >= 12 && e.beat < 20), three = ev.filter(e => e.beat >= 24);
      const same = two.length === three.length && two.every((e, i) => three[i].midi === e.midi - 7 && near(three[i].beat - 24, e.beat - 12, 1e-9) && three[i].d === e.d);
      check('k545-home: 再现部第二主题 = 呈示部第二主题下移纯五度（7 个半音），节奏不变', same, two.length + ' 个音');
      const black = (m) => [1, 3, 6, 8, 10].indexOf(((Math.round(m) % 12) + 12) % 12) >= 0;
      const lh = scoreOnsets('k545-home', 1);
      const all2 = two.concat(lh.filter(e => e.beat >= 12 && e.beat < 20)), all3 = three.concat(lh.filter(e => e.beat >= 24));
      check('k545-home: ② 用到 F♯（G 大调），③ 一个黑键都没有（C 大调）', all2.some(e => MK.midiName(e.midi).startsWith('F#')) && !all3.some(e => black(e.midi)), '② 黑键 ' + all2.filter(e => black(e.midi)).map(e => MK.midiName(e.midi)).join(',') + ' | ③ 黑键 ' + all3.filter(e => black(e.midi)).length);
      const r = R('k545-home'), x = r.stems[0], beat = 0.5;
      const yG = AN.yinF0(x, r.sr, Math.round((13 * beat + 0.1) * r.sr), 1536, 200, 1500), yC = AN.yinF0(x, r.sr, Math.round((25 * beat + 0.1) * r.sr), 1536, 200, 1500);
      check('k545-home: 两处的长音（附点四分）YIN 量得 G5 与 C5', MK.midiName(MK.hzToMidi(yG.hz)) === 'G5' && MK.midiName(MK.hzToMidi(yC.hz)) === 'C5', yG.hz.toFixed(1) + ' Hz / ' + yC.hz.toFixed(1) + ' Hz');
    }
  },

  /* ═════════════ 第 10 课：从记谱到制作（music-B） ═════════════ */
  10: function () {
    // ① 同一串 MIDI，三个音源：三遍的事件（起音拍、音高）一模一样；亮度（频谱质心中位数）钢琴 < 弦乐群 < 方波
    {
      const r = R('midi-three-sources'), beat = 60 / 112;
      const evs = [0, 1, 2].map(v => r.events.filter(e => e.voice === v).map(e => (e.beat - 16 * v).toFixed(4) + ':' + e.midi));
      check('midi-three-sources: 三遍各 15 个音，起音与音高完全相同', evs[0].length === 15 && evs[1].join() === evs[0].join() && evs[2].join() === evs[0].join(), evs.map(a => a.length).join('/') + ' 个事件');
      const med = [0, 1, 2].map(v => { const a = []; for (let k = 0; k < 12; k++) a.push(centroid(r.stems[v], r.sr, (16 * v + k + 0.25) * beat)); a.sort((x, y) => x - y); return a[6]; });
      check('midi-three-sources: 亮度 钢琴 ≈1050 < 弦乐群 ≈1500 < 方波 ≈2200 Hz', med[0] < med[1] && med[1] < med[2] && near(med[0], 1050, 100) && near(med[1], 1500, 120) && near(med[2], 2200, 180), med.map(x => x.toFixed(0)).join(' < ') + ' Hz');
    }
    // ② 一个人录四遍：和声 = 旋律在 C 大调里上移两级（高三度）；每一遍正在发声的轨数 = 1、2、3、4（从分轨电平量）
    {
      const mel = scoreOnsets('overdub-band', 0).filter(e => e.beat >= 16 && e.beat < 32), har = scoreOnsets('overdub-band', 1).filter(e => e.beat < 32);
      const L = 'CDEFGAB', step = (m) => { const n = MK.midiName(m); return L.indexOf(n[0]) + 7 * parseInt(n.slice(-1), 10); };
      check('overdub-band: 和声每个音都比旋律高两级（三度），起音相同', mel.length === har.length && mel.every((e, i) => step(har[i].midi) - step(e.midi) === 2 && e.beat === har[i].beat), har.length + ' 个音');
      const r = R('overdub-band'), bar = 4 * 60 / 104, live = [0, 1, 2, 3].map(k => r.stems.filter(st => rms(st, r.sr, (4 * k + 1) * bar, (4 * k + 3) * bar) > 1e-4).length);
      check('overdub-band: 四遍里正在发声的轨数 = 1 2 3 4', live.join(' ') === '1 2 3 4', live.join(' '));
    }
    // ③ 采样器：高八度 = 长度减半、亮度翻倍；低八度 = 长度翻倍
    {
      const r = R('sampler-speed'), x = r.stems[0], sr = r.sr;
      const len = (t0) => { const i0 = Math.round(t0 * sr); let pk = 0, last = i0; for (let i = i0; i < Math.min(x.length, i0 + 2 * sr); i++) pk = Math.max(pk, Math.abs(x[i])); for (let i = i0; i < Math.min(x.length, i0 + 2 * sr); i++) { if (Math.abs(x[i]) > 0.01 * pk) last = i; else if (i - last > 0.05 * sr) break; } return (last - i0) / sr; };
      const ev = r.events.slice(0, 3), d = ev.map(e => len(e.t0)), c = ev.map(e => centroid(x, sr, e.t0 + 0.05));
      check('sampler-speed: 原速 0.745 s，高八度 0.373 s（÷2），低八度 1.49 s（×2）', near(d[0], 0.745, 0.01) && near(d[1] / d[0], 0.5, 0.01) && near(d[2] / d[0], 2, 0.02), d.map(f3).join(' / ') + ' s');
      check('sampler-speed: 亮度跟着搬家：高八度 ≈ ×2（1340 → 2650 Hz）', near(c[1] / c[0], 2, 0.1) && near(c[0], 1340, 60), c.map(v => v.toFixed(0)).join(' / ') + ' Hz');
    }
    // ④ 五个房间：余音（最后一个音起到 −40 dB）干声 0.41 < 小房间 0.55 ≈ 浴室 0.53 < 音乐厅 1.01 < 教堂 2.09 s
    {
      const want = { dry: 0.41, room: 0.55, bathroom: 0.53, hall: 1.01, church: 2.09 }, got = {};
      Object.keys(want).forEach(k => { got[k] = MK.h10.roomTail(k); });
      check('rooms-phrase: 余音 干声 0.41 / 小房间 0.55 / 浴室 0.53 / 音乐厅 1.01 / 教堂 2.09 s', Object.keys(want).every(k => near(got[k], want[k], 0.015)) && got.dry < got.bathroom && got.room < got.hall && got.hall < got.church, Object.keys(got).map(k => k + ' ' + got[k].toFixed(2)).join(' · '));
    }
    // ⑤ 滤波器扫频：和弦那一轨的亮度逐小节单调上升，第 1 小节 ≈ 460 Hz，第 8 小节 ≈ 2320 Hz
    {
      const r = R('filter-sweep'), c = []; for (let b = 0; b < 8; b++) c.push(centroid(r.stems[0], r.sr, b * 2 + 0.6));
      check('filter-sweep: 亮度逐小节上升，460 → 2320 Hz', c.every((v, i) => i === 0 || v > c[i - 1]) && near(c[0], 460, 40) && near(c[7], 2320, 150), c.map(v => v.toFixed(0)).join(' '));
    }
    // ⑥ build-up → drop：军鼓 4/4/8/8/16/16/16/8 下；底鼓抽走后低频（<120 Hz）掉 ≥ 12 dB；空白 < −45 dB；drop 低频与整体响度都回到最高
    {
      const r = R('build-drop'), B = 4 * 60 / 126, sn = r.events.filter(e => e.drum === 'snare');
      const cnt = []; for (let b = 0; b < 12; b++) cnt.push(sn.filter(e => e.beat >= 4 * b && e.beat < 4 * b + 4).length);
      check('build-drop: 军鼓每小节 4 4 8 8 16 16 16 8，drop 里没有', cnt.join(' ') === '4 4 8 8 16 16 16 8 0 0 0 0', cnt.join(' '));
      const lp = MK.lowpass(r.samples, r.sr, 120), lo = [], lv = [];
      for (let b = 0; b < 12; b++) { lo.push(dB(rms(lp, r.sr, b * B, (b + 1) * B))); lv.push(dB(rms(r.samples, r.sr, b * B, (b + 1) * B))); }
      const loBuild = Math.max(...lo.slice(0, 4)), loGone = Math.max(...lo.slice(4, 7)), loDrop = Math.max(...lo.slice(8));
      check('build-drop: 底鼓抽走后 120 Hz 以下掉 ≥ 12 dB；drop 比蓄力段最高处还高 ≥ 1 dB', loBuild - loGone >= 12 && loDrop - loBuild >= 1, `蓄力 ${loBuild.toFixed(1)} → 抽走 ${loGone.toFixed(1)} → drop ${loDrop.toFixed(1)} dB`);
      const gap = dB(rms(r.samples, r.sr, 7.5 * B + 0.05, 8 * B));
      check('build-drop: 第 8 小节后半的空白 < −45 dB', gap < -45, gap.toFixed(1) + ' dB');
      const up = Math.max(...lv.slice(8)) - Math.max(...lv.slice(0, 8));
      check('build-drop: drop 的响度比蓄力段最响的一小节高 ≥ 3 dB', up >= 3, up.toFixed(1) + ' dB');
    }
  },

  /* ═════════════ 第 11 课：风格画廊（music-B） ═════════════ */
  11: function () {
    const roots = ['C', 'G', 'A', 'F'], pc = (m) => ((Math.round(m) % 12) + 12) % 12, PC = { C: 0, G: 7, A: 9, F: 5 };
    const tempos = { classical: 88, pop: 100, rock: 132, blues: 84, jazz: 120, edm: 126 };
    MK.h11.STYLES.forEach(st => {
      const p = MK.scores['style-' + st], r = R('style-' + st), beat = 60 / p.tempo;
      // 骨架：最低的那个声部，每小节第一个音的音级 = C G A F C G A F C
      const pv = p.voices.map((v, i) => ({ i, ev: v.grid ? [] : scoreOnsets('style-' + st, i) })).filter(o => o.ev.length);
      const low = pv.reduce((a, b) => (b.ev.reduce((s, e) => s + e.midi, 0) / b.ev.length < a.ev.reduce((s, e) => s + e.midi, 0) / a.ev.length ? b : a));
      const first = []; for (let b = 0; b < 9; b++) { const e = low.ev.find(x => x.beat >= 4 * b - 1e-9 && x.beat < 4 * b + 4); first.push(e ? pc(e.midi) : -1); }
      const want = roots.concat(roots, ['C']).map(n => PC[n]);
      check(`style-${st}: 低音每小节第一个音 = C G A F C G A F C；速度 ${tempos[st]}`, first.join() === want.join() && p.tempo === tempos[st], first.map(x => MK.midiName(x + 60).replace(/\d/, '')).join(' ') + ' · ' + p.tempo + ' BPM');
      // 律动：镲片的"后半拍"落在拍内几分之几处（渲染后的事件时刻）
      const cym = r.events.filter(e => e.drum && /hat|ride/.test(e.drum)).map(e => (e.t0 / beat) % 1).filter(f => f > 0.2 && f < 0.9);
      if (cym.length) {
        const m = cym.reduce((a, b) => a + b, 0) / cym.length, sw = st === 'blues' || st === 'jazz' ? 0.667 : 0.5;
        check(`style-${st}: 镲片的后半拍在拍内 ${sw.toFixed(3)} 处`, near(m, sw, 0.003), m.toFixed(3) + `（${cym.length} 下）`);
      }
    });
    {
      const r = R('style-edm'), beat = 60 / 126, k = r.events.filter(e => e.drum === 'kick');
      check('style-edm: 每拍一下底鼓（8 小节 32 下 + 结尾 1 下），全在整拍上', k.length === 33 && k.every(e => near(e.t0 / beat, Math.round(e.t0 / beat), 1e-6)), k.length + ' 下');
      const ev = scoreOnsets('style-rock', 0), bad = [];
      for (let b = 0; b < 9; b++) ev.filter(e => e.beat >= 4 * b && e.beat < 4 * b + 4).forEach(e => { const rel = (pc(e.midi) - PC[(roots.concat(roots, ['C']))[b]] + 12) % 12; if (rel !== 0 && rel !== 7) bad.push(b + 1); });
      check('style-rock: 每一小节的和弦只有根音和五度（没有三度）', bad.length === 0 && ev.length > 0, bad.length ? '第 ' + bad.join(',') + ' 小节有别的音' : ev.length + ' 个和弦音全部是根或五度');
      const bl = scoreOnsets('style-blues', 0).map(e => pc(e.midi));
      check('style-blues: 旋律里有 ♭3（E♭）和 ♭5（G♭）', bl.includes(3) && bl.includes(6), 'E♭ ' + bl.filter(x => x === 3).length + ' 次，G♭ ' + bl.filter(x => x === 6).length + ' 次');
    }
    // 五声音阶：两首各自只有 5 种音名；与 Wikipedia 上的 LilyPond 谱例逐音逐拍相同
    {
      const LY = require('./lilypond_subset.js');
      const W = [
        { id: 'jasmine', set: 'A C D E G', n: 67, rel: "c'", lang: 'nl', from: 0, src: 'Wikipedia "Mo Li Hua"（反复已展开）',
          ly: `e4 e8 g a c c a | g4 g8 a g4 r | e4 e8 g a c c a | g4 g8 a g4 r | g g g e8 g | a4 a g2 | e4 d8 e g4 e8 d | c4 c8 d c2 | e8 d c e d4. e8 | g4 a8 c g2 | d4 e8 g d e c a | g2 a4 c | d4. e8 c d c a | g2 r` },
        { id: 'new-britain', set: 'A B D E G', n: 35, rel: "c''", lang: 'en', src: 'Wikipedia "Amazing Grace"（只取旋律）',
          ly: `r4 r4 d,4 g2 b8 g8 b2 a4 g2 e4 d2 d4 g2 b8 g8 b2 a4 d2 b4 d4. b8 d8 b8 g2 d4 e4. g8 g8 e8 d2 d4 g2 b8 g8 b2 a4 g2.` }
      ];
      W.forEach(w => {
        const ev = scoreOnsets(w.id, 0), names = Array.from(new Set(ev.map(e => MK.midiName(e.midi).replace(/\d/, '')))).sort().join(' ');
        check(`${w.id}: ${w.n} 个音，只用五种音名 ${w.set}`, ev.length === w.n && names === w.set, ev.length + ' 个音：' + names);
        const A = LY.dslEvents(MK, MK.scores[w.id].voices[0].notes, {}), B = LY.parseLy(w.ly, { relative: w.rel, lang: w.lang });
        const res = LY.compareEvents(A, B, { ignoreRests: true });
        check(`${w.id}: 与 ${w.src} 的 LilyPond 逐音逐拍相同`, res.ok, res.ok ? res.nA + ' 个事件一致' : JSON.stringify(res.diffs.slice(0, 2)));
      });
    }
    // Rast：上行的 E、B 比平均律低 50 音分 —— YIN 量出来在 350、1050 音分处
    {
      const r = R('maqam-rast'), x = r.stems[0], sr = r.sr, c4 = MK.midiToHz(60);
      const at = (beat, lo, hi) => { const e = r.events.find(q => q.voice === 0 && Math.abs(q.beat - beat) < 1e-6); return AN.yinF0(x, sr, Math.round((e.t0 + 0.15) * sr), 2048, lo, hi).hz; };
      const e = at(10, 200, 500), b = at(14, 300, 700), ce = 1200 * Math.log2(e / c4), cb = 1200 * Math.log2(b / c4);
      check('maqam-rast: 半降 E ≈ 350 音分（320.2 Hz，夹在小三度 300 与大三度 400 之间）', near(ce, 350, 3), e.toFixed(1) + ' Hz = ' + ce.toFixed(1) + ' 音分');
      check('maqam-rast: 半降 B ≈ 1050 音分（夹在降 B 1000 与 B 1100 之间）', near(cb, 1050, 3), b.toFixed(1) + ' Hz = ' + cb.toFixed(1) + ' 音分');
    }
    // 7/8：鼓点间隔（八分音符）= 2 2 3 循环
    {
      const r = R('seven-eight'), on = onsets(r.stems[1], r.sr, { rel: 0.3, quiet: 0.05 }), e8 = 60 / 132 / 2;
      const ioi = on.slice(1).map((t, i) => (t - on[i]) / e8), want = [2, 2, 3];
      check('seven-eight: 重音鼓点间隔 = 2 2 3（八分音符），10 小节 30 下', on.length === 30 && ioi.every((v, i) => near(v, want[i % 3], 0.02)), on.length + ' 下：' + ioi.slice(0, 6).map(v => v.toFixed(2)).join(' ') + ' …');
    }
  },

  /* ═════════════ 第 12 课：算法与 AI 作曲（music-B） ═════════════ */
  12: function () {
    const H = MK.h12, pc = (m) => ((Math.round(m) % 12) + 12) % 12;
    // 骰子圆舞曲：每个候选正好 3 拍；落在拍点上的音全是那一小节的和弦音
    {
      let nOpt = 0, okLen = 0, onBeat = 0, chordTone = 0;
      H.DICE.forEach((opts, b) => opts.forEach(o => {
        nOpt++;
        const pv = MK.parseVoice(o, {}); if (Math.abs(pv.total - 3) < 1e-9) okLen++;
        pv.events.filter(e => !e.rest && Math.abs(e.beat - Math.round(e.beat)) < 1e-9).forEach(e => { onBeat++; if (H.DICE_CHORD[b].includes(pc(e.midi))) chordTone++; });
      }));
      check('dice: 43 个候选小节（7×6 + 1），每个正好 3 拍', nOpt === 43 && okLen === 43, okLen + '/' + nOpt);
      check('dice: 落在拍点上的音全是该小节和弦里的音', onBeat > 0 && chordTone === onBeat, chordTone + '/' + onBeat);
      check('dice: 拼法 6⁷ = 279 936', Math.pow(6, 7) === 279936, String(Math.pow(6, 7)));
    }
    // 语料与转移表：231 个音、226 次移动；do、sol 各 49 次，ti 只有 4 次且从不走到 do
    {
      const c = H.counts(), C = c.C, row = (i) => C[i].reduce((a, b) => a + b, 0), pr = (i, j) => C[i][j] / row(i);
      check('markov 语料：五首共 231 个音、226 次移动', c.nNotes === 231 && c.nMoves === 226, c.nNotes + ' 音 / ' + c.nMoves + ' 次');
      check('markov 表：do 49 次（→do 0.33 →mi 0.24 →re 0.20）', row(0) === 49 && near(pr(0, 0), 0.33, 0.005) && near(pr(0, 2), 0.24, 0.005) && near(pr(0, 1), 0.20, 0.005), [0, 2, 1].map(j => pr(0, j).toFixed(3)).join(' '));
      check('markov 表：sol 49 次（→sol 0.33 →mi 0.24 →la 0.18）', row(4) === 49 && near(pr(4, 4), 0.33, 0.005) && near(pr(4, 2), 0.24, 0.005) && near(pr(4, 5), 0.18, 0.005), [4, 2, 5].map(j => pr(4, j).toFixed(3)).join(' '));
      check('markov 表：ti 只有 4 次（→sol 2、→ti 2、→do 0）', row(6) === 4 && C[6][4] === 2 && C[6][6] === 2 && C[6][0] === 0, C[6].join(' '));
    }
    // 三段马尔可夫旋律：0 → 16 个 do；0.35 → 守规矩 81 %、5 种音、0 步没见过；1 → 55 %、6 种音、3 步没见过
    {
      const C = H.counts().C, info = H.THREE.map(t => { const g = H.generate(t[0], t[1], 16); let unseen = 0; for (let i = 1; i < 16; i++) if (C[g.seq[i - 1]][g.seq[i]] === 0) unseen++; return { pred: g.pred, distinct: new Set(g.seq).size, unseen, ti: g.seq.filter(d => d === 6).length, allDo: g.seq.every(d => d === 0) }; });
      check('markov-three ①: 每步挑最可能的 → 16 个 do', info[0].allDo && near(info[0].pred, 1, 1e-9), info[0].allDo ? '16 个 do' : 'no');
      check('markov-three ②: 守规矩 81 %，5 种音，没有一步是没见过的', near(info[1].pred, 0.81, 0.005) && info[1].distinct === 5 && info[1].unseen === 0, `${(100 * info[1].pred).toFixed(1)} % · ${info[1].distinct} 种 · ${info[1].unseen} 步`);
      check('markov-three ③: 守规矩 55 %，6 种音，3 步没见过，ti 3 次', near(info[2].pred, 0.55, 0.005) && info[2].distinct === 6 && info[2].unseen === 3 && info[2].ti === 3, `${(100 * info[2].pred).toFixed(1)} % · ${info[2].distinct} 种 · ${info[2].unseen} 步 · ti ${info[2].ti}`);
      const mean = [0, 0.35, 0.75, 1].map(t => { let s = 0; for (let k = 1; k <= 50; k++) s += H.generate(t, k, 16).pred; return s / 50; });
      check('markov: 滑块越往右，"守规矩"的程度越低（50 个种子的平均）', mean.every((v, i) => i === 0 || v < mean[i - 1]), mean.map(v => (100 * v).toFixed(0) + ' %').join(' > '));
    }
  },
  /* ═════════════ 第 09 课：音色与编配 ═════════════ */
  9: function () {
    // ① 同一个 A4：六段都是 440 Hz；最响的 50 ms 一样响（差 < 1 dB）；亮度（频谱质心）各不相同
    {
      const r = R('same-a4'), sr = r.sr, names = MK.scores['same-a4'].voices.map(v => v.name);
      const loud = [], hz = [], hi = [];
      r.stems.forEach((x, i) => {
        const t0 = 3 * i; let best = 0;
        for (let t = t0; t < t0 + 2; t += 0.01) best = Math.max(best, rms(x, sr, t, t + 0.05));
        loud.push(dB(best));
        hz.push(AN.yinF0(x, sr, Math.round((t0 + 0.5) * sr), 2048, 200, 900).hz);
        const e = harmonicAmps(x, sr, t0 + 0.3, 440, 10).map(a => a * a), tot = e.reduce((a, b) => a + b, 0);
        hi.push(e.slice(2).reduce((a, b) => a + b, 0) / tot);           // 第 3 泛音及以上占的能量比例
      });
      check('same-a4: 六段的基频都是 440 Hz（YIN）', hz.every(f => near(f, 440, 2)), hz.map(f => f.toFixed(1)).join(' '));
      const spread = Math.max(...loud) - Math.min(...loud);
      check('same-a4: 六段最响的 50 毫秒一样响（差 < 1 dB）', spread < 1, spread.toFixed(2) + ' dB');
      check('same-a4: 第 3 泛音及以上的能量占比：长笛最少（< 2 %），铜管最多', hi[0] === Math.min(...hi) && hi[0] < 0.02 && hi[2] === Math.max(...hi), names.map((n, i) => n + ' ' + (100 * hi[i]).toFixed(1) + '%').join('，'));
    }
    // ② 泛音配方：锯齿波第 2 泛音 ≈ 第 1 的一半（−6 dB）；方波没有偶数泛音；单簧管偶数泛音比相邻奇数泛音弱 ≥ 15 dB
    {
      const r = R('odd-even'), sr = r.sr, H = r.stems.map((x, i) => harmonicAmps(x, sr, 3 * i + 0.5, 220, 6).map(a => dB(a)));
      const rel = H.map(hs => hs.map(v => v - hs[0]));
      check('odd-even: 锯齿波第 2 泛音比基频低约 6 dB（幅度 1/2）', near(rel[0][1], -6.02, 1), rel[0].map(v => v.toFixed(1)).join(' '));
      check('odd-even: 方波的第 2、4、6 泛音比基频低 ≥ 40 dB（几乎没有）', [1, 3, 5].every(k => rel[1][k] < -40), rel[1].map(v => v.toFixed(1)).join(' '));
      const cl = rel[2];
      check('odd-even: 单簧管第 2 泛音比第 3 泛音弱 ≥ 15 dB，第 4 比第 5 弱 ≥ 15 dB', cl[2] - cl[1] >= 15 && cl[4] - cl[3] >= 15, cl.map(v => v.toFixed(1)).join(' '));
    }
    // ③ 剪掉起音：起音（10 %→90 %）钢琴 < 5 ms，剪掉后 ≈ 30 ms 的淡入；剪掉之后的振动与原来相同（前 4 个泛音差 < 1.5 dB）
    {
      const r = R('attack-cut'), sr = r.sr, beat = 60 / 92;
      const rt = [riseTime(r.stems[0], sr, 0), riseTime(r.stems[1], sr, 9 * beat), riseTime(r.stems[2], sr, 18 * beat)];
      check('attack-cut: 起音时间 钢琴 < 5 ms、剪掉起音后 20–35 ms、风琴 5–25 ms', rt[0] < 0.005 && rt[1] >= 0.02 && rt[1] <= 0.035 && rt[2] >= 0.005 && rt[2] <= 0.025, rt.map(v => (1000 * v).toFixed(0) + ' ms').join(' / '));
      const a = harmonicAmps(r.stems[0], sr, 0.30, MK.midiToHz(64), 4), b = harmonicAmps(r.stems[1], sr, 9 * beat + 0.22, MK.midiToHz(64), 4);
      const d = a.map((v, k) => dB(b[k] / v));
      check('attack-cut: 剪掉的只是开头——后面的振动不变（前 4 个泛音差 < 1.5 dB）', d.every(v => Math.abs(v) < 1.5), d.map(v => v.toFixed(2)).join(' ') + ' dB');
    }
    // ④ 编配：旋律四遍逐音相同；在响的声部数 1 → 2 → 4 → 6；整体响度一段比一段高
    {
      const id = 'ode-orchestration', piece = MK.scores[id], r = R(id), sr = r.sr, beat = 60 / 100;
      const mel = scoreOnsets(id, 0), rounds = [0, 1, 2, 3].map(k => mel.filter(e => e.beat >= 16 * k && e.beat < 16 * k + 16).map(e => (e.beat - 16 * k) + ':' + e.midi).join(' '));
      check('ode-orchestration: 旋律四遍逐音相同', rounds.every(x => x === rounds[0]), mel.length / 4 + ' 个音 × 4');
      const act = [0, 1, 2, 3].map(k => piece.voices.filter((v, vi) => r.events.some(e => e.voice === vi && e.beat >= 16 * k && e.beat < 16 * k + 16)).length);
      check('ode-orchestration: 在响的声部 1 → 2 → 4 → 6', JSON.stringify(act) === '[1,2,4,6]', act.join(' → '));
      const lv = [0, 1, 2, 3].map(k => dB(rms(r.samples, sr, (16 * k + 1) * beat, (16 * k + 15) * beat)));
      check('ode-orchestration: 每多一层，整体响度上升（每段比前一段高 ≥ 1 dB）', lv.every((v, k) => k === 0 || v - lv[k - 1] >= 1), lv.map(v => v.toFixed(1)).join(' → ') + ' dBFS');
    }
  },

};

module.exports = { onsets, pitchChanges, peakAt, rms, harmonicAmps, centroid, riseTime, ORACLES };
if (require.main === module) {
  const only = opt('--lesson');
  const lessons = Object.keys(ORACLES).map(Number).filter(n => !only || n === +only).sort((a, b) => a - b);
  lessons.forEach(n => { console.log(`\n第 ${String(n).padStart(2, '0')} 课`); ORACLES[n](); });
  console.log(`\n${passes + fails} 条物理预言 · ${fails} 条不符`);
  process.exit(fails ? 1 : 0);
}
