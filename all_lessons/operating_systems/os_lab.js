/* os_lab.js — a tiny, deterministic machine and kernel you can run in the browser.
 * Shared by the lessons of "Operating Systems, from first principles". Writers: do not edit.
 *
 * The machine ("M-16"): 4 registers, a program counter, a mode bit (user / kernel), a timer,
 * 128 bytes of physical memory (8 frames of 16 bytes), 16-page virtual address spaces (256 bytes:
 * a 4-bit page number and a 4-bit offset), and a block disk. One tick = one instruction.
 *
 * Parts (each lesson uses a few):
 *   OSL.rng / OSL.hash          seeded generator with a hashed seed (no Math.random, no Date)
 *   OSL.asm / OSL.run           an 18-instruction CPU; bare-metal or protected mode; timer, traps,
 *                               system calls, sleep/wakeup, random preemption for races
 *   OSL.AddressSpace / FramePool  per-process page tables, demand paging, copy-on-write fork
 *   OSL.radix                   page-table size and walk length for any radix tree (toy or x86-64)
 *   OSL.tlb                     a TLB over a page-number trace
 *   OSL.refString / OSL.replace page-reference strings and FIFO / LRU / clock / OPT / random
 *   OSL.multiprog               N processes sharing frames and one disk: the thrashing curve
 *   OSL.schedule                FIFO / SJF / STCF / RR / MLFQ / stride / lottery, 1..n CPUs
 *   OSL.pageCache               a block cache with write-through or write-back and fsync
 *   OSL.fs                      a toy file system: append plans, crash points, journal recovery, check
 * Everything is a pure function of its inputs and seeds.
 */
