# Architect brief: phase 6, three systems tracks (2026-12-07)

Repo root: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. All paths are relative to it.

The user asked for three new **English** tech tracks to fill a gap: "Operating systems from first principles and
networking: the systems path jumps straight to distributed systems. Security and cryptography: there's no track on it
at all." Standing request for every track: **"apply linearized thinking, think from first principles, this is for
educational purpose."** Each is one forced chain: every lesson exists because the previous one leaves exactly the problem
it solves, and every section inside a lesson is forced by the one before.

You are the **architect of one of the three tracks** (your launch prompt says which). You design the track, gather its
facts, build its kit, and write **two exemplar lessons** plus the track index. **Then you stop.** The coordinator reviews
your design and launches writers and reviewers. Do not launch writers. Do not spawn any agents at all.

No Skill applies; ignore skill reminders. Your first action is a Read.

## 0. House rules (strict)

- **Machine rule (this Mac has 16 GB of RAM; parallel heavy jobs have crashed it):** heavy checks only through
  `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call, never in the
  background, never with `&`, never in parallel. `node` on one script and `verify_track.js` on one track are light.
- No http.server, no browser, no git commits, no spawning agents. Two other architects work in parallel on the other
  tracks: touch only your own track folder and kit. Do not edit `all_lessons/index.html`, the EPUB files, other tracks
  or shared assets; list what you want there in your report.
- Pronoun-neutral prose ("they", "the authors"). No LaTeX (plain text / Unicode / `<sub>` math as the existing tracks
  do). Widgets deterministic: no `Math.random`, no `Date`; a seeded PRNG whose seed is **hashed** (consecutive small seeds
  fed straight into an LCG give nearly identical first draws: hash the seed and discard the first output).
- No TODO / FACTS / BIBLE words in pages. You cannot write report files: put the report in your final reply.
- Facts: every named system, paper, RFC, CVE, date, benchmark or number about a real system goes in your FACTS file with
  a primary source (RFC, man page, kernel docs, paper, vendor doc) and a short quote, tagged [V] verified / [~] partly /
  COULD NOT VERIFY. Pages use only [V] items. Textbook mechanisms derived on the page (a page-table walk, AIMD, RSA with
  toy numbers) need no FACTS entry; numbers the page computes are produced by a check script. You may use WebSearch and
  WebFetch for primary sources (no user data in requests).

## 1. Copy the newest English forced-chain kit

Read end to end before designing: `tools/moe_qa/` (lessons.json, BIBLE_moe.md, WRITER_BRIEF.md, FACTS_moe.md,
checks/01.js, verify_moe.js) and the matching track `all_lessons/moe/` (01 exemplar, index.html, style.css,
moe_lab.js). Then skim `all_lessons/llm_serving/` (index + lesson 01) and `tools/consolidate/verify_track.js` (the
generic gate: `node tools/consolidate/verify_track.js <dir> <lessons.json> "<Title>" [NN]`).

Your kit mirrors moe's: lessons.json (a list of {file, short, forcedBy, thisStep, forces}; files 1-based
`01_slug.html`), `BIBLE_<x>.md` (engine, red lines, page skeleton, per-lesson specs with widget, constants, the shared
toy), `WRITER_BRIEF.md` (adapt moe's; keep the machine rule and "do not spawn sub-agents"), `REVIEW_BRIEF.md`
(independent recompute of every number with the reviewer's own script, seam check, fact check against FACTS, red lines),
`FACTS_<x>.md`, `checks/NN.js` for your exemplars. Track folder flat like moe: `all_lessons/<dir>/NN_*.html`,
`index.html`, `style.css` (copy moe's, pick a new accent), optional shared toy JS that writers must not edit.

**The site was redesigned today.** A shared layer (assets/lib.css via assets/theme.css) styles every page. Keep moe's
markup; do not add page-level layout or typography CSS. Breadcrumb exactly as moe/llm_serving lessons:
`Fundamentals / <Display name> / NN · Short`, step pill `lesson N / TOTAL`.

## 2. The three tracks

Size: 14–20 lessons each, decided by the chain (say why in the report). Each ends with a capstone that uses the whole
chain on one realistic case. Each needs a **shared toy** that most widgets reuse, so the reader keeps one mental model.

### A. Operating Systems · dir `operating_systems` · kit `tools/os_qa/`
Question: how do many programs share one machine safely, each acting as if it had the machine to itself?
Engine draft (improve the wording, keep the logic): **the OS is a referee that hands out illusions** (a private CPU, a
private memory, a durable file) **and the hardware mechanisms that make each illusion cheap and enforceable.**
Chain draft (test every seam; reorder, merge, cut): one program on bare metal → a second program needs protection
(privilege modes, traps, system calls) → the process → address translation and paging → page tables get big
(multi-level, TLB) → memory runs out (page faults, demand paging, replacement) → sharing the CPU (scheduling: RR, MLFQ,
fair share) → threads and the race → locks and atomics → waiting (condition variables, semaphores) and deadlock →
devices (interrupts, DMA, drivers) → files (the abstraction, inodes, directories) → crashes (journaling, fsync) → the
page cache, mmap → processes talking (fork/exec, pipes, the shell) → many cores (cache coherence, false sharing,
multicore scheduling) → virtual machines and containers → capstone (what happens when you run a program).
Toy candidate: a tiny simulated machine (a few pages of memory, a ready queue, a disk) shared by the widgets.
Overlap to audit (cite, don't re-teach): `all_lessons/cpp*` (memory from the machine up), `rust`, `kubernetes`
(cgroups/namespaces), `gpu_kernels` (memory hierarchy), `data_intensive_systems` (storage engines).

### B. Computer Networking · dir `networking` · kit `tools/net_qa/`
Question: how do two programs on different machines exchange bytes reliably and fast over a shared network that loses,
reorders and delays packets?
Engine draft: **every layer turns an unreliable, shared thing below into a more useful promise above, and every promise
costs latency.**
Chain draft: one wire (bandwidth vs latency, the bandwidth-delay product) → framing and bit errors (checksums, CRC) →
sharing a link (Ethernet, MAC addresses, switches) → many networks (IP, addresses, routers, longest-prefix match) →
routing (distance-vector, link-state, BGP and policy) → packets are lost (the end-to-end argument, UDP) → reliable
delivery (stop-and-wait, sliding windows) → TCP (handshake, sequence numbers, retransmission timers) → flow control →
congestion control (AIMD, slow start, fairness) → queues and bufferbloat, modern congestion control → names (DNS) →
running out of addresses (NAT, IPv6) → the web's transport (HTTP/1.1 → 2 → 3, head-of-line blocking, QUIC) → latency
at scale (CDNs, tail latency) → capstone (what happens when you load a page). TLS belongs to the security track: cite it
forward, don't teach it.
Toy candidate: a packet-level simulator (a link with rate, delay, queue and loss) reused from ARQ to congestion
control.
Overlap: `system_design`, `distributed_systems`, `kubernetes` (service networking), `llm_serving` (if any).

### C. Security and Cryptography · dir `security` · kit `tools/sec_qa/`
Question: what does it mean for a system to be secure, and how do the building blocks (cryptography, isolation, careful
code) actually deliver it?
Engine draft: **security is always relative to a threat model (who attacks, what they can do, what you protect);
cryptography turns protecting lots of data into protecting a small key; isolation and least privilege limit what any
one failure can reach.**
Chain draft: threat models (confidentiality, integrity, availability; attacker capabilities) → passwords (hashing,
salts, slow hashes, the brute-force arithmetic) → secrecy with a shared key (one-time pad, block ciphers, modes, why ECB
leaks) → integrity (hash functions, MACs) → authenticated encryption and nonces → agreeing on a key in public
(Diffie–Hellman) → public-key encryption and signatures (RSA with toy numbers) → whose key is it (certificates, PKI)
→ TLS 1.3 → memory-unsafe code (buffer overflows, use-after-free, at the conceptual level) → mitigations (ASLR, NX,
canaries, CFI, memory-safe languages) → the web (same-origin, XSS, CSRF, injection) → access control, least privilege,
sandboxing → side channels (timing, Spectre at the conceptual level) → people (phishing, MFA, passkeys) → end-to-end
encryption and forward secrecy → capstone (threat-model one realistic system end to end).
Toy candidate: a toy cipher / toy group lab with small numbers, plus a toy machine for the memory-safety lessons.
**Red lines (strict):** defensive and educational only. Attacks are explained at the level of mechanism and shown in
self-contained toy simulations inside the page (a 16-byte simulated stack, a toy cipher), never as working exploit
code, payloads, or instructions against real software, services or people. Toy crypto parameters only, labelled as
insecure; say "don't roll your own crypto" where it applies. No real private individuals. Named incidents and CVEs
only from FACTS.
Overlap: `rust` (memory safety), `cpp*`, `ml_math` / `math` (modular arithmetic: cite), `kubernetes` (RBAC),
networking and OS (this new track builds on both: link forward and back once they exist; the coordinator wires final
titles).

## 3. Deliverables (in this order)

1. Read moe's kit and track, verify_track.js, and the overlap tracks' indexes.
2. FACTS file (aim for coverage of every named thing the chain needs; you may stop once the exemplars and the specs are
   covered and mark the rest for writers to add under an Addenda section).
3. lessons.json with the forced chain; BIBLE (engine verbatim, red lines, skeleton, constants, toy spec, per-lesson specs
   each with: job, widget, the number the page will quote, what it cites); WRITER_BRIEF; REVIEW_BRIEF.
4. The shared toy (if any) with a node test, then **exemplars: lesson 01 and one mid-chain lesson that exercises the
   toy**, each with `checks/NN.js`; `verify_track.js` passes on both (broken links to unwritten lessons are expected).
5. `index.html` for the track (copy moe's index shape; list all lessons with their seams).
6. Prototype every widget model in node (`proto/` in your kit) and record what the check showed in the BIBLE spec.

## 4. Report (final reply)

Chain table (n, file, short, one-line job), why this size, seam tests you ran and what you cut or reordered, overlap
decisions, FACTS counts ([V] / [~] / CNV), widget prototype results, writer groups you suggest (3–4 lessons each,
disjoint), open questions for the coordinator, and the integration wish-list: reading-path position (the coordinator
plans Systems path order OS → Networking → Security → Data-Intensive Systems → …), inbound links you want from existing
lessons (exact file + the sentence's job), EPUB volume line.
