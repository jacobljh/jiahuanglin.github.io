# BIBLE: "Operating Systems, from first principles"

Series folder: `all_lessons/operating_systems/` (flat: lessons, `index.html`, `style.css`, `os_lab.js` side by side).
Kit: `tools/os_qa/`: `lessons.json` (the chain, exact seam text), `FACTS_os.md` (the only fact base), `checks/NN.js`
(one per lesson: prints every number the prose quotes), `proto/NN.js` (the architect's widget prototypes: start from
yours), `test_os_lab.js` (the toy's unit test), `build_index.js` (regenerates the index from lessons.json).
Gate: `node tools/consolidate/verify_track.js operating_systems tools/os_qa/lessons.json "Operating Systems, from first principles" NN`
Exemplars: `01_one_machine_two_programs.html` (an opening lesson) and `06_when_memory_runs_out.html` (a mid-chain lesson
that leans on the toy). Copy their skeleton, voice, density and widget code style.

## 0. The engine (verbatim; every lesson serves it)

**An operating system is a referee that hands out illusions (a private processor, a private memory, storage that
outlives the program), and each illusion is only as good as the hardware mechanism that makes it cheap and the rule
that makes it enforceable.**

Seed question: *How do many programs share one machine safely, each acting as if it had the machine to itself?*

The user's standing request: "apply linearized thinking, think from first principles, this is for educational
purpose." Concretely: every lesson exists because the previous one left exactly the problem it solves, and every
section inside a lesson is forced by the one before. No section may be a survey list. If a paragraph could be moved to
another lesson without breaking an argument, it is in the wrong place.

Audience: an engineer who can read a short program and knows functions, pointers and arrays. No assembly or kernel
background. English. Plain, concrete, derivation-first, numbers over adjectives.

## 1. Red lines (a lesson that breaks one is rejected)

1. **Facts only from `FACTS_os.md`, tag [V], or [~] with the item's hedge.** Respect "Do not claim" (§Z). A missing fact:
   read the primary source (man7.org, docs.kernel.org, kernel source, the paper, the OSTEP chapter), append it under
   `### Addenda (writer NN)` with tag, URL and a short quote, then use it. Never cite item codes in HTML.
2. **Every computed number comes from `checks/NN.js`**, which must run with `node tools/os_qa/checks/NN.js` from the
   repo root and print every number the prose, tables and takeaway quote. Toy numbers come from `os_lab.js` with the
   widget's exact settings and seeds. Do not round in a way that changes meaning.
3. **Deterministic widgets.** No `Math.random`, no `Date`. Seeds via `OSL.rng(seed)` (the seed is hashed and the first
   draw discarded). dom_probe runs every page twice and compares.
4. **Pronoun-neutral.** People are "they", "the authors", "the Linux developers". Never he/she.
5. **No LaTeX.** `<span class="math">T<sub>M</sub> + P<sub>miss</sub> · T<sub>D</sub></span>`, block formulas in
   `<p class="math block">`. Real symbols (·, ×, Σ, ≈, ≤, →).
6. **Toy honesty.** M-16 is tiny. When a toy result illustrates a real effect, say "illustrates". When the toy cannot
   show something honestly (§6 toy truths), say so and teach from the derivation or from the cited source.
7. **No working vocabulary in pages:** no TODO, FACTS, BIBLE, spec, writer, proto.
8. **Stay in your lane.** Do not re-teach what an existing track teaches (§7): one sentence and a link.
9. **No real private individuals.** Paths use `/home/user`. Named people only as authors of cited work.
10. **Machine rule.** Heavy checks only through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`, one
    per call, never in the background or in parallel. `node` on one check script or `verify_track.js` on one lesson is
    light.

## 2. Page skeleton (copy from lesson 01; the gate enforces it)

```
<!doctype html> … <title>NN · Short | Operating Systems, from first principles</title>
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="../../assets/theme.css" data-site-theme>
<script src="../../assets/theme.js" data-site-theme></script>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../index.html">Fundamentals</a><span class="crumb">/</span>
  <a class="crumb-link" href="index.html">Operating Systems</a><span class="crumb">/</span><span class="crumb">NN · Short</span>
  <span class="step-pill">lesson N / 18</span></div></header>
<main>
<h1>…</h1>
<p class="subtitle">two or three sentences: the problem and the answer</p>
<div class="callout source-note"><div class="label">The thesis, here</div>which illusion this lesson extends or defends, and the one mechanism that pays for it</div>
<div class="callout"><div class="label">Linear position</div>
  <div class="chain"><span><b>Forced by NN</b>{forcedBy}</span><span class="this"><b>This step</b>{thisStep}</span><span><b>Forces NN</b>{forces}</span></div></div>
<div class="callout"><div class="label">The plan</div>numbered moves (1)…(n)</div>
<h2>1 · …</h2> … 4–6 numbered sections
<div class="widget" id="wNN"> .title .hint .controls (label.inline + input + span.val) <canvas id="wNN-canvas">
  .readout (.metric > .k + .v) <details><summary>Show the core JS</summary><pre><code>…</code></pre></details></div>
<h2>Where this points next</h2> lands on lessons.json "forces" (the sentence appears in the paragraph)
<div class="callout ok"><div class="label">Takeaway</div>…</div>
<h2>Interview prompts</h2><ul class="prompt-list"> 6–8 <li>question <em>(§n — the answer in one line)</em></li></ul>
<div class="callout source-note"><div class="label">Sources</div>linked primary sources and cross-track links</div>
<footer class="lesson-nav"><a href="PREV">…</a><a class="next" href="NEXT">…</a></footer>
</main>
<script src="os_lab.js"></script>  <script> … </script>
```

- Chain text verbatim from lessons.json. Lesson 1: "Forced by" without a number, prev = `index.html`. Lesson 18: third
  span `<span><b>Closes</b>the track</span>`, next = `index.html`.
- Exactly one `.widget` with a canvas. The **first range slider must change a readout** between its min and max.
- Size 22–45 KB. Classes available: `callout`, `callout ok`, `callout bad`, `callout source-note`, `topic-grid` /
  `topic-card (.k .v .s)`, `chips/chip`, `math`, `math block`, tables, `pre code`. No page-level layout CSS.
- Widget code: ids `wNN-…`; `fit()` with devicePixelRatio; `css('--accent', fallback)` colour lookup (`--accent`,
  `--amber`, `--red`, `--green`, `--cyan`, `--text`, `--text-mute`); cache results per setting; recompute on `input`
  only if it takes < 50 ms, else on `change`. "Show the core JS" = the 10–30 lines that carry the idea, escaped.

## 3. The chain (lessons.json holds the exact seams)

| # | file | inherits → builds | toy parts |
|---|------|-------------------|-----------|
| 01 | 01_one_machine_two_programs | one program owns everything → two by convention, broken twice | run (bare) |
| 02 | 02_privilege_and_the_trap | need a referee → mode bit, traps, syscalls, timer | run (protected) |
| 03 | 03_the_process | must pause and resume → process, PCB, context switch, states | run (protected, switchCost) |
| 04 | 04_address_translation | same address, same byte → base/bounds, segments, pages, page table | inline translate; fragmentation sim |
| 05 | 05_multilevel_tables_and_the_tlb | tables huge and slow → radix tree, TLB, huge pages | radix, tlb |
| 06 | 06_when_memory_runs_out | promise more than exists → demand paging, replacement, thrashing | refString, replace, multiprog |
| 07 | 07_sharing_the_cpu | who runs next → metrics, FIFO/SJF/STCF/RR, MLFQ, stride/CFS/EEVDF | schedule |
| 08 | 08_threads_and_the_race | processes too heavy for overlap → threads, the lost update | run (preempt) |
| 09 | 09_locks_and_atomics | need indivisible RMW → xchg/CAS/faa, spin, ticket, futex | run (xchg, faa, sys 6/7) |
| 10 | 10_waiting_and_deadlock | spinning to wait → CV (Mesa), semaphores, bounded buffer, deadlock | run (sys 6/7) |
| 11 | 11_devices | waiting on hardware → device registers, polling vs interrupts, DMA, drivers | inline analytic model |
| 12 | 12_files_and_directories | blocks are not names → inode, block map, directories, fd | inline (block map arithmetic) |
| 13 | 13_the_page_cache | every read hits the device → page cache, write-back, mmap | pageCache |
| 14 | 14_crashes_and_journaling | half-written updates, lost writes → crash states, journal, fsync | fs |
| 15 | 15_fork_exec_pipes | programs must cooperate → fork (COW), exec, fds, pipes, shell | AddressSpace.fork; inline pipe |
| 16 | 16_many_cores | cores must agree → coherence, false sharing, shootdowns, per-core queues | inline coherence; schedule (cpus) |
| 17 | 17_virtual_machines_and_containers | tenants want a machine → trap-and-emulate, VT, nested paging, namespaces/cgroups | run (bare guest), radix |
| 18 | 18_capstone | everything → trace a pipeline end to end | all |

Why 18: three illusions each need their own block (processor 02–03 + 07; memory 04–06; durable storage 11–14); sharing
on purpose creates the concurrency block (08–10); composition (15) and scale (16–17) are what a working kernel still
lacks; 01 and 18 are the bookends. Merges tested and rejected: 04+05 (translation and its cost are two arguments, each a
full page), 12+13 (the page cache is the bridge from files to fsync and to mmap), 09+10 (locks and waiting are different
problems: exclusion vs ordering). The weakest seam is 14 → 15; its "forces" sentence is written to be honest about
that: once one program has everything it needs, the remaining problem is many programs.

## 4. Per-lesson specs

Each spec: job · sections (suggested) · widget (required idea; the first slider listed is the one dom_probe sweeps) ·
numbers the page quotes (re-run them in your check; the values below are what `proto/NN.js` printed on 2026-12-07) ·
facts to use (FACTS items) · cross-links.

### 01 · One machine, two programs (written; exemplar)
### 06 · When memory runs out (written; exemplar)

### 02 · Privilege, traps and system calls
- Job: give the referee powers the programs lack, and nothing more: the minimum hardware that makes lesson 01's
  failures impossible.
- Sections: (1) the three things lesson 01 needed, restated as hardware requirements; (2) a mode bit: user vs kernel;
  privileged instructions (device I/O, interrupt masking, changing the mode, loading the memory-check registers) trap
  in user mode; RISC-V U/S/M as a real example; (3) the only doors: traps (faults, illegal instructions), system calls
  (a deliberate trap with a number in a register; x86-64 `syscall`, number in rax, write = 1, getpid = 39), interrupts;
  the kernel's entry points are fixed at boot (a trap table) so a program can enter the kernel only where the kernel
  chose; (4) the timer: an interrupt every 1/HZ seconds that always enters the kernel; Linux HZ choices 100/250/300/1000,
  default 250; overhead = switch cost × HZ (with OSTEP's 1996 lmbench numbers: 6 µs × 1000 = 0.6%); (5) rerun lesson
  01's two failures in protected mode: B's stray store is killed with "address 64 outside its memory", the never-yield
  loop is preempted, B's `out` is killed as a privileged instruction; A prints 55 every time; (6) what a system call
  costs and why the vDSO exists (gettimeofday becomes a function call).
- Widget: lesson 01's machine with a **mode** select (bare / protected), a **timer quantum** slider (first slider,
  2–32 ticks; readouts kernel-tick share and A's share must change), and B's behaviour select (stray store / never
  yields / drives the device). Canvas: the same memory map + timeline as 01, with kernel ticks drawn in a third colour
  and kill events marked. Readouts: A prints, B's fate (with the kernel's reason string from `procs[1].why`), kernel
  ticks %, switches. **Important:** for the bare case reuse lesson 01's absolute-address programs (A at 64 must yield);
  for protected mode use base-relative versions (A's sum at its address 0). proto/02.js shows protected mode working;
  its bare rows are not the comparison to quote.
- Numbers: kernel-tick share in the toy at q = 4 vs 16 (proto: 81/401 vs 25/401 with B spinning) — say plainly the
  toy charges one tick per trap, so its overhead is wildly larger than a real kernel's, then give the HZ arithmetic:
  HZ 1000 × 6 µs = 0.6%, HZ 250 × 6 µs = 0.15%, and with "sub-microsecond" switches an order of magnitude less.
- Facts: A1, A2, A3, A4, A5, A6.

### 03 · The process
- Job: name what the kernel must save to pause a program between any two instructions, and show the process as the
  unit the referee keeps score with.
- Sections: (1) what "everything a running program is" means: registers, program counter, the memory it may use,
  open devices; (2) the process control block (Linux: `task_struct` pointing at an `mm_struct`); (3) the context
  switch: trap → save registers into the PCB → pick another → restore → return to user mode; its cost is pure
  overhead; (4) states: running, ready, blocked (and finished/zombie), with ps's letters R, S, D, Z; what moves a
  process between them (timer, system call that waits, wakeup, exit); (5) a sleeper woken by another process in the
  toy (`sys 2` / `sys 3`); (6) overhead as a function of quantum and switch cost.
- Widget: three processes (calc, waiter, waker; proto/03.js) under protected mode. **Quantum slider first** (2–16),
  switch-cost slider (0–4), and a replay scrubber. Canvas: one row per process showing its state over time (running /
  ready / blocked / done) plus a kernel row; below, the PCB table at the replay tick (state, pc, r0–r3).
  Readouts: user ticks, kernel ticks %, switches, the state of each process at the cursor.
- Numbers (proto): q 3/c 0 → 23 kernel ticks of 84 (27%); q 6/c 1 → 24 of 85 (28%); q 12/c 3 → 32 of 93 (34%);
  user work is always 61 ticks. calc prints 78, waiter prints 1. Teach the trend (overhead ∝ c / q), not the toy's level.
- Facts: A7, A8, A3. Cross-link: `../go/lessons/08_goroutines_scheduler.html` (user-level switching) as a forward
  aside, one sentence.

### 04 · Address translation and paging
- Job: give each process its own numbering of memory that it cannot escape, and arrive at paging by elimination.
- Sections: (1) the requirement: same virtual address in two processes → different physical bytes; every access
  checked; (2) base and bounds: one add and one compare per access (lesson 02's protected mode already did this);
  what it cannot do (share, grow, sparse address spaces); (3) segments: several base/bound pairs; external
  fragmentation (holes) demonstrated; (4) pages: fixed-size pieces, any page in any frame; the page table: VPN →
  (frame, present, writable, user); translate VA 0x5A on M-16 → VPN 5, offset 10 → frame 0 → PA 10; (5) protection
  bits catch writes to read-only pages; (6) the bill: a flat table is 2^20 × 4 B = 4 MiB per process for 32-bit
  (OSTEP's example) and 2^36 × 8 B = 512 GiB for 48-bit x86-64 (B1 geometry); and every access needs a table access.
- Widget: an address explorer on M-16. **Virtual-address slider first** (0–255); process select (A / B, two different
  page tables, some entries invalid or read-only); access select (read / write). Canvas: the VA bits split into VPN and
  offset, the page-table row lit, the arrow into the 8-frame physical memory, a fault banner when invalid or
  read-only. Second panel: the fragmentation race (same seeded request stream into variable segments vs 16-byte pages).
- Numbers: translations above; flat-table sizes; fragmentation (proto/04.js, 200 requests, seeds 1–5): segments fail
  35/42/18/32/27 times, of which 14/13/5/15/17 fail *with enough total free space* (external fragmentation); pages fail
  36/45/21/42/27 with about 7.5 bytes of internal waste per allocation. **Toy truth:** in 128 bytes with 4–40-byte
  requests, 16-byte pages waste so much to rounding that they fail about as often; teach that paging's win is that it
  never needs contiguity (no "failed with room"), that real pages (4 KiB) are small relative to real allocations, and
  that pages make sparse address spaces and demand paging possible.
- Facts: B1, B5. Cross-link: `../llm_serving/04_paged_attention.html` (the same idea applied to a KV cache), and
  `../cpp/lessons/02_memory_model.html` for the language view.

### 05 · Multi-level tables and the TLB
- Job: make translation small (only for mapped regions) and fast (a cache of translations).
- Sections: (1) the sparse address space: real processes map a few regions far apart; (2) the radix tree: split the
  VPN into 9-bit indexes; a table level exists only where something is mapped; x86-64: 512 entries × 8 B = 4 KiB per
  table, 4 levels, 48 bits; 5-level for 57 bits (B2); (3) the walk costs 4 extra memory references, so (4) the TLB:
  a small fully associative cache of VPN → frame; hit rate by access pattern; reach = entries × page size; ASIDs avoid
  flushing on every switch; (5) huge pages: one entry maps 2 MiB (PMD) or 1 GiB (PUD), raising reach; (6) TLB
  invalidation: invlpg vs full flush (B6), forward pointer to shootdowns in lesson 16.
- Widget: **TLB entries slider first** (8–128); access-pattern select (sequential / 4 KiB stride / random); page-size
  select (4 KiB / 2 MiB); span select (1 MiB / 256 MiB). Canvas: left, the radix tree for the illustrative process
  layout drawn level by level with table counts; right, TLB hit rate and memory references per access. Readouts: hit
  rate, references per access, TLB reach, page-table bytes vs flat.
- Numbers (proto/05.js, illustrative layout: 2 MiB code at 0x400000, 64 MiB heap, 8 MiB libraries near 0x7f0000000000,
  8 MiB stack under 0x7ffffffff000): tables per level 1, 3, 3, 42 = 196 KiB vs 512 GiB flat (0.23% of the 82 MiB
  mapped); toy two-level (2+2 bits) for pages 0, 1, 15: 12 bytes vs 16. TLB 64 entries LRU: sequential 99.90% hit
  (1.004 refs/access); 4 KiB stride 0% (5.0) with 4 KiB pages, 100% with 2 MiB; random over 256 MiB 0.11% (5.0) vs
  50.07% (2.5) with 2 MiB pages; reach 256 KiB vs 128 MiB. Say "illustrative layout, not a measured process", and that
  real walks often hit in data caches and page-walk caches, so "references" are not all trips to DRAM.
- Facts: B1, B2, B3, B4, B6.

### 07 · Sharing the CPU
- Job: decide who runs next and for how long, by first deciding what "good" means.
- Sections: (1) two metrics, turnaround and response time; (2) FIFO and the convoy effect (100, 10, 10 → average
  turnaround 110), SJF (50), late arrivals break SJF (103.3) and STCF fixes it (50); (3) round robin: response 1 vs 5
  for three 5-tick jobs at q = 1 vs 5, turnaround 14 vs 10: the trade; the quantum vs switch cost (lesson 03);
  (4) MLFQ: learn from behaviour; rules 1–5 (D1); an interactive job beside a batch job: response 2 and turnaround 175
  under MLFQ vs 200 / 372 under FIFO; the gaming fix (allotment accounting) and the boost; (5) fairness instead:
  stride scheduling (exactly 100/50/250 ticks by t = 400 for 100/50/250 tickets) vs lottery (107/39/254, seed 3); CFS
  virtual runtime (D3) and EEVDF's lag and virtual deadline (D4), quoted, not re-derived in kernel detail.
- Widget: policy select, **quantum slider first** (1–20), workload select (convoy / late arrivals / interactive + batch /
  tickets). Canvas: a Gantt chart per job with arrival ticks and I/O gaps; readouts: average turnaround, average
  response, switches, per-job CPU share for the tickets workload.
- Numbers: all from proto/07.js (they match OSTEP's worked examples: re-run).
- Facts: D1, D2, D3, D4. Cross-link: `../go/lessons/08_goroutines_scheduler.html` (a user-level scheduler).

### 08 · Threads and the race
- Job: give a program cheap concurrency inside one address space, and meet the bug that comes with it.
- Sections: (1) why a process cannot overlap its own I/O and compute without help; several processes share nothing;
  (2) a thread: its own registers and stack, shared everything else; creation and switching skip the address-space
  work (no page-table switch, no TLB flush); (3) count = count + 1 is three instructions; the toy shows lost updates;
  (4) the window: a switch between the load and the store loses an update; which interleavings are bad; (5)
  probability vs certainty: the bug's frequency depends on preemption granularity, and "it passed the test" means
  nothing; Lu et al.'s study (E6) as evidence of how common such bugs are; (6) the requirement: the read-modify-write
  must be indivisible; why disabling interrupts fails on several cores and in user mode; Peterson's algorithm named
  (E2) and why ordinary loads and stores are reordered by modern hardware (link cpp 18 for memory order).
- Widget: **iterations-per-thread slider first** (10–200), preemption-granularity slider (maxRun 1–100), seed
  stepper button; canvas: an interleaving strip of the first 60 instructions (which thread ran each) with the harmful
  switches marked, and a histogram of the final count over seeds 1–40. Readouts: final count, lost updates, runs with
  a lost update.
- Numbers (proto/08.js, 40 seeds): N 50, maxRun 5: 40/40 runs lose updates, mean 32.4 lost; N 10, maxRun 100: 12/40.
- Facts: E2, E6. Cross-links: `../cpp/lessons/17_concurrency_threads.html` (the C++ data race),
  `../rust/lessons/16_send_sync.html` (a type system that rejects the race), `../go/lessons/08_goroutines_scheduler.html`.

### 09 · Locks and atomic instructions
- Job: get one indivisible read-modify-write from the hardware and build locks from it; then stop wasting the CPU.
- Sections: (1) the primitives: exchange (test-and-set), compare-and-swap, fetch-and-add, LL/SC (E2); (2) a spinlock
  from `xchg`; correctness argument; (3) cost: spinning burns ticks (toy: 309 ticks unlocked but wrong vs 1,053–1,283
  locked and right, three threads × 20); (4) fairness: the ticket lock from fetch-and-add serves in order; (5) spin or
  sleep: a sleeping lock without an atomic check loses wakeups (toy: "naive" run ends with a thread asleep forever);
  the futex's compare-and-block (E1) fixes it and costs no system call when uncontended; (6) Mars Pathfinder (E7) as
  the priority-inversion cautionary tale, kept to the account's facts.
- Widget: lock select (none / spinlock / ticket / naive sleep / futex), **preemption-granularity slider first**
  (maxRun 2–30), threads (2–4). Canvas: per-thread timeline coloured by useful / spinning / asleep / in kernel; final
  count vs expected. Readouts: count, ticks, % of ticks spinning, system calls, "a thread sleeps forever" flag.
- Numbers (proto/09.js, 3 threads × 20, seed 7): none → 33 of 60; spin → 60, 1,283 / 1,053 ticks (maxRun 5 / 20);
  ticket → 60, 1,668 / 1,824; futex → 60, 142 / 114 syscalls; naive at maxRun 20 → 51 of 60 with one thread asleep
  forever. Re-run in your check; quote the exact seeds.
- Facts: E1, E2, E7, E8 (cache line, forward to 16). Cross-link: `../cpp/lessons/18_concurrency_atomics.html`.

### 10 · Condition variables, semaphores, deadlock
- Job: let a thread wait for a condition without spinning, and avoid waiting forever.
- Sections: (1) waiting for a condition, not a lock: the bounded buffer; (2) the condition variable: wait releases the
  lock and sleeps atomically; signal is a hint (Mesa semantics, E3), so recheck in a `while`; the toy shows `if` lets
  the count go negative in 48/50 runs, `while` in 0/50; (3) semaphores (E4): a counter with wait/post; the bounded
  buffer with two semaphores and a mutex; (4) deadlock: the four conditions (E5); two threads taking two locks in
  opposite orders deadlock in 50/50 toy runs (10 iterations each), one global order makes it 0/50; (5) which condition
  to break and what each costs (ordering is the usual answer; Lu et al.'s 31 deadlock bugs of 105, E6).
- Widget: scenario select (bounded buffer / two locks), **first slider: preemption granularity** (maxRun 2–30),
  toggles (if vs while; opposite vs same lock order); canvas: per-thread state timeline with sleeps and wakeups; a
  wait-for graph drawn when deadlocked. Readouts: items produced/consumed, minimum count reached, deadlocked runs out
  of 50.
- Numbers: proto/10.js (rerun; consider 3 iterations per thread so the opposite-order case deadlocks in some runs, not
  all, and quote the rate the check prints).
- Facts: E3, E4, E5, E6. Cross-link: `../cpp/lessons/17_concurrency_threads.html` §5 (deadlock and lock ordering in C++).

### 11 · Devices: interrupts, DMA, drivers
- Job: let hardware report completion, and keep the CPU out of the data path.
- Sections: (1) a device is registers (status, command, data) reached by special instructions or memory-mapped
  addresses; (2) polling: simple, wastes the CPU while the device is slow, adds up to one period of latency; (3)
  interrupts: the device raises a line, the CPU traps (lesson 02's door); cost per event; the crossover; receive
  livelock at high rates (F1); hybrids: NAPI (F2) interrupts then polls with a budget; (4) DMA: the device copies the
  data and interrupts once; (5) drivers: one interface over many devices, and most kernel code is drivers; (6) disks
  as the slowest device: OSTEP's Cheetah/Barracuda arithmetic (F4) — 6 ms and 13.2 ms per random 4 KB read, 0.66 and
  0.31 MB/s random vs 125/105 MB/s sequential; raw flash (F5); io_uring's shared rings (F3) as the modern interface.
- Widget: an analytic model, deterministic. **Event-rate slider first** (log scale, 10² to 3·10⁵ events/s), interrupt
  cost, poll period, budget; canvas: CPU fraction vs event rate for interrupts, polling and the hybrid (the current
  rate marked), with the livelock line at 1/(work + irq). Readouts: each mode's CPU %, latency, the crossover rate.
- Numbers (proto/11.js with work 2 µs, irq 5 µs, poll every 50 µs costing 0.5 µs, budget 64 — **these parameters are
  illustrative assumptions, label them so**): crossover 2,000 events/s; livelock at 142,857 events/s; at 10⁵/s:
  interrupts 70%, polling 21%. The hybrid formula in the proto is rough: write a clean model (one interrupt per batch
  of up to `budget` events, polling while events are pending) and check it.
- Facts: F1, F2, F3, F4, F5.

### 12 · Files and directories
- Job: turn numbered blocks into named, growable, persistent things.
- Sections: (1) what a program wants: a name, a byte sequence that grows, permissions, survival; (2) the inode: the
  1974 Unix i-number / i-node (G1); size, owner, permissions, block pointers; (3) the block map: 12 direct, then
  single, double, triple indirect (G2): files up to 48 KiB need no metadata blocks; a 1 GiB file needs 257 indirect
  blocks and up to 3 reads to find a block; the map can address 1,074,791,436 blocks (about 4 TiB at 4 KiB) — and say
  ext4 uses extents by default, so this is not ext4's limit; (4) directories are files mapping names to i-numbers;
  hard links copy the i-number and bump a link count (G1); (5) path lookup: reading /home/user/notes/os.txt cold costs
  about 8 block reads; (6) file descriptors: open walks the path once and returns a small integer; the per-process fd
  table → open-file table (offset) → inode; why fork shares offsets (forward to 15).
- Widget: **file-size slider first** (log, 1 KiB to 10 GiB); block size select (1 KiB / 4 KiB). Canvas: the inode's 15
  pointer slots with direct / single / double / triple trees drawn to scale (counts), the path-lookup chain as a row of
  block reads. Readouts: data blocks, metadata blocks, reads to locate the last block, overhead %.
- Numbers: proto/12.js. Facts: G1, G2, H3 (fd inheritance, forward).

### 13 · The page cache and mmap
- Job: make repeated file access cost memory, not disk, using the frames lesson 06 already manages.
- Sections: (1) the device costs from 11 vs memory: a cache is forced; (2) the page cache: file blocks in spare frames,
  LRU-ish eviction shared with process pages (lesson 06's machinery, same frames); (3) reads: hit rate vs cache size on
  a skewed workload (toy: 16% at 1 frame, 58.5% at 4, 81.5% at 8, 87.3% at 16); (4) writes: write-through (120 disk
  writes) vs write-back (25 at 8 frames) and what write-back risks: dirty blocks in memory (up to 7 at once); Linux
  flushes data dirty for 30 s, waking every 5 s (G3); fsync forces it (G4, forward to 14); (5) mmap (G9): map the same
  cached frames into a process's page table; a page fault fills it; MAP_SHARED vs MAP_PRIVATE (copy-on-write); one
  copy of a file in memory for every process that maps it; (6) what the cache does not promise: durability.
- Widget: **cache-frames slider first** (1–16), mode select (write-through / write-back), flush-interval select (none,
  every 50, fsync every 100). Canvas: hit-rate curve vs frames with the point; a time strip of dirty-block count (the
  data at risk if power fails at that moment). Readouts: hit %, disk reads, disk writes, max dirty.
- Numbers: proto/13.js (workload seed 5, 400 ops, 80% to 4 hot blocks of 32, 30% writes).
- Facts: G3, G4, G9, C6. Cross-link: `../system_design/case_26_kafka_fast.html` (zero-copy from the page cache).

### 14 · Crashes, journaling, fsync
- Job: make multi-block updates all-or-nothing across a crash, and give programs a way to know data is safe.
- Sections: (1) one append = three block writes (data, bitmap, inode); the disk may reorder them; (2) crash states: of
  the 24 (order, crash point) cases, 10 leave the file system inconsistent (garbage pointer, leak); fsck can repair
  structure but not lost data; (3) the journal: write the intended blocks to a log, write one commit block, then
  checkpoint; recovery replays committed transactions and discards the rest; the toy: consistent after a crash at
  every point; (4) what to journal: data=journal (8 block writes per append in the toy), ordered (7; ext4's default,
  G5; commit every 5 s), writeback (and its stale-data hazard, G5); (5) fsync (G4): the program's only durability
  signal, including the directory caveat; rename's atomicity (G8) and the write-temp, fsync, rename pattern;
  (6) when the contract breaks: PostgreSQL's fsyncgate (G6), Pillai et al.'s 60 vulnerabilities in 11 systems (G7).
- Widget: journaling mode select (none / ordered / data), write-order select (for none: the 6 orders), **crash-point
  slider first** (0 to number of writes); canvas: the disk image (bitmap, inodes, data blocks, journal) after the crash
  and after recovery, problems listed in red. Readouts: consistent?, update survived?, block writes per append.
- Numbers: proto/14.js. Facts: G4, G5, G6, G7, G8. Cross-link: `../data_intensive_systems/lessons/03_storage_engines_logs_btrees.html`
  (the database's own write-ahead log on top of fsync).

### 15 · fork, exec, pipes and the shell
- Job: let programs create and wire other programs, with four system calls.
- Sections: (1) creating a process: fork copies the caller; why copying is cheap: copy-on-write (H1; the toy: 12
  resident pages, child writes 1 before exec → 1 frame copied instead of 12); (2) exec replaces the program (H4) and
  keeps file descriptors open (H4); (3) wait and exit, zombies (A7's Z); (4) pipes: a kernel bounded buffer (lesson
  10) behind two descriptors (H3); capacity 65,536 bytes, writes ≤ PIPE_BUF = 4096 atomic (H2); a fast writer blocks
  (toy model: writer 4 KiB/tick, reader 1 KiB/tick → writer blocked 74% of ticks); (5) the shell: read a line, fork,
  in the child rearrange fds 0/1 (dup2) and exec, in the parent wait; `a | b` is two forks and one pipe; (6) why the
  split into fork + exec is useful (the child can set up fds before exec) and its cost for big processes (one sentence;
  posix_spawn exists).
- Widget: **"pages the child writes before exec" slider first** (0–12), resident pages slider, mode (eager copy / COW);
  canvas: parent and child page tables pointing at shared frames, COW copies in red; a second panel: a pipe buffer
  filling and draining with writer-blocked ticks. Readouts: frames copied, frames shared, writer blocked %.
- Numbers: proto/15.js. Facts: H1, H2, H3, H4, A7.

### 16 · Many cores
- Job: keep cores' private caches consistent and keep the kernel's own structures from serialising them.
- Sections: (1) each core caches lines (64 bytes on x86-64 Linux builds, E8); a write must invalidate other copies;
  an invalidation protocol in one paragraph (owned by one writer or shared by readers); (2) the cost made visible:
  4 cores × 1,000 increments on one shared word → 3,999 line transfers; separate words in one line (false sharing)
  → also 3,999; padded to separate lines → 0; (3) locks under contention: the spinlock from 09 bounces its line;
  (4) TLB shootdowns: changing a page table on one core requires interrupting the others (B6); (5) scheduling: a
  global queue moves jobs between cores and loses their warm caches; per-core queues keep affinity (D5) but go idle;
  stealing balances (toy: 2 cores, migrate cost 5: makespan 597 global, 433 per-core, 390 per-core + steal); (6)
  Amdahl: speed-up 1 / ((1 − p) + p/n): p = 0.95 gives 3.48 / 9.14 / 15.42 on 4/16/64 cores, limit 20.
- Widget: scenario select (shared counter / false sharing / padded / scheduling), **cores slider first** (1–8),
  migrate-cost slider; canvas: per-line ownership ping-pong over time (or a per-core Gantt for scheduling).
  Readouts: line transfers, transfers per increment, makespan, utilisation.
- Numbers: proto/16.js. Facts: E8, B6, D5, D3/D4 (per-CPU run queues only if an addendum verifies the doc sentence).
  Cross-links: `../cpp/lessons/08_data_layout_cache.html` (cache lines), `../cpp/lessons/17_concurrency_threads.html` §6
  (false sharing in C++), `../gpu_kernels/02_memory_hierarchy.html`.

### 17 · Virtual machines and containers
- Job: give a tenant a whole machine (or its view) on shared hardware.
- Sections: (1) two answers to "a machine of my own": virtualise the hardware (a VM runs its own kernel) or virtualise
  the kernel's view (a container); (2) trap-and-emulate: run the guest kernel in user mode; its privileged
  instructions trap to the hypervisor, which emulates them; the condition (I1): every sensitive instruction must be
  privileged; x86 had seventeen that were not (Robin and Irvine); binary translation (I2) and then hardware support;
  the toy: a guest kernel loop in which 33% of instructions are privileged — the overhead model 1 + s·T;
  (3) memory: guest page tables over guest-physical memory, nested paging; the 2D walk nm + n + m = 24 references for
  4 + 4 levels (I3), 1.24 refs per access at a 99% TLB hit rate vs 1.04 native; huge pages help (B3); (4) containers:
  one kernel, namespaces for what a process can see (I4, eight types), cgroups for how much it may use (I5); cite
  kubernetes lesson 01 for the practical side, do not re-teach; (5) the middle: microVMs (Firecracker, I6: under
  125 ms to application code, under 5 MB overhead, up to 150 per second per host); (6) what each isolates and what a
  kernel bug means for each (one paragraph; the security track will go further).
- Widget: **guest page-table levels slider first** (1–5), host levels slider (0 = no nesting, 1–5), TLB hit-rate
  slider, sensitive-fraction and trap-cost sliders. Canvas: the 2D walk grid (guest levels × host levels, each cell a
  reference) and the slowdown bar. Readouts: references per TLB miss, refs per access, trap-and-emulate slowdown.
- Numbers: proto/17.js. Facts: I1, I2, I3, I4, I5, I6, B3. Cross-link: `../kubernetes/lessons/01_the_container.html`
  (namespaces and cgroups in practice).

### 18 · Capstone: running a program
- Job: one end-to-end trace that uses every lesson, with every tick accounted for.
- Sections (suggested): (1) the command: `producer | consumer` typed at the shell; (2) fork twice and COW (15);
  (3) exec and demand paging (06): first-touch faults; (4) the TLB (05); (5) the pipe as a bounded buffer with futex
  waits under a timer (02, 03, 09, 10); (6) reading the program file through the page cache (13) and writing output
  durably (14); (7) the ledger: user ticks vs kernel ticks vs waiting, and a table "lesson → what it contributed
  here"; (8) what changes inside a VM or container (17) and on several cores (16).
- Widget: a stepper through the phases (fork → exec → run → exit) with a ledger; **first slider: the pipe's buffer
  slots** (1–4) or the timer quantum, so readouts change; canvas: a timeline with one lane per process plus kernel,
  annotated with faults, syscalls, switches.
- Numbers (proto/18.js, composition works): two forks + one stack write each → 2 COW copies, 0 free frames of 8;
  demand faults 4 + 4; pipeline (2-slot buffer, quantum 5, switch cost 1): 6 items, 198 ticks, 136 user / 62 kernel,
  15 syscalls, 23 switches; program file read twice: 4 disk reads, 4 hits. The capstone writer builds the final widget
  and check from this composition; written after review, with the change list from reviewers.
- Facts: as used by the lessons it revisits.

## 5. Constants (napkin values; all from FACTS, say "about" or attribute them)

| what | value | source |
|---|---|---|
| memory access (textbook) | ~100 ns | C1 (OSTEP assumption) |
| disk access (textbook) | ~10 ms | C1 |
| random 4 KB read, 15K RPM / 7.2K RPM drive (2009 datasheets) | ~6 ms / ~13.2 ms | F4 |
| raw flash read SLC / MLC / TLC | 25 / 50 / ~75 µs | F5 |
| syscall / context switch (1996, Linux 1.3.37, 200 MHz P6) | ~4 µs / ~6 µs; "sub-microsecond" today | A3 |
| Linux HZ | 100, 250 (default), 300, 1000 | A4 |
| x86-64 page / table | 4 KiB pages, 512 × 8 B entries per table, 4 levels, 48-bit VA | B1, B2 |
| huge pages | 2 MiB (PMD), 1 GiB (PUD) | B1, B3 |
| cache line (x86-64 Linux build) | 64 B | E8 |
| pipe capacity / PIPE_BUF | 65,536 B / 4,096 B | H2 |
| dirty writeback | expire 30 s, flusher every 5 s | G3 |
| ext4 journal commit | 5 s | G5 |

## 6. os_lab.js: the shared toy (do not edit; implement extras inline in your page)

`<script src="os_lab.js"></script>` exposes `OSL`; in node `require('../../../all_lessons/operating_systems/os_lab.js')`.
The machine M-16: 4 registers, 128 bytes (8 frames × 16 B), 16-page virtual address spaces, one tick per instruction.

- `OSL.rng(seed)` → generator in [0,1) (hashed seed, first draw discarded); `OSL.randint(r, n)`; `OSL.hash(n)`.
- `OSL.asm(src)` → `{code, labels}`. Instructions: `li mov ld st add addi sub jz jnz jmp sys halt nop` (ordinary),
  `out cli sti` (privileged), `xchg faa` (atomic). Operands: `r0..r3`, numbers, `[n]`, `[rN]`, `[rN+n]`, labels.
- `OSL.run(cfg)`: `cfg.procs [{name, src|code, base, bound}]`, `mode 'bare'|'protected'`, `quantum`, `preempt {seed,
  maxRun}` (random preemption, for races), `switchCost`, `maxTicks`, `memSize`, `init {addr: value}`, `owners: true`
  (attribute writes to owners in bare mode). Syscalls: `sys 0` yield, `1` exit, `2` sleep on channel r3, `3` wake
  channel r3, `4` print r0, `5` getpid → r0, `6` futex wait (sleep on address r2 only if mem[r2] == r1, atomically),
  `7` futex wake (address r2). Returns `{ticks, mem, out[{t,pid,v}], trace[{t,pid,pc,op,kind:'exec'|'trap'|'switch'
  |'kill', why, pa, write}], stats{user, kernel, idle, switches, traps, syscalls, deadlock, writes[{t,pid,pa,v,own}]},
  procs[{name,state,regs,pc,executed,killed,why}]}`. In protected mode each trap/syscall costs one kernel tick (a toy
  exaggeration: say so when quoting overhead).
- `new OSL.FramePool(n)`; `new OSL.AddressSpace(pool, name)`: `.map(vpn, {write})`, `.access(vpn, write)` →
  `{kind:'hit'|'demand'|'cow'|'segv'|'prot'|'oom'}`, `.fork(name)` (COW), `.resident()`, `.counts`.
- `OSL.radix(levelBits, pageBits, pteBytes, regions)` → `{tables[], tableBytes[], bytes, flatBytes, walkRefs, vaBits}`.
- `OSL.tlb(vpns, {entries, policy:'lru'|'fifo'|'random', seed})` → `{hits, misses, hitRate}`.
- `OSL.refString({pages, length, pattern:'phases'|'loop'|'uniform', wss, phaseLen, pLocal, seed})`.
- `OSL.replace(refs, frames, policy, seed)` policy `'opt'|'lru'|'clock'|'fifo'|'random'` → `{faults, hits, cold,
  steps[{ref, hit, evicted, frames}]}`.
- `OSL.multiprog({n, frames, pages, wss, phaseLen, pLocal, faultCost, ioEvery, ioCost, quantum, horizon, seed})` →
  `{util, faults, faultRate, refs, diskBusy}` (8 ms for the 8-process sweep).
- `OSL.schedule(jobs, {policy:'fifo'|'sjf'|'stcf'|'rr'|'mlfq'|'stride'|'lottery', quantum, levels, boost, switchCost,
  seed, cpus, migrateCost, percore, steal, horizon})`, jobs `[{id, arrive, bursts:[cpu, io, cpu…], tickets}]` →
  `{jobs[{id, arrive, firstRun, finish, turnaround, response, cpuTime, level}], segs[{cpu,t0,t1,id}] (id −1 = switch
  or migration overhead), util, switches, makespan, avgTurnaround, avgResponse}`.
- `OSL.pageCache(ops, {frames, mode:'through'|'back', flushEvery})`, ops `[{op:'read'|'write'|'fsync', blk}]` →
  `{hits, diskReads, diskWrites, dirtyMax, dirtyAt[]}`.
- `OSL.fs`: `mkfs(nInodes, nData)` (inode 1 holds one block), `planAppend(img, ino, 'none'|'ordered'|'data', order)` →
  writes, `crash(img, writes, k)`, `recover(img)`, `check(img, ino, expectSize)` → `{consistent, problems[], updated}`.

Toy truths (re-run before quoting):
- Belady's anomaly reproduces exactly (FIFO 9 → 10); clock shows it too on that string.
- Phases workload miss rates (~8–20%) are far above any real program's; quote shapes (knees, ratios), not levels.
- Fragmentation (lesson 04): in 128 bytes, pages fail about as often as segments; see the 04 spec for how to teach it.
- Protected-mode overhead in the toy is one tick per trap, so kernel shares of 15–50% are artefacts; real overhead is
  the HZ × switch-cost arithmetic.
- With a fixed timer quantum the race may never appear (the switch lands at the same instruction every time): use
  `preempt` for races and say why.
- The opposite-lock-order deadlock happens in 50/50 runs at 10 iterations; fewer iterations give a rate.

## 7. Overlap: cite, don't re-teach

| existing lesson | what it already teaches | this track |
|---|---|---|
| `../cpp/lessons/02_memory_model.html` | objects, stack and heap from the language side | 01, 04 link once |
| `../cpp/lessons/08_data_layout_cache.html` | cache lines, the memory hierarchy | 16 cites for the line; teaches coherence only |
| `../cpp/lessons/17_concurrency_threads.html` | data races, mutex, deadlock ordering, false sharing in C++ | 08, 10, 16 link; teach from the machine side |
| `../cpp/lessons/18_concurrency_atomics.html` | atomics and memory orderings | 08, 09 link; one paragraph on reordering, no orderings taxonomy |
| `../rust/lessons/16_send_sync.html` | the type system rejecting races | 08 link |
| `../kubernetes/lessons/01_the_container.html` | namespaces and cgroups in practice | 17 cites; teaches only the kernel view and the VM contrast |
| `../gpu_kernels/02_memory_hierarchy.html` | GPU memory hierarchy | 16 optional link |
| `../data_intensive_systems/lessons/03_storage_engines_logs_btrees.html` | WAL and fsync from the database side | 14 links forward |
| `../llm_serving/04_paged_attention.html` | paging applied to a KV cache | 04 and 06 link |
| `../go/lessons/08_goroutines_scheduler.html` | user-level scheduling | 03, 07, 08 aside |
| `../system_design/case_26_kafka_fast.html` | page cache and zero-copy in Kafka | 13 link |

Networking and Security tracks are being written in parallel: link to them only once the coordinator wires final
titles; a sentence like "the networking track picks this up" without a link is fine.

## 8. Done means

`verify_track.js … NN` passes except broken links to unwritten siblings; `node tools/os_qa/checks/NN.js` prints every
quoted number and the page agrees; the page reads as one argument top to bottom; the last paragraph contains the next
lesson's "Forced by" sentence.