(function (root) {
  'use strict';
  var OSL = { PAGE: 16, VPAGES: 16, FRAMES: 8, MEM: 128 };

  /* ---------------- determinism ---------------- */
  OSL.hash = function (seed) {
    var h = (seed >>> 0) ^ 0x9E3779B9;
    h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  };
  OSL.rng = function (seed) {
    var a = OSL.hash(seed === undefined ? 1 : seed);
    var f = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f(); // discard the first draw
    return f;
  };
  OSL.randint = function (r, n) { return Math.floor(r() * n); };

  /* ---------------- the CPU ---------------- */
  // ops: li mov ld st add addi sub jz jnz jmp sys halt nop | privileged: out cli sti | atomic: xchg faa
  var PRIV = { out: 1, cli: 1, sti: 1 };
  function parseOperand(s) {
    s = s.trim();
    var m;
    if ((m = /^r([0-3])$/.exec(s))) return { k: 'r', r: +m[1] };
    if ((m = /^\[\s*r([0-3])\s*(?:([+-])\s*(\d+))?\s*\]$/.exec(s))) return { k: 'm', r: +m[1], off: m[3] ? (m[2] === '-' ? -m[3] : +m[3]) : 0 };
    if ((m = /^\[\s*(-?\d+)\s*\]$/.exec(s))) return { k: 'm', r: -1, off: +m[1] };
    if (/^-?\d+$/.test(s)) return { k: 'i', v: +s };
    return { k: 'l', name: s };
  }
  OSL.asm = function (src) {
    var lines = (Array.isArray(src) ? src.join('\n') : src).split('\n'), code = [], labels = {}, i;
    lines.forEach(function (raw) {
      var line = raw.replace(/[;#].*$/, '').trim();
      if (!line) return;
      var lm = /^([A-Za-z_]\w*):\s*(.*)$/.exec(line);
      if (lm) { labels[lm[1]] = code.length; line = lm[2].trim(); if (!line) return; }
      var sp = line.indexOf(' '), op = (sp < 0 ? line : line.slice(0, sp)).toLowerCase();
      var args = sp < 0 ? [] : line.slice(sp + 1).split(',').map(parseOperand);
      code.push({ op: op, a: args[0], b: args[1], text: line });
    });
    for (i = 0; i < code.length; i++) ['a', 'b'].forEach(function (k) {
      var o = code[i][k];
      if (o && o.k === 'l') { if (!(o.name in labels)) throw new Error('unknown label ' + o.name); o.k = 'i'; o.v = labels[o.name]; }
    });
    return { code: code, labels: labels };
  };

  /* OSL.run(cfg) — run processes on one CPU.
   * cfg.procs: [{ name, src | code, base, bound }]   (base/bound only matter in protected mode)
   * cfg.mode: 'bare' (no protection; a process runs until it yields or halts)
   *         | 'protected' (user mode: privileged ops and out-of-bounds addresses trap and kill;
   *                        timer preempts every cfg.quantum ticks; syscalls are the only way in)
   * cfg.preempt: { seed, maxRun }  random preemption after 1..maxRun instructions (races)
   * cfg.switchCost: kernel ticks per context switch;  cfg.maxTicks;  cfg.memSize;  cfg.init: {addr: value}
   * syscalls (sys n): 0 yield, 1 exit, 2 sleep on channel r3, 3 wake all on channel r3, 4 print r0, 5 getpid,
   *   6 futex wait: sleep on address r2 only if mem[r2] == r1 (the check and the sleep are one step), 7 futex wake on address r2
   * returns { ticks, mem, procs:[{name, state, regs, pc, executed, killed, why}], trace:[...], out:[...],
   *           stats:{ user, kernel, idle, switches, traps, syscalls, deadlock, writes:[{t,pid,pa,v,own}] } }
   */
  OSL.run = function (cfg) {
    var memSize = cfg.memSize || OSL.MEM, mem = new Array(memSize), i;
    for (i = 0; i < memSize; i++) mem[i] = 0;
    if (cfg.init) Object.keys(cfg.init).forEach(function (k) { mem[+k] = cfg.init[k]; });
    var prot = cfg.mode === 'protected', quantum = cfg.quantum || 0, maxTicks = cfg.maxTicks || 400;
    var swc = cfg.switchCost || 0, rr = cfg.preempt ? OSL.rng(cfg.preempt.seed) : null;
    var P = cfg.procs.map(function (p, id) {
      var code = p.code || OSL.asm(p.src).code;
      return { id: id, name: p.name || ('P' + id), code: code, regs: [0, 0, 0, 0], pc: 0, state: 'ready',
        base: p.base || 0, bound: p.bound === undefined ? memSize : p.bound, executed: 0, killed: false, why: '', chan: -1 };
    });
    var trace = [], out = [], stats = { user: 0, kernel: 0, idle: 0, switches: 0, traps: 0, syscalls: 0, deadlock: false, writes: [] };
    var cur = 0, runLen = 0, limit = rr ? 1 + OSL.randint(rr, cfg.preempt.maxRun) : Infinity, t = 0, sinceTimer = 0;
    function alive() { return P.some(function (p) { return p.state === 'ready' || p.state === 'running' || p.state === 'blocked'; }); }
    function nextReady(from) {
      for (var k = 1; k <= P.length; k++) { var j = (from + k) % P.length; if (P[j].state === 'ready') return j; }
      return P[from] && P[from].state === 'ready' ? from : -1;
    }
    function owner(pa) { for (var k = 0; k < P.length; k++) if (pa >= P[k].base && pa < P[k].base + P[k].bound && (prot || cfg.owners)) return k; return -1; }
    function sw(reason) {
      var n = nextReady(cur);
      if (n < 0) return false;
      if (n !== cur) {
        stats.switches++;
        for (var c = 0; c < swc && t < maxTicks; c++) { trace.push({ t: t, pid: -1, kind: 'switch', why: reason }); stats.kernel++; t++; }
      }
      cur = n; runLen = 0; sinceTimer = 0; if (rr) limit = 1 + OSL.randint(rr, cfg.preempt.maxRun);
      return true;
    }
    function kill(p, why) { p.state = 'killed'; p.killed = true; p.why = why; stats.traps++; trace.push({ t: t, pid: p.id, kind: 'kill', why: why }); stats.kernel++; t++; }
    function addr(p, o) {
      var va = (o.r >= 0 ? p.regs[o.r] : 0) + o.off;
      if (!prot) return { pa: va, ok: va >= 0 && va < memSize };
      if (va < 0 || va >= p.bound) return { pa: -1, ok: false, va: va };
      return { pa: p.base + va, ok: true };
    }
    P[0].state = 'ready';
    while (t < maxTicks && alive()) {
      var p = P[cur];
      if (!p || p.state !== 'ready') {
        if (!sw('none')) {
          if (P.some(function (q) { return q.state === 'blocked'; })) { stats.deadlock = P.every(function (q) { return q.state !== 'ready'; }); }
          break;
        }
        continue;
      }
      if (p.pc < 0 || p.pc >= p.code.length) { p.state = 'done'; sw('exit'); continue; }
      var ins = p.code[p.pc], op = ins.op, a = ins.a, b = ins.b, ev = { t: t, pid: p.id, pc: p.pc, op: op, kind: 'exec' };
      if (prot && PRIV[op]) { trace.push(ev); kill(p, 'privileged instruction ' + op + ' in user mode'); sw('trap'); continue; }
      var next = p.pc + 1, A, v;
      switch (op) {
        case 'nop': break;
        case 'li': p.regs[a.r] = b.v; break;
        case 'mov': p.regs[a.r] = p.regs[b.r]; break;
        case 'add': p.regs[a.r] += p.regs[b.r]; break;
        case 'sub': p.regs[a.r] -= p.regs[b.r]; break;
        case 'addi': p.regs[a.r] += b.v; break;
        case 'ld': case 'st': case 'xchg': case 'faa':
          A = addr(p, b);
          if (!A.ok) { trace.push(ev); kill(p, 'address ' + (A.va !== undefined ? A.va : '?') + ' outside its memory'); sw('trap'); continue; }
          ev.pa = A.pa;
          if (op === 'ld') p.regs[a.r] = mem[A.pa];
          else if (op === 'st') { mem[A.pa] = p.regs[a.r]; ev.write = true; }
          else if (op === 'xchg') { v = mem[A.pa]; mem[A.pa] = p.regs[a.r]; p.regs[a.r] = v; ev.write = true; }
          else { v = mem[A.pa]; mem[A.pa] = v + p.regs[a.r]; p.regs[a.r] = v; ev.write = true; }
          if (ev.write) stats.writes.push({ t: t, pid: p.id, pa: A.pa, v: mem[A.pa], own: owner(A.pa) });
          break;
        case 'jz': if (p.regs[a.r] === 0) next = b.v; break;
        case 'jnz': if (p.regs[a.r] !== 0) next = b.v; break;
        case 'jmp': next = a.v; break;
        case 'out': out.push({ t: t, pid: p.id, v: p.regs[a.r] }); break;
        case 'cli': case 'sti': break;
        case 'halt': p.pc = next; p.executed++; stats.user++; trace.push(ev); t++; p.state = 'done'; sw('exit'); continue;
        case 'sys':
          stats.syscalls++; p.pc = next; p.executed++; stats.user++; trace.push(ev); t++;
          if (prot) { trace.push({ t: t, pid: p.id, kind: 'trap', why: 'sys ' + a.v }); stats.kernel++; t++; }
          if (a.v === 0) { sw('yield'); }
          else if (a.v === 1) { p.state = 'done'; sw('exit'); }
          else if (a.v === 2) { p.state = 'blocked'; p.chan = p.regs[3]; sw('sleep'); }
          else if (a.v === 3) { P.forEach(function (q) { if (q.state === 'blocked' && q.chan === p.regs[3]) { q.state = 'ready'; q.chan = -1; } }); }
          else if (a.v === 4) { out.push({ t: t, pid: p.id, v: p.regs[0] }); }
          else if (a.v === 5) { p.regs[0] = p.id; }
          else if (a.v === 6) { // futex wait: sleep on address r2 only if mem[r2] still equals r1 (the check and the sleep are one step)
            var fa = prot ? p.base + p.regs[2] : p.regs[2];
            if (mem[fa] === p.regs[1]) { p.state = 'blocked'; p.chan = 'a' + fa; sw('sleep'); }
          }
          else if (a.v === 7) { // futex wake: wake every process sleeping on address r2
            var wa = 'a' + (prot ? p.base + p.regs[2] : p.regs[2]);
            P.forEach(function (q) { if (q.state === 'blocked' && q.chan === wa) { q.state = 'ready'; q.chan = -1; } });
          }
          continue;
        default: throw new Error('unknown op ' + op);
      }
      p.pc = next; p.executed++; stats.user++; trace.push(ev); t++; runLen++; sinceTimer++;
      if (prot && quantum && sinceTimer >= quantum) { trace.push({ t: t, pid: p.id, kind: 'trap', why: 'timer' }); stats.kernel++; stats.traps++; t++; sw('timer'); }
      else if (rr && runLen >= limit) sw('preempt');
    }
    if (!alive()) stats.deadlock = false;
    else if (P.every(function (q) { return q.state !== 'ready'; }) && P.some(function (q) { return q.state === 'blocked'; })) stats.deadlock = true;
    return { ticks: t, mem: mem, out: out, trace: trace, stats: stats,
      procs: P.map(function (q) { return { name: q.name, state: q.state, regs: q.regs.slice(), pc: q.pc, executed: q.executed, killed: q.killed, why: q.why }; }) };
  };

  /* ---------------- memory: frames, page tables, demand paging, COW ---------------- */
  function FramePool(n) { this.n = n; this.ref = []; for (var i = 0; i < n; i++) this.ref.push(0); this.fifo = []; this.loads = 0; }
  FramePool.prototype.alloc = function () { for (var i = 0; i < this.n; i++) if (this.ref[i] === 0) { this.ref[i] = 1; this.fifo.push(i); return i; } return -1; };
  FramePool.prototype.free = function () { var c = 0; for (var i = 0; i < this.n; i++) if (this.ref[i] === 0) c++; return c; };
  OSL.FramePool = FramePool;

  /* An address space: 16 virtual pages. map(vpn, {write}) declares a legal page (not yet resident).
   * access(vpn, write) -> { kind: 'hit' | 'demand' | 'cow' | 'segv' | 'prot' | 'oom', frame }
   * fork() -> a child that shares every resident frame; writable pages become copy-on-write in both. */
  function AddressSpace(pool, name) {
    this.pool = pool; this.name = name || 'as'; this.pt = [];
    for (var i = 0; i < OSL.VPAGES; i++) this.pt.push({ legal: false, valid: false, frame: -1, write: false, cow: false, dirty: false, ref: false });
    this.counts = { hit: 0, demand: 0, cow: 0, segv: 0, prot: 0, oom: 0 };
  }
  AddressSpace.prototype.map = function (vpn, o) { var e = this.pt[vpn]; e.legal = true; e.write = !!(o && o.write); return this; };
  AddressSpace.prototype.access = function (vpn, write) {
    var e = this.pt[vpn], f;
    if (!e || !e.legal) { this.counts.segv++; return { kind: 'segv' }; }
    if (!e.valid) {
      f = this.pool.alloc();
      if (f < 0) { this.counts.oom++; return { kind: 'oom' }; }
      e.valid = true; e.frame = f; e.ref = true; this.pool.loads++; this.counts.demand++;
      if (write) { if (!e.write) { this.counts.prot++; return { kind: 'prot', frame: f }; } e.dirty = true; }
      return { kind: 'demand', frame: f };
    }
    e.ref = true;
    if (write && e.cow) {
      if (this.pool.ref[e.frame] > 1) {
        f = this.pool.alloc();
        if (f < 0) { this.counts.oom++; return { kind: 'oom' }; }
        this.pool.ref[e.frame]--; e.frame = f;
      }
      e.cow = false; e.dirty = true; this.counts.cow++;
      return { kind: 'cow', frame: e.frame };
    }
    if (write && !e.write) { this.counts.prot++; return { kind: 'prot', frame: e.frame }; }
    if (write) e.dirty = true;
    this.counts.hit++;
    return { kind: 'hit', frame: e.frame };
  };
  AddressSpace.prototype.fork = function (name) {
    var c = new AddressSpace(this.pool, name), i;
    for (i = 0; i < OSL.VPAGES; i++) {
      var e = this.pt[i], d = c.pt[i];
      d.legal = e.legal; d.write = e.write;
      if (e.valid) {
        d.valid = true; d.frame = e.frame; this.pool.ref[e.frame]++;
        if (e.write) { e.cow = true; d.cow = true; }
      }
    }
    return c;
  };
  AddressSpace.prototype.resident = function () { return this.pt.filter(function (e) { return e.valid; }).length; };
  OSL.AddressSpace = AddressSpace;

  /* OSL.radix(levelBits, pageBits, pteBytes, regions) — size of a radix page table.
   * levelBits: e.g. [9,9,9,9] for x86-64 4-level, [2,2] for a two-level toy; regions: [[firstVpn, nPages], ...]
   * returns { tables:[count per level, top first], tableBytes:[bytes per table per level], bytes, flatBytes, walkRefs } */
  OSL.radix = function (levelBits, pageBits, pteBytes, regions) {
    var L = levelBits.length, tables = [], bytes = 0, below = 0, i, j, totalBits = 0;
    for (i = 0; i < L; i++) totalBits += levelBits[i];
    for (i = 0; i < L; i++) {
      below = 0;
      for (j = i; j < L; j++) below += levelBits[j];
      var shift = Math.pow(2, below), seen = {}, n = 0;
      regions.forEach(function (rg) {
        var a = Math.floor(rg[0] / shift), b = Math.floor((rg[0] + rg[1] - 1) / shift);
        for (var x = a; x <= b; x++) if (!seen[x]) { seen[x] = 1; n++; }
      });
      tables.push(i === 0 ? 1 : n);
    }
    var tb = levelBits.map(function (b) { return Math.pow(2, b) * pteBytes; });
    for (i = 0; i < L; i++) bytes += tables[i] * tb[i];
    return { tables: tables, tableBytes: tb, bytes: bytes, flatBytes: Math.pow(2, totalBits) * pteBytes, walkRefs: L, vaBits: totalBits + pageBits };
  };

  /* OSL.tlb(vpns, {entries, policy:'lru'|'fifo'|'random', seed}) -> { hits, misses, hitRate } */
  OSL.tlb = function (vpns, o) {
    var n = o.entries, pol = o.policy || 'lru', r = OSL.rng(o.seed || 5), slots = [], last = {}, hits = 0, misses = 0;
    vpns.forEach(function (v, t) {
      var k = slots.indexOf(v);
      if (k >= 0) { hits++; last[v] = t; return; }
      misses++;
      if (slots.length < n) slots.push(v);
      else {
        var vic = 0;
        if (pol === 'lru') { for (var i = 1; i < slots.length; i++) if (last[slots[i]] < last[slots[vic]]) vic = i; }
        else if (pol === 'random') vic = OSL.randint(r, slots.length);
        else vic = 0;
        if (pol === 'fifo') { slots.shift(); slots.push(v); } else slots[vic] = v;
      }
      last[v] = t;
    });
    return { hits: hits, misses: misses, hitRate: hits / Math.max(1, vpns.length) };
  };

  /* ---------------- page replacement ---------------- */
  /* OSL.refString({pages, length, pattern:'phases'|'loop'|'uniform', wss, phaseLen, pLocal, seed}) */
  OSL.refString = function (o) {
    var pages = o.pages || 16, len = o.length || 200, wss = o.wss || 4, r = OSL.rng(o.seed || 1), out = [], i, ws = [];
    var pat = o.pattern || 'phases', phaseLen = o.phaseLen || 50, pLocal = o.pLocal === undefined ? 0.9 : o.pLocal;
    function newWs() {
      var start = OSL.randint(r, pages); ws = [];
      for (var k = 0; k < wss; k++) ws.push((start + k) % pages);
    }
    newWs();
    for (i = 0; i < len; i++) {
      if (pat === 'loop') out.push(i % (wss));
      else if (pat === 'uniform') out.push(OSL.randint(r, pages));
      else {
        if (i > 0 && i % phaseLen === 0) newWs();
        out.push(r() < pLocal ? ws[OSL.randint(r, wss)] : OSL.randint(r, pages));
      }
    }
    return out;
  };

  /* OSL.replace(refs, frames, policy, seed) policy: 'fifo' | 'lru' | 'clock' | 'opt' | 'random'
   * returns { faults, hits, cold, steps:[{ref, hit, evicted, frames:[...] }] } */
  OSL.replace = function (refs, frames, policy, seed) {
    var F = [], use = [], hand = 0, last = {}, faults = 0, hits = 0, cold = 0, seenEver = {}, steps = [], r = OSL.rng(seed || 3), q = [];
    refs.forEach(function (p, t) {
      var k = F.indexOf(p), ev = -1;
      if (k >= 0) { hits++; use[k] = 1; last[p] = t; steps.push({ ref: p, hit: true, evicted: -1, frames: F.slice() }); return; }
      faults++; if (!seenEver[p]) { cold++; seenEver[p] = 1; }
      if (F.length < frames) { F.push(p); use.push(1); q.push(p); }
      else {
        var vic = 0, i;
        if (policy === 'fifo') { vic = F.indexOf(q.shift()); q.push(p); }
        else if (policy === 'lru') { for (i = 1; i < F.length; i++) if (last[F[i]] < last[F[vic]]) vic = i; }
        else if (policy === 'random') vic = OSL.randint(r, F.length);
        else if (policy === 'clock') {
          while (use[hand]) { use[hand] = 0; hand = (hand + 1) % F.length; }
          vic = hand; hand = (hand + 1) % F.length;
        } else if (policy === 'opt') {
          var far = -1;
          for (i = 0; i < F.length; i++) {
            var nx = refs.indexOf(F[i], t + 1);
            if (nx < 0) { vic = i; break; }
            if (nx > far) { far = nx; vic = i; }
          }
        }
        ev = F[vic]; F[vic] = p; use[vic] = 1;
      }
      last[p] = t;
      steps.push({ ref: p, hit: false, evicted: ev, frames: F.slice() });
    });
    return { faults: faults, hits: hits, cold: cold, steps: steps };
  };

  /* OSL.multiprog({n, frames, pages, wss, phaseLen, pLocal, faultCost, ioEvery, ioCost, quantum, horizon, seed})
   * N processes each walk their own reference string; one global LRU over `frames`; one paging disk that serves
   * faults first-come first-served, faultCost ticks each; the CPU runs a ready process one reference per tick.
   * Besides paging, every process also waits ioCost ticks for its own I/O after every ioEvery references
   * (that waiting is why more than one process is kept in memory at all).
   * returns { util, faults, faultRate, refs, diskBusy } */
  OSL.multiprog = function (o) {
    var n = o.n, frames = o.frames, cost = o.faultCost || 20, H = o.horizon || 4000, quantum = o.quantum || 10;
    var procs = [], i, t, resident = {}, lastUse = {}, count = 0, faults = 0, refs = 0, useful = 0, diskBusy = 0;
    for (i = 0; i < n; i++) procs.push({ refs: OSL.refString({ pages: o.pages || 16, length: H, wss: o.wss || 4, phaseLen: o.phaseLen || 200, pLocal: o.pLocal === undefined ? 0.95 : o.pLocal, seed: (o.seed || 1) * 977 + i }), pos: 0, state: 'ready', io: 0, sinceIo: 0 });
    var ioEvery = o.ioEvery || 0, ioCost = o.ioCost || 0;
    var disk = [], diskLeft = 0, cur = 0, slice = 0;
    function evictIfFull() {
      if (count < frames) return;
      var vic = null, best = Infinity;
      for (var k in resident) if (lastUse[k] < best) { best = lastUse[k]; vic = k; }
      delete resident[vic]; count--;
    }
    for (t = 0; t < H; t++) {
      // disk
      if (diskLeft > 0) { diskBusy++; diskLeft--; if (diskLeft === 0) { var d = disk.shift(); evictIfFull(); resident[d.key] = 1; lastUse[d.key] = t; count++; procs[d.pid].state = 'ready'; } }
      if (diskLeft === 0 && disk.length) diskLeft = cost;
      // private I/O waits
      for (i = 0; i < n; i++) if (procs[i].state === 'io') { procs[i].io--; if (procs[i].io <= 0) procs[i].state = 'ready'; }
      // cpu
      var p = procs[cur];
      if (p.state !== 'ready' || slice >= quantum) {
        slice = 0; var found = -1;
        for (var k = 1; k <= n; k++) { var j = (cur + k) % n; if (procs[j].state === 'ready') { found = j; break; } }
        if (found < 0) continue;
        cur = found; p = procs[cur];
      }
      var key = cur + ':' + p.refs[p.pos % p.refs.length];
      refs++;
      if (resident[key]) { lastUse[key] = t; p.pos++; useful++; slice++; p.sinceIo++; if (ioEvery && p.sinceIo >= ioEvery) { p.sinceIo = 0; p.state = 'io'; p.io = ioCost; slice = quantum; } }
      else { faults++; p.state = 'blocked'; disk.push({ pid: cur, key: key }); if (diskLeft === 0 && disk.length === 1) diskLeft = cost; slice = quantum; }
    }
    return { util: useful / H, faults: faults, refs: refs, faultRate: faults / Math.max(1, refs), diskBusy: diskBusy / H };
  };

  /* ---------------- CPU scheduling ---------------- */
  /* OSL.schedule(jobs, opts)
   * jobs: [{ id, arrive, bursts:[cpu, io, cpu, ...], tickets }]
   * opts: { policy:'fifo'|'sjf'|'stcf'|'rr'|'mlfq'|'stride'|'lottery', quantum, levels, boost, switchCost, seed,
   *         cpus, migrateCost, percore (per-core queues, job i lives on core i % cpus), steal (idle core takes work), horizon }
   * returns { jobs:[{id, arrive, firstRun, finish, turnaround, response, cpuTime}], segs:[{cpu, t0, t1, id}],
   *           util, switches, avgTurnaround, avgResponse, makespan } */
  OSL.schedule = function (jobsIn, o) {
    o = o || {};
    var pol = o.policy || 'rr', q = o.quantum || 4, cpus = o.cpus || 1, swc = o.switchCost || 0, mig = o.migrateCost || 0;
    var levels = o.levels || 3, boost = o.boost || 0, r = OSL.rng(o.seed || 9), H = o.horizon || 100000;
    var J = jobsIn.map(function (j, i) {
      return { id: j.id === undefined ? i : j.id, idx: i, arrive: j.arrive || 0, bursts: j.bursts.slice(), bi: 0, left: j.bursts[0],
        home: i % (o.cpus || 1), state: 'new', firstRun: -1, finish: -1, cpuTime: 0, level: 0, used: 0, tickets: j.tickets || 100, pass: 0, ioLeft: 0, lastCpu: -1, enq: 0 };
    });
    var BIG = 10000, ready = [], segs = [], switches = 0, busy = 0, t = 0, seq = 0;
    var C = []; for (var c = 0; c < cpus; c++) C.push({ job: null, slice: 0, cost: 0, lastJob: null, seg: null });
    function enqueue(j) { j.state = 'ready'; j.enq = seq++; ready.push(j); }
    function pick(ci) {
      if (o.percore) { // per-core run queues: a job stays on its home core; an idle core may steal
        var mine = ready.filter(function (j) { return j.home === ci; });
        if (!mine.length && o.steal && ready.length) { var vj = ready[0]; ready.forEach(function (j) { if (j.enq < vj.enq) vj = j; }); vj.home = ci; mine = [vj]; }
        if (!mine.length) return null;
        var full = ready; ready = mine; var got = choose(); ready = full.filter(function (j) { return j !== got; }); return got;
      }
      return choose();
    }
    function choose() {
      if (!ready.length) return null;
      var k = 0, i;
      if (pol === 'sjf' || pol === 'stcf') { for (i = 1; i < ready.length; i++) if (ready[i].left < ready[k].left || (ready[i].left === ready[k].left && ready[i].enq < ready[k].enq)) k = i; }
      else if (pol === 'mlfq') { for (i = 1; i < ready.length; i++) if (ready[i].level < ready[k].level || (ready[i].level === ready[k].level && ready[i].enq < ready[k].enq)) k = i; }
      else if (pol === 'stride') { for (i = 1; i < ready.length; i++) if (ready[i].pass < ready[k].pass || (ready[i].pass === ready[k].pass && ready[i].idx < ready[k].idx)) k = i; }
      else if (pol === 'lottery') {
        var tot = 0; ready.forEach(function (j) { tot += j.tickets; });
        var w = r() * tot; for (i = 0; i < ready.length; i++) { w -= ready[i].tickets; if (w < 0) { k = i; break; } }
      } else { for (i = 1; i < ready.length; i++) if (ready[i].enq < ready[k].enq) k = i; }
      return ready.splice(k, 1)[0];
    }
    function sliceFor(j) { return pol === 'mlfq' ? q * Math.pow(2, j.level) : q; }
    function done() { return J.every(function (j) { return j.state === 'done'; }); }
    while (!done() && t < H) {
      J.forEach(function (j) { if (j.state === 'new' && j.arrive <= t) enqueue(j); });
      if (boost && pol === 'mlfq' && t > 0 && t % boost === 0) J.forEach(function (j) { j.level = 0; j.used = 0; });
      // preemption checks
      C.forEach(function (cp) {
        var j = cp.job; if (!j || cp.cost > 0) return;
        var pre = false;
        if (pol === 'rr' || pol === 'stride' || pol === 'lottery') pre = cp.slice >= q && ready.length > 0;
        else if (pol === 'mlfq') pre = (j.used >= sliceFor(j)) || ready.some(function (x) { return x.level < j.level; });
        else if (pol === 'stcf') pre = ready.some(function (x) { return x.left < j.left; });
        if (pre) {
          if (pol === 'mlfq' && j.used >= sliceFor(j)) { if (j.level < levels - 1) j.level++; j.used = 0; }
          enqueue(j); cp.job = null;
        }
      });
      C.forEach(function (cp, ci) {
        if (cp.job) return;
        var j = pick(ci); if (!j) return;
        cp.job = j; cp.slice = 0; j.state = 'running';
        if (cp.lastJob !== j) { switches++; cp.cost = swc + (j.lastCpu >= 0 && j.lastCpu !== ci ? mig : 0); }
        if (j.firstRun < 0) j.firstRun = t;
      });
      // advance one tick
      C.forEach(function (cp, ci) {
        var j = cp.job;
        if (!j) return;
        busy++;
        if (cp.cost > 0) { cp.cost--; cp.seg = { cpu: ci, t0: t, t1: t + 1, id: -1 }; segs.push(cp.seg); return; }
        var seg = cp.seg;
        if (seg && seg.id === j.id && seg.t1 === t) seg.t1 = t + 1; else { cp.seg = { cpu: ci, t0: t, t1: t + 1, id: j.id }; segs.push(cp.seg); }
        j.left--; j.cpuTime++; cp.slice++; j.used++; j.lastCpu = ci; cp.lastJob = j;
        if (pol === 'stride') j.pass += BIG / j.tickets;
        if (j.left === 0) {
          j.bi++;
          if (j.bi >= j.bursts.length) { j.state = 'done'; j.finish = t + 1; }
          else { j.state = 'io'; j.ioLeft = j.bursts[j.bi]; j.bi++; j.left = j.bi < j.bursts.length ? j.bursts[j.bi] : 0; if (pol === 'mlfq' && j.used < sliceFor(j)) { /* keeps level (rule 4b) */ } }
          cp.job = null;
        }
      });
      // io progress
      J.forEach(function (j) {
        if (j.state === 'io') { j.ioLeft--; if (j.ioLeft <= 0) { if (j.left > 0) enqueue(j); else { j.state = 'done'; j.finish = t + 1; } } }
      });
      t++;
    }
    var out = J.map(function (j) { return { id: j.id, arrive: j.arrive, firstRun: j.firstRun, finish: j.finish, turnaround: j.finish - j.arrive, response: j.firstRun - j.arrive, cpuTime: j.cpuTime, level: j.level }; });
    var avg = function (k) { return out.reduce(function (s, x) { return s + x[k]; }, 0) / out.length; };
    return { jobs: out, segs: segs, util: busy / Math.max(1, t * cpus), switches: switches, makespan: t, avgTurnaround: avg('turnaround'), avgResponse: avg('response') };
  };

  /* ---------------- the page cache ---------------- */
  /* OSL.pageCache(ops, {frames, mode:'through'|'back', flushEvery})
   * ops: [{op:'read'|'write'|'fsync', blk}] one per tick. returns { hits, diskReads, diskWrites, dirtyMax, dirtyAt:[...] } */
  OSL.pageCache = function (ops, o) {
    var frames = o.frames || 4, mode = o.mode || 'back', every = o.flushEvery || 0;
    var C = [], last = {}, dirty = {}, hits = 0, dr = 0, dw = 0, dmax = 0, dirtyAt = [];
    function ndirty() { return Object.keys(dirty).length; }
    function flushAll() { Object.keys(dirty).forEach(function () { dw++; }); dirty = {}; }
    ops.forEach(function (x, t) {
      if (x.op === 'fsync') { flushAll(); dirtyAt.push(0); return; }
      var k = C.indexOf(x.blk);
      if (k >= 0) hits++;
      else {
        if (x.op === 'read') dr++;
        if (C.length >= frames) {
          var vic = 0; for (var i = 1; i < C.length; i++) if (last[C[i]] < last[C[vic]]) vic = i;
          if (dirty[C[vic]]) { dw++; delete dirty[C[vic]]; }
          C.splice(vic, 1);
        }
        C.push(x.blk);
      }
      last[x.blk] = t;
      if (x.op === 'write') { if (mode === 'through') dw++; else dirty[x.blk] = 1; }
      if (every && (t + 1) % every === 0) flushAll();
      var nd = ndirty(); if (nd > dmax) dmax = nd; dirtyAt.push(nd);
    });
    return { hits: hits, diskReads: dr, diskWrites: dw, dirtyMax: dmax, dirtyAt: dirtyAt };
  };

  /* ---------------- a toy file system with a journal ---------------- */
  /* Disk image: { ibmp:[bool], dbmp:[bool], inodes:[{used, size, ptrs:[]}], data:[{owner, ver}|null], journal:[], commit:null }
   * OSL.fs.mkfs(nInodes, nData) ; OSL.fs.planAppend(img, ino, mode) -> writes (in issue order)
   * OSL.fs.crash(img, writes, k) -> image after the first k writes reached the disk
   * OSL.fs.recover(img) -> replay a committed journal transaction, discard an uncommitted one
   * OSL.fs.check(img, ino, expectSize) -> { consistent, problems:[...], updated } */
  var FS = {};
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  FS.mkfs = function (nInodes, nData) {
    var img = { ibmp: [], dbmp: [], inodes: [], data: [], journal: [], commit: null }, i;
    for (i = 0; i < (nInodes || 8); i++) { img.ibmp.push(false); img.inodes.push({ used: false, size: 0, ptrs: [] }); }
    for (i = 0; i < (nData || 8); i++) { img.dbmp.push(false); img.data.push(null); }
    img.ibmp[1] = true; img.inodes[1] = { used: true, size: 1, ptrs: [0] }; img.dbmp[0] = true; img.data[0] = { owner: 1, ver: 1 };
    return img;
  };
  // mode: 'none' (three in-place writes in `order`), 'ordered' (data first, then journal metadata, commit, checkpoint),
  //       'data' (journal data + metadata, commit, checkpoint)
  FS.planAppend = function (img, ino, mode, order) {
    var d = img.dbmp.indexOf(false), node = clone(img.inodes[ino]), bmp = img.dbmp.slice();
    node.size += 1; node.ptrs.push(d); bmp[d] = true;
    var W = {
      data: { kind: 'data', blk: d, val: { owner: ino, ver: node.size } },
      inode: { kind: 'inode', blk: ino, val: node },
      bitmap: { kind: 'dbmp', val: bmp }
    };
    var J = function (w) { return { kind: 'journal', val: w }; };
    if (mode === 'ordered') return [W.data, { kind: 'txb' }, J(W.inode), J(W.bitmap), { kind: 'txe' }, W.inode, W.bitmap, { kind: 'free' }];
    if (mode === 'data') return [{ kind: 'txb' }, J(W.data), J(W.inode), J(W.bitmap), { kind: 'txe' }, W.data, W.inode, W.bitmap, { kind: 'free' }];
    return (order || ['bitmap', 'inode', 'data']).map(function (k) { return W[k]; });
  };
  function applyW(img, w) {
    if (w.kind === 'data') img.data[w.blk] = clone(w.val);
    else if (w.kind === 'inode') img.inodes[w.blk] = clone(w.val);
    else if (w.kind === 'dbmp') img.dbmp = w.val.slice();
    else if (w.kind === 'txb') { img.journal = []; img.commit = null; img.open = true; }
    else if (w.kind === 'journal') img.journal.push(clone(w.val));
    else if (w.kind === 'txe') { img.commit = true; }
    else if (w.kind === 'free') { img.journal = []; img.commit = null; img.open = false; }
  }
  FS.crash = function (img, writes, k) { var x = clone(img); for (var i = 0; i < k && i < writes.length; i++) applyW(x, writes[i]); return x; };
  FS.recover = function (img) {
    var x = clone(img);
    if (x.commit) x.journal.forEach(function (w) { applyW(x, w); });
    x.journal = []; x.commit = null; x.open = false;
    return x;
  };
  FS.check = function (img, ino, expectSize) {
    var problems = [], refd = {};
    img.inodes.forEach(function (n, i) {
      if (!n.used) return;
      n.ptrs.forEach(function (p, j) {
        refd[p] = 1;
        if (!img.dbmp[p]) problems.push('inode ' + i + ' points to block ' + p + ', which the bitmap calls free');
        var d = img.data[p];
        if (!d || d.owner !== i || d.ver !== j + 1) problems.push('inode ' + i + ' block ' + p + ' holds garbage');
      });
    });
    img.dbmp.forEach(function (b, p) { if (b && !refd[p]) problems.push('block ' + p + ' is marked used but no inode points to it (leak)'); });
    return { consistent: problems.length === 0, problems: problems, updated: img.inodes[ino].size === expectSize };
  };
  OSL.fs = FS;

  if (typeof module !== 'undefined' && module.exports) module.exports = OSL;
  else root.OSL = OSL;
})(this);
