# BIBLE — "Computer Networking, from first principles"

Series folder: `all_lessons/networking/` (flat: `NN_slug.html`, `index.html`, `style.css`, `netsim.js`).
Kit: `tools/net_qa/` — `lessons.json` (the chain, exact seam text), `FACTS_net.md` (the only fact base),
`checks/NN.js` (one per lesson: prints every number the prose quotes), `proto/NN_*.js` (the architect's widget-model
prototypes: start from them), `test_netsim.js` (the toy's invariants), `build_index.py` (regenerates index.html).
Gate: `node tools/consolidate/verify_track.js networking tools/net_qa/lessons.json "Computer Networking, from first principles" NN`
Exemplars: `01_one_wire.html` (no-prerequisite opener) and `10_congestion_control.html` (heavy toy use). Copy their
skeleton, voice, density and widget code style.

## 0. What this series is

**Seed question.** How do two programs on different machines exchange bytes reliably and fast over a shared network
that loses, reorders and delays packets?

**Engine (verbatim, use it in "The thesis, here" callouts):** *Every layer takes something unreliable and shared
below it and builds a more useful promise above it, and every promise is paid for in time.*

Each lesson must name (a) the unreliable or shared thing it inherits, (b) the promise it builds, (c) what the promise
costs, in round trips, queueing, bytes or state. That is the "linearized thinking" the user asked for: one argument
per lesson, each section forced by the one before.

A forced chain of 17 lessons (lessons.json). Audience: an engineer who writes networked programs and has never
studied networking; a little probability. English. Plain, concrete, derivation-first. Numbers over adjectives.

**Scope decisions.** TLS is the security track's (cite forward as "the security track"; count its round trips only,
never teach its internals). Wireless, multicast, SDN, data-centre fabrics and RDMA are out (one-sentence pointers at
most; `../system_ml/lessons/03_interconnect.html` covers cluster interconnects). Queueing theory beyond "delay =
queue ÷ rate" and Little's law is cited to `../system_design/02_latency_throughput.html`, not re-taught.

## 1. Red lines (a lesson that breaks one is rejected)

1. **Facts only from `FACTS_net.md` [V] items.** Respect CORRECTIONS and DO NOT CLAIM literally. Need a new fact?
   Read the primary source (RFC text, paper, kernel/browser source, vendor doc), append it under `## Addenda` as
   `### Addenda (writer NN)` with tag, URL and a short verbatim quote. Never cite item codes in HTML.
2. **Every computed number is node-checked.** `tools/net_qa/checks/NN.js` runs from the repo root and prints every
   number the prose, tables and prompts quote, using the widget's exact settings. Analytic numbers recomputed there
   too. No number in a page that the check does not print (FACTS quotes excepted).
3. **Deterministic widgets.** No `Math.random`, no `Date`. Randomness only via `NET.rng(seed)` (hashed seed, first
   draw discarded). Same input, same picture. Cache runs per setting.
4. **Pronoun-neutral.** People are "they", "the authors", "the Google team". Never "he/she".
5. **No LaTeX.** HTML math: `<span class="math">…</span>`, `<p class="math block">…</p>`, `<sub>`, `<sup>`, Unicode
   (×, ÷, ≈, ≤, →, √, Σ, ⇔).
6. **Toy honesty.** The toy has one bottleneck, a lossless ack path, fixed-size packets and no reordering. When a toy
   number agrees with theory or literature, say the toy illustrates it. When it does not (e.g. lockstep drop-tail
   exaggerates RTT unfairness, lesson 10), say so and teach from the analysis.
7. **No working vocabulary in pages:** TODO, FACTS, BIBLE, "spec", "writer", "toy truths".
8. **TLS is not taught here.** Say "TLS 1.3 (the security track)" and count round trips; no key exchange details.
9. **Machine rule (16 GB Mac):** heavy checks only via `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh
   <command>`, one per call, never in the background or in parallel. `node checks/NN.js` and `verify_track.js` on
   your lessons are light.
10. **Do not edit** `netsim.js`, `style.css`, `index.html`, other lessons, or anything outside your files.

## 2. Page skeleton (copy from 01 / 10; the verifier enforces most of it)

```
<title>NN · Short | Computer Networking, from first principles</title>
<link rel="stylesheet" href="style.css">  + the two theme lines exactly as the exemplars
<header class="topnav"><div class="inner"><a class="crumb-link" href="../index.html">Fundamentals</a><span class="crumb">/</span>
  <a class="crumb-link" href="index.html">Computer Networking</a><span class="crumb">/</span><span class="crumb">NN · Short</span>
  <span class="step-pill">lesson N / 17</span></div></header>
<h1>…</h1> <p class="subtitle">…</p>
<div class="callout source-note"><div class="label">The thesis, here</div>… ties to the engine …</div>
<div class="callout"><div class="label">Linear position</div><div class="chain">
  <span><b>Forced by NN</b>{forcedBy}</span><span class="this"><b>This step</b>{thisStep}</span><span><b>Forces NN</b>{forces}</span></div></div>
<div class="callout"><div class="label">The plan</div>numbered moves (1)…(n)</div>
<h2>1 · …</h2> … 5–7 numbered sections; exactly one .widget with a canvas; first range slider visibly changes output
<h2>Where this points next</h2>  ends with the next lesson's forcedBy sentence (verbatim or nearly)
<div class="callout ok"><div class="label">Takeaway</div>…</div>
<h2>Interview prompts</h2><ul class="prompt-list"> 6–8 × <li>question <em>(§n — one-line answer)</em></li></ul>
<div class="callout source-note"><div class="label">Sources</div>…linked RFCs / papers…</div>
<footer class="lesson-nav"> prev / next (lesson 1's prev and 17's next are index.html) </footer>
<script src="netsim.js"></script>  (if the widget uses the toy)  <script> (function(){ … })(); </script>
```

- Chain text verbatim from lessons.json. Lesson 1 has no "Forced by NN" number (just "Forced by"); lesson 17 uses
  `<span><b>Closes</b>the series</span>`.
- Size 22–45 KB (verifier warns outside 18–52). No page-level layout CSS (the site's lib.css styles everything).
- Widget code style from the exemplars: `$()` helper, `fit()` with devicePixelRatio, `css()` colour lookup with
  fallbacks, a `cache` keyed by settings, `update()` wired to `input` and `change`, `resize` listener.
- "Show the core JS": 10–30 lines that carry the idea, `<` `>` `&` escaped.
- Callout classes: `callout`, `callout ok`, `callout bad`, `callout source-note`; also `topic-grid/topic-card(.k .v .s)`,
  tables, `math`, `math block`, `chips/chip`.

## 3. The chain (exact seam text in lessons.json)

| # | file | inherits → builds | cost the lesson counts |
|---|------|-------------------|------------------------|
| 01 | one_wire | a medium with finite speed and rate → T = d + L/R, the pipe R·RTT | the propagation floor |
| 02 | frames_and_errors | boundary-less, error-prone bits → frames, stuffing, checksum/CRC | header + check bytes, stuffing overhead |
| 03 | sharing_a_link | point-to-point only → shared medium (ALOHA/CSMA), switches, MAC learning | collisions (1/(2e), 1/e), flooding |
| 04 | many_networks_ip | flat tables don't scale → hierarchical IPv4 addresses, LPM forwarding | per-packet lookup, header bytes |
| 05 | routing | tables must fill themselves → DV, link state, BGP + policy | convergence time, count to infinity |
| 06 | ports_udp_end_to_end | best-effort, host-addressed → ports, UDP, end-to-end argument | loss now visible to programs |
| 07 | reliable_delivery | loss → ARQ: stop-and-wait, go-back-N, selective repeat | one RTT per packet vs window = BDP |
| 08 | tcp | real-world ARQ problems → handshake, ISNs, byte seq, RTO, fast rtx, SACK | 1 RTT setup, timer waits |
| 09 | flow_control | slow receiver → rwnd, window cap, window scaling | throughput ≤ window ÷ RTT |
| 10 | congestion_control | shared queue overflow → cwnd, AIMD, slow start | full queue at each peak (written) |
| 11 | queues_and_bufferbloat | full buffers → standing-queue delay; AQM (CoDel), delay/model-based CC | latency vs utilisation |
| 12 | names_dns | addresses not names → hierarchical cached DNS | lookup round trips, TTL staleness |
| 13 | nat_and_ipv6 | 2³² addresses, pool gone in 2011 → NAPT, IPv6 | per-flow state, ossification |
| 14 | http | page = many requests → HTTP/1.1 persistent + parallel conns, HTTP/2 multiplexing | TCP HOL blocking, setup RTTs |
| 15 | quic_and_http3 | HOL + RTTs + frozen TCP → QUIC on UDP, 1-RTT, streams, connection IDs | user-space CPU, UDP blocking |
| 16 | latency_at_scale | RTT is distance → CDN, DNS/anycast steering, tail-at-scale | cache misses, the slowest of N |
| 17 | capstone | all pieces → one page load's budget | every millisecond |

**Seam tests run by the architect** (each lesson's "forces" checked against the next lesson's first section):
all 16 seams hold; the two weakest are 11→12 (names are not caused by queues: the seam is "everything so far assumed
the destination's address") and 12→13 (address scarcity is not caused by DNS: the seam is "every name resolves to a
globally unique address"). Writers of 11 and 12 must make those seams explicit: "every lesson so far began with an
address" (11's ending) and "each name must resolve to an address unique among all machines" (12's ending).

## 4. Napkin constants (the lab path and units)

| constant | value | where it comes from |
|---|---|---|
| lab path | 20 Mbit/s bottleneck, 20 ms one way, 1,500 B packets, queue 67 packets | the shared toy's defaults |
| one packet's transmission | 0.60 ms | 12,000 bits ÷ 20 Mbit/s |
| lab RTT (min) | 40.6 ms | 2 × 20 + 0.6 |
| lab BDP | 67.7 packets = 812,000 bits ≈ 101.5 KB | R × RTT |
| light in fibre | ≈ 204,190 km/s, 4.90 µs/km | c / 1.4682 (FACTS A1, A2) |
| initial window | 10 segments | RFC 6928, Linux TCP_INIT_CWND |
| min RTO | RFC 6298: 1 s (SHOULD); Linux and the toy: 200 ms | FACTS C5, C6 |
| 16-bit window | 65,535 B = 43 packets of 1,500 B | RFC 9293 |

Units in prose: Mbit/s, Gbit/s, KB = 1,000 B (say so once if it matters), ms, µs. Packets are 1,500 B unless stated.

## 5. netsim.js — the shared toy (do not edit)

`<script src="netsim.js"></script>` exposes `NET`; in node `require('…/all_lessons/networking/netsim.js')`.
Tested by `node tools/net_qa/test_netsim.js` (determinism, timing formulas, ARQ, AIMD fairness, flow control,
bufferbloat, speed: 30 s × 6 flows ≈ 80 ms).

- `NET.run({link, flows, duration, seed, sampleMs, logPackets, mss})` →
  `{utilization, dropsQueue, dropsWire, dropsAqm, departed, maxQueue, meanQueue (packets, time-averaged), qSeries,
  serMs, bdp, log, flows:[{sent, retransmits, timeouts, fastRetransmits, delivered, dupReceived, doneAt, goodputMbps,
  arrive[seq], inorder[seq], rtts[], rttT[t,r,…], srtt, rto, cwnd, series[window, delivered, …]}]}`.
- `link`: `rateMbps` (20), `delayMs` (20, one way), `ackDelayMs` (= delay), `buffer` (67 packets, waiting room
  excluding the one in service), `loss` (wire loss probability after the queue), `aqm` ('droptail' | 'codel',
  `codelTarget` 5 ms, `codelInterval` 100 ms per RFC 8289).
- flow: `algo` 'blast' | 'gbn' | 'sr' | 'tcp'; `count` (packets; default unlimited), `start` ms, `window` (gbn/sr,
  tcp 'fixed'), `cc` 'fixed' | 'reno' | 'cubic' | 'vegas', `iw` (tcp default 10), `sack` (default true; false =
  NewReno), `dupThresh` (3; 99 = timer only), `rto` ('auto' RFC 6298 or fixed ms), `minRto` 200, `initRto` 1000,
  `extraDelayMs` (one way, both directions), `accessMbps` (sender NIC pacing; default instant bursts), `rbuf`
  (receiver buffer, default 1000 packets), `appRate` (packets/ms read by the app; default instant), `wndCap`
  (advertised-window cap, e.g. 43 = 64 KB), `sendRateMbps` (blast pacing).
- TCP model: cumulative + selective acks (receiver reports each arrival; RACK-style loss marking: a packet is lost
  when one sent after it was delivered, allowance minRTT/4; RFC 6675 "pipe"), fast retransmit, RTO with Karn's rule
  and backoff, go-back from the first hole on timeout, ssthresh = flight/2 (Reno) or ×0.7 (CUBIC, growth capped at
  1.5×/RTT, no Reno-friendly region, no HyStart), Vegas α = 2, β = 4 (also exits slow start on queue growth).
- `NET.hol(arrive, n, K)` → per-packet delivery times when K streams share one connection: `tcp` (one global order)
  vs `quic` (per-stream order).
- Helpers: `NET.rng(seed)`, `NET.serMs(rate)`, `NET.bdpPackets(rate, rttMs)`, `NET.jain(xs)`, `NET.mean`,
  `NET.quantile(xs, p)`.

**Toy truths (architect's runs; re-run before quoting):**
- Blast timing is exact: last of N arrives at d + N·ser (lesson 1).
- Stop-and-wait on the lab path: 0.30 Mbit/s; window = BDP fills the link (19.35 Mbit/s with 100 Mbit/s NIC pacing).
- At 1% wire loss, window 68: SR 8.74 Mbit/s sending each packet ×1.01; GBN 4.92 Mbit/s sending ×1.78. At 5%: SR 5.99
  vs GBN 1.22 (×4.86). Fixed 120 ms timer. Windows above BDP only fill the queue (SR W=136: spurious timeouts).
- No congestion control (window 64, timer-only go-back, fixed 100 ms timer): fine for 2 flows, then 15–18% of link
  time on duplicates and 22–44% of sent packets dropped; with a 0.25-BDP queue, 4 flows get 9.6 Mbit/s (lesson 10).
- Reno shares exactly (Jain 1.00 for 2–6 flows); one Reno flow needs buffer ≥ BDP for 100% (toy 83/90/97/100% at
  0.1/0.25/0.5/1 BDP, fluid model 82/89/96/100%). Mathis model within 10–21% of the toy.
- Deterministic drop-tail exaggerates RTT unfairness (8.7× for 41 vs 81 ms); 0.1% random loss gives 1.9–3.1×.
- CUBIC without HyStart overshoots at start-up (hundreds of drops in the first 2 s on the lab path); measure after
  5 s when comparing controllers.
- CoDel holds median RTT ≈ 41–43 ms at any buffer size, at some utilisation cost for one Reno flow (86% at 1 BDP
  buffer); drop-tail with a 268-packet buffer: Reno median RTT ≈ 160 ms (p95 197). Vegas alone holds ≈ 2 packets queued but
  gets 5.5 vs Reno's 15.0 Mbit/s when they share a deep drop-tail queue.
- The receiver default rbuf = 1000 packets caps a flow's flight; with a 1000-packet drop-tail queue the queue fills to
  a time-averaged 551 ms (median RTT 600 ms) without a drop — a vivid bufferbloat case.

## 6. Per-lesson specs

Section counts are suggestions; the seam, the widget idea and the facts are requirements. "Use" lists FACTS items.
"Proto" is the architect's prototype in `tools/net_qa/proto/` and what it showed; start the widget from it.

### 01 — One wire (WRITTEN, exemplar)
Numbers in `checks/01.js`. Widget: space-time diagram from `NET.run` blast + propagation/transmission bar.

### 02 — Frames and bit errors
- Job: give the stream boundaries and damage detection. Sections: (1) the boundary problem: a flag byte, and why the
  payload may contain it → byte stuffing (PPP: 0x7e flag, 0x7d escape, XOR 0x20) and its worst-case overhead (×2) vs
  random data (2/256 of bytes stuffed); length-prefix as the alternative and why one corrupted length desynchronises
  everything; (2) detection, not correction: add redundancy; parity catches odd numbers of flips; (3) the Internet
  checksum (16-bit one's-complement sum): cheap, catches every single flip, misses swaps of 16-bit words and some
  2-bit patterns; (4) CRC as polynomial division (derive with a small generator by hand, then CRC-32): catches every
  burst ≤ 32 bits, all odd-weight errors for generators with (x+1); (5) what detection buys: a damaged frame becomes
  a dropped frame — loss appears; Stone & Partridge (1 in 30,000 packets failing the TCP checksum even behind link
  CRCs) as a teaser for the end-to-end argument (lesson 6); (6) costs: header/trailer bytes per frame (e.g. 4-byte
  FCS on a 1,500-byte payload) and the frame-size trade (overhead vs damage probability per frame).
- Widget: "Corrupt a frame". Controls: error pattern select (single bit / two bits / burst of n / swap two 16-bit
  words), first slider = number of flipped bits or burst length (1–40), payload (text box optional, else seeded
  bytes). Canvas: the frame's bytes as a grid with flipped bits marked; two verdict lamps (checksum, CRC-32) plus a
  bar of "missed in 20,000 seeded trials" per method. Readouts: checksum before/after, CRC before/after, miss rates.
- Proto (`02_frames.js`): stuffing `41 7e 42 7d 43` → `7e 41 7d 5e 42 7d 5d 43 7e`; crc32("123456789") = cbf43926;
  over 20,000 random 64-byte frames: checksum missed 0 of 1-bit errors, 3.131% of 2-bit errors, 0.360% of 4-bit,
  1 of 20,000 32-bit bursts, 100% of word swaps; CRC-32 missed none.
- Use: A3, A4, A5, A6, C3. Cite forward: lesson 6 (end-to-end).

### 03 — Sharing a link
- Job: from point-to-point to many machines. Sections: (1) the wiring count N(N−1)/2 (45, 4,950, 499,500) forces
  sharing; (2) a shared medium and the collision: pure ALOHA S = G·e^(−2G), max 1/(2e) ≈ 18.4%; slotted S = G·e^(−G),
  max 1/e ≈ 36.8% — derive from Poisson arrivals and the vulnerable period; (3) listen first (carrier sense) and
  back off (binary exponential backoff, as a mechanism); why collisions cost more when the medium is long compared
  with a frame (propagation vs transmission from lesson 1: a minimum frame size so a sender hears its own
  collision — derive the condition 2·d·R ≤ frame bits; do not quote 802.3 numbers beyond FACTS A5's 46-byte minimum
  payload); (4) switches: one link per machine, full duplex, no collisions; MAC addresses; the learning rule (learn
  source port, forward if known, flood if not); (5) what does not scale: a flat table grows with every machine seen,
  floods reach everyone, broadcasts reach everyone — at 1,024 hosts and 5,000 frames, 21% of frames still flood.
- Widget: "Share one medium": mode select (pure ALOHA / slotted ALOHA / switch); first slider offered load G
  (0.05–3); canvas: throughput vs offered load curve (theory line + seeded Monte Carlo dots) with the current point;
  for switch mode, per-port delivery and the flood fraction over time. Readouts: throughput S, collision fraction,
  the theoretical maximum.
- Proto (`03_sharing.js`): Monte Carlo matches theory (G=0.5 pure 0.184; G=1 slotted 0.371 vs 0.368); learning
  switch flood fraction 0.1% (8 hosts), 1.2% (64), 21.1% (1,024) after 5,000 frames.
- Use: A5, A7, A8 only after upgrade to [V], A9 (mechanism only).

### 04 — Many networks: IP
- Job: hierarchical addresses and forwarding by prefix. Sections: (1) why flat fails (from 03) and the postal-address
  idea: prefix = network, suffix = host; (2) IPv4: 32 bits, dotted quads, the 20-byte header's jobs (addresses, TTL,
  protocol, checksum) — each field is forced by a problem (TTL: routing loops, lesson 5); (3) prefixes and CIDR:
  a /24 holds 256 addresses, /22 1,024; aggregation lets one entry cover many networks; (4) longest-prefix match:
  why the most specific route must win; a binary trie; lookups per packet at line rate (1,500-byte packets at
  10 Gbit/s leave 1.2 µs per lookup — compute); (5) the size of the real table: about 1.04–1.05 million IPv4
  entries in Jan 2026 (B3); (6) fragmentation in one paragraph (MTU 1,500 from A5; IPv6 drops router fragmentation,
  lesson 13).
- Widget: "Longest-prefix match": a small editable forwarding table (6–8 prefixes); first slider walks a destination
  address through a list of examples, or an address box; canvas: the binary trie with the lookup path highlighted
  and every matching prefix marked, the longest in accent. Readouts: matched prefix, next hop, nodes visited,
  addresses covered by that prefix.
- Proto (`04_lpm.js`): 10.1.2.3 → 10.1.2.0/24 (25 trie steps); 10.1.9.9 → /16; 192.168.5.7 → 192.168.4.0/22;
  8.8.8.8 → default.
- Use: A5, B1, B2, B3.

### 05 — Routing
- Job: tables that fill and repair themselves. Sections: (1) the problem: shortest paths with only local knowledge;
  (2) distance vector: each router tells neighbours its distances (Bellman–Ford); converge on the toy graph in 3
  rounds; (3) bad news travels slowly: cut a destination off and watch counting to infinity — 15 rounds to reach
  RIP's 16; split horizon helps in simple cases; RIP's 30-second updates make that minutes (B4); TTL (lesson 4) is
  what keeps the looping packets from living forever; (4) link state: flood everyone's adjacency, each runs Dijkstra
  (OSPF, B5); faster and loop-free once maps agree, at the cost of flooding and computation; (5) between networks:
  ASes don't share costs or trust; BGP sends whole AS paths (loop detection by path) and lets policy choose (B6);
  prefer-customer economics as a mechanism (name Gao–Rexford only after verifying B7); (6) what routing cannot
  promise: during convergence packets loop or drop; paths change and reorder packets.
- Widget: "Routers that learn": 6-router graph (proto's), algorithm select (distance vector / DV + split horizon /
  link state); first slider = round number (0–20) stepping the synchronous DV; buttons: fail link C–D, cut D off.
  Canvas: graph with each router's distance to D and next-hop arrows; readouts: round, converged?, distance at A,
  rounds to converge.
- Proto (`05_routing.js`): converge 3 rounds (A 3, B 2, C 1, E 4, F 3); D cut off: 15 rounds to 16 without split
  horizon, 4 with; C–D fails: reroute via F, A's distance 9 after 7 rounds; Dijkstra from A agrees.
- Use: B1, B4, B5, B6 (B7 after upgrade).

### 06 — Ports, UDP and the end-to-end argument
- Job: deliver to a program, and decide where reliability lives. Sections: (1) IP delivers to a machine: ports
  (16 bits) name the program; UDP's 8-byte header (C1); (2) best effort means loss even when every link is perfect:
  a UDP sender at 25 Mbit/s into the 20 Mbit/s lab link loses 16.6% with a 67-packet queue, at 40 Mbit/s 46.6%; at
  or below 20 Mbit/s, none; (3) where to put reliability: hop-by-hop checks miss errors inside routers and hosts;
  a 1,000-packet file over 10 hops with per-hop loss 10⁻⁴ arrives intact without retries only 36.8% of the time;
  the end-to-end argument (C2 quote) and its parenthesis (link-level help as a performance enhancement); Stone &
  Partridge (C3) as evidence; (4) what UDP is for: DNS (lesson 12), real-time media, and building new transports
  (QUIC, lesson 15); (5) what an application must now build itself → reliability.
- Widget: "UDP into a bottleneck": first slider sending rate (5–40 Mbit/s), queue select (17 / 67 packets), 2,000
  packets via `algo:'blast'`; canvas: queue occupancy over time with drops as red ticks, and arrival raster;
  readouts: delivered %, lost %, max queue, extra delay from queueing.
- Proto (`06_udp.js`): 10/19/20 Mbit/s: 0% loss; 25: 19.1% (queue 17) / 16.6% (67); 40: 49.1% / 46.6%; (1−10⁻⁴)^10,000
  = 0.3679.
- Use: C1, C2, C3.

### 07 — Reliable delivery
- Job: build reliability from acks, sequence numbers, timers and windows. Sections: (1) the minimum: ack + timer
  (stop-and-wait), why it needs sequence numbers (a lost ack → a duplicate; 1 bit suffices for stop-and-wait);
  (2) its cost: one packet per RTT = 0.30 Mbit/s on the lab path (lesson 1's 1.5%); (3) pipelining: keep W packets
  in flight; throughput ≈ min(W/RTT, R); W = BDP fills the pipe (sequence space must exceed the window);
  (4) go-back-N vs selective repeat under loss: GBN resends whole windows (×1.78 at 1%, ×4.86 at 5%), SR resends only
  the lost ones (×1.01, ×1.05); what each costs the receiver (no buffer vs a reorder buffer); (5) timers: too short →
  spurious resends (SR W=136 with a 120 ms timer when the queue pushes RTT past it), too long → idle stalls; forces
  lesson 8's adaptive timer.
- Widget: "Stop-and-wait to sliding windows": protocol select (stop-and-wait / go-back-N / selective repeat); first
  slider window W (1–136, ticks at BDP); loss select (0 / 1% / 5%); 2,000 packets, fixed 120 ms timer, `accessMbps:
  100`; canvas: a space-time strip of the first ~40 packets (logPackets) with losses and retransmissions marked, plus
  completion time bars for the three protocols; readouts: completion time, goodput, packets sent per packet
  delivered, timeouts.
- Proto (`07_arq.js`): table in §5 toy truths; GBN W=68 loss 0: 1,240 ms, 19.35 Mbit/s.
- Use: none required beyond mechanism; optionally the alternating-bit protocol's name only after an addendum.

### 08 — TCP
- Job: the real protocol. Sections: (1) meeting a stranger: why a handshake (agree on ISNs both ways, reject old
  duplicates — MSL 2 minutes, TIME-WAIT 2MSL; C4) and why three messages; costs one RTT before data (TFO saves it,
  C10); random ISNs as a security matter → the security track; (2) a byte stream: sequence numbers count bytes,
  SYN consumes one number (ISN+1, C4); cumulative acks; (3) the timer: RFC 6298 SRTT/RTTVAR, K = 4, α = 1/8, β = 1/4,
  Karn's rule, backoff ×2, min 1 s vs Linux 200 ms (C5, C6) — show the estimator tracking the toy's RTT (40.6 to
  80.4 ms as the queue fills); (4) not waiting for the timer: 3 duplicate acks → fast retransmit (C7); (5) several
  losses in one window: cumulative acks repair one hole per RTT (NewReno), SACK repairs all (C8) — toy at 2% loss,
  5,000 packets: NewReno 26.2 s / 5 timeouts vs SACK 19.9 s / 0 timeouts; (6) closing: FIN, TIME-WAIT (one paragraph).
- Widget: "TCP's timer and its losses": first slider loss rate (0–3%); SACK on/off toggle (select); canvas: RTT
  samples (dots) with SRTT and RTO lines over time from `rttT` and a timeline of retransmissions (fast vs timeout);
  readouts: completion time, retransmits, fast retransmits, timeouts, final SRTT, RTO. Use `NET.run` with `cc:'reno'`.
- Proto (`08_tcp.js`): RTT samples 40.6–80.4 ms, final SRTT 55.8, RTO 200 (floor); loss 0.5%: NewReno 13.7 s vs SACK
  11.5 s; 2%: 26.2 s (5 timeouts) vs 19.9 s (0).
- Use: C4, C5, C6, C7, C8, C10. Cite: `../data_intensive_systems/lessons/15_partial_failures_clocks_fencing.html`
  (timeouts as decisions under uncertainty).

### 09 — Flow control
- Job: protect the receiver. Sections: (1) the problem: the app reads slower than the network delivers; a buffer
  fills; dropping at the receiver wastes the network; (2) the advertised window: rwnd = free buffer; the sender keeps
  ≤ rwnd unacknowledged; zero window and probes (C4); toy: an app reading 5 Mbit/s sets the flow to 5.04 Mbit/s with
  no drops; (3) the window caps throughput: rate ≤ window ÷ RTT; the 16-bit field = 65,535 B → 13.1 Mbit/s at 40 ms,
  5.24 Mbit/s at 100 ms whatever the link (toy 12.6 / 5.09); (4) window scaling (C9): shift ≤ 14, 1 GiB; (5) the
  same limit in the wild: BBR paper's 8 MB receive buffer, 200 ms → 335 Mbit/s (C11); auto-tuning as a mechanism;
  (6) a small rwnd also hides congestion (rbuf 100 < pipe + queue → no drops) — but it protects only the receiver →
  lesson 10.
- Widget: "Who sets the pace": first slider app read rate (1–25 Mbit/s or "instant"), receiver buffer select
  (43 = 64 KB / 100 / 1000 packets), path select (lab 40 ms / 100 Mbit/s 100 ms); canvas: advertised window and
  bytes in flight over time, plus the receiver buffer level; readouts: goodput, bound window ÷ RTT, zero-window
  episodes, drops.
- Proto (`09_flow.js`): numbers above; 8 MB/200 ms = 335.5 Mbit/s with binary MB (the paper says 335).
- Use: C4, C9, C11.

### 10 — Congestion control (WRITTEN, exemplar)
Numbers in `checks/10.js`.

### 11 — Queues and bufferbloat
- Job: the cost of full buffers and the three ways out. Sections: (1) a queue's job is to absorb bursts; a standing
  queue absorbs nothing and adds buffer ÷ rate to every packet (67 packets at 20 Mbit/s = 40 ms; 1,000 packets =
  600 ms); cite system_design 02 for queueing theory; (2) bufferbloat: Gettys' measurement (D8: < 10 ms path,
  > 1.2 s latency); toy: drop-tail with a 268-packet buffer, Reno median RTT ≈ 160 ms (p95 197), CUBIC ≈ 188 ms; with the
  default 1,000-packet receive window and a 1,000-packet queue, 600 ms; (3) out 1: smaller buffers (lesson 10's
  utilisation trade: B ≥ BDP for one flow, less for many); (4) out 2: AQM — CoDel drops by sojourn time (target 5 ms,
  interval 100 ms, D9), ECN marks instead of dropping (D10); toy: median RTT 41–43 ms at any buffer, utilisation
  86–96% depending on controller; (5) out 3: senders that read delay — Vegas (D7, α = 2, β = 4) keeps ≈ 2 packets
  queued but loses to Reno in a shared deep drop-tail queue (5.5 vs 15.0 Mbit/s); BBR models bottleneck bandwidth
  and min RTT (D11 quotes; B4 2–25×); (6) every lesson so far began with an address → lesson 12.
- Widget: "Bufferbloat": first slider buffer size (17–1,000 packets, log ticks), queue select (drop-tail / CoDel),
  controller select (Reno / CUBIC / Vegas / Vegas vs Reno); canvas: RTT samples over time with the propagation floor,
  queue occupancy; readouts: median and p95 RTT (measure after 5 s), utilisation, drops, goodput per flow.
- Proto (`11_bloat.js`): see toy truths.
- Use: D6, D7, D8, D9, D10, D11. Cite `../system_design/02_latency_throughput.html`.

### 12 — Names: DNS
- Job: names → addresses at Internet scale. Sections: (1) why a flat hosts file died: every change everywhere;
  (2) hierarchy and delegation: root → TLD → authoritative; 13 root identities, 12 operators, ~2,000 instances (E3);
  (3) a resolution, step by step: stub → recursive resolver → iterative referrals; the cold cost is several resolver
  round trips; (4) caching and TTL: the trade of freshness vs speed; toy resolver with Zipf(1) popularity over
  10,000 names at 50 queries/s: hit rate 0 / 57.1 / 79.0 / 94.7% for TTL 0 / 30 / 300 / 3,600 s, mean lookup 95.0 /
  43.6 / 23.9 / 9.8 ms (resolver RTTs 5/20/30/60 ms are assumptions, label them); (5) DNS over UDP and why (one
  round trip, 512-byte classic limit, E1; EDNS(0) and TCP fallback for bigger answers, E2); negative caching;
  (6) cite Kubernetes CoreDNS (`../kubernetes/lessons/07_dns_ingress.html`) as an application; (7) every name resolves
  to an address that must be unique → lesson 13.
- Widget: "A caching resolver": first slider TTL (0 s–1 day, log ticks), query rate select; canvas: hit rate and
  mean latency over the simulated hour + a drawn resolution path for one cold query; readouts: hit rate, mean lookup,
  queries to authoritative servers per second.
- Proto (`12_dns.js`): numbers above.
- Use: E1, E2, E3.

### 13 — NAT and IPv6
- Job: survive 2³² addresses. Sections: (1) the arithmetic: 2³² = 4,294,967,296 addresses; IANA's pool gone 3 Feb
  2011 (E4); (2) private space (E5) and NAPT (E6): rewrite (private addr, port) ↔ (public addr, port) and keep a table;
  inbound unsolicited packets have no entry and are dropped (why it feels like a firewall, and why it is not one);
  (3) the state costs: one public address has ≈ 64,512 usable ports (1,024–65,535); mappings held for the flow plus
  the timeout (≥ 2 min, recommended ≥ 5 for UDP, E7): Little's law → 1,000 hosts × 10 flows/min × (20 + 120) s ≈
  23,300 mappings; at 2,000 hosts and a 300 s timeout one address runs out (35.6% refused in the toy); (4) what NAT
  breaks: the end-to-end model (lesson 6), inbound connections, peer-to-peer (hole punching as a mechanism),
  protocols that carry addresses; middleboxes that understand only TCP and UDP freeze the transport layer
  (ossification → lesson 15; F7's phrase); (5) IPv6: 128 bits (E8), 2¹²⁸ ≈ 3.4 × 10³⁸, /64 subnets of 1.8 × 10¹⁹;
  no router fragmentation; 40-byte fixed header; do not quote adoption figures; (6) cite Kubernetes service NAT
  (`../kubernetes/lessons/06_networking_services.html`).
- Widget: "One public address": first slider hosts behind the NAT (50–5,000), mapping timeout select (120 / 300 s),
  flows per host per minute; canvas: active mappings over 10 minutes against the 64,512-port ceiling; readouts: peak
  mappings, refused flows %, Little's-law estimate.
- Proto (`13_nat.js`): numbers above (O(n) FIFO expiry; the naive version was too slow — keep the FIFO).
- Use: E4, E5, E6, E7, E8, F7 (ossification phrase).

### 14 — The web over TCP: HTTP/1.1 and HTTP/2
- Job: many requests per page. Sections: (1) a page is ~70 requests (F10: median desktop homepage 74 requests in
  2024, 2,652 KB); (2) HTTP/1.0 → 1.1: persistent connections (F1); one outstanding request per connection
  (pipelining failed in practice: application-level HOL, F2 quote) → browsers open up to 6 per host (F3); count the
  cost: each new connection pays TCP (1 RTT) + TLS 1.3 (1 RTT, the security track) + its own slow start; six slow
  starts are six IW10s — a congestion-control workaround (lesson 10's "flows, not users"); (3) HTTP/2: binary frames,
  streams multiplexed on one connection, header compression (HPACK, F2 refs); one handshake, one slow start, one
  shared cwnd; (4) the model and its numbers (proto: 70 × 30 KB at 100 ms RTT: HTTP/1.1 1 connection 8.4 s, 6
  connections 2.4 s, HTTP/2 1.5 s; at 10 objects, 6 connections can beat HTTP/2 because 6 × IW10 > IW10 — teach it);
  (5) the new problem: one TCP connection means one byte order: a loss stalls every stream (F2 "TCP head-of-line
  blocking is not addressed"); and TCP lives in kernels and middleboxes → cannot change → lesson 15.
- Widget: "Loading a page": first slider number of objects (5–150), RTT select (20 / 100 ms), object size select;
  protocol shown side by side (HTTP/1.1 × 1, × 6, HTTP/2); canvas: waterfall chart (connection setup, request,
  transfer per object) for the selected protocol and totals for all three; readouts: page time for each, round trips
  spent on setup. Base on the proto's slow-start round model (`xferMs`), or on `NET.run` with one flow per
  connection — either way the check reproduces it.
- Proto (`14_http.js`): numbers above (no loss).
- Use: F1, F2, F3, F10. Cite `../system_design/case_41_dns_http_browser.html`.

### 15 — QUIC and HTTP/3
- Job: fix HOL and handshake RTTs without changing TCP. Sections: (1) why not fix TCP: kernels, middleboxes (lesson
  13's ossification); so build on UDP in user space; (2) streams in the transport: each stream has its own order;
  a loss blocks only streams with data in that packet (F4); toy with `NET.hol` on 600 packets of an interleaved page:
  mean wait of received data at 2% loss, 8 streams: TCP order 14.2 ms vs per-stream 1.4 ms; packets held > 1 ms 26%
  vs 3%; (3) packet numbers never reused, ack ranges, loss detection thresholds (3 packets, 9/8 RTT; F5) — compare
  with lesson 8's ambiguity that Karn's rule works around; (4) the handshake: transport and TLS 1.3 together, 1 RTT,
  0-RTT on resumption (F6; teach only the round-trip count, the security track owns the rest); (5) connection IDs:
  survive NAT rebinding and Wi-Fi→cellular switches (F4 §5.1); (6) evidence and costs: Google's 2017 numbers (F7,
  dated), user-space CPU, UDP sometimes blocked → fallback to TCP; (7) the RTT itself is distance → lesson 16.
- Widget: "Head-of-line blocking": first slider loss rate (0–5%), streams select (1 / 4 / 8), 600-packet page via
  `NET.run` + `NET.hol`; canvas: per-stream progress curves (bytes delivered to the app over time) for TCP ordering
  and QUIC ordering side by side; readouts: mean wait of received data, % packets held, time to first complete
  object, total time.
- Proto (`15_hol.js`): K=1 identical; at 0% wire loss the slow-start overshoot drops still cause 24 ms mean TCP wait
  (QUIC 0.7 ms with 8 streams); writers may switch from round-robin to sequential stream layout to show earlier
  object completion — re-check.
- Use: F4, F5, F6, F7. Cite forward: the security track for TLS 1.3.

### 16 — Latency at scale: CDNs and the tail
- Job: shorten the round trip, and design for the slowest part. Sections: (1) the floor: RTT ≥ 2 × distance ÷
  204,190 km/s: 9.8 ms per 1,000 km, 97.9 ms at 10,000 km (stretch makes it worse; quote no stretch figure);
  (2) caching at the edge: first-byte time = hit × edge + (1 − hit) × (edge + origin): 130 → 22 → 12.4 ms at hit 0 /
  0.9 / 0.98 with assumed 10 ms edge and +120 ms origin (label them assumptions); what can be cached (TTLs again,
  lesson 12); (3) steering: DNS answers by resolver location, or anycast — one address announced from many places,
  BGP picks the nearest (lesson 5; F9); (4) the tail: a page waits for its slowest part; 1 − 0.99^N = 9.6% at N = 10,
  63.4% at 100 (F8's own example); hedged requests cut a leaf's slow probability from p to about p² if
  independent (100 leaves → 1.0%); (5) cite `../system_design/02_latency_throughput.html` (tail at scale) and
  `../system_design/05_scaling_load_balancing.html`; (6) every piece in place → capstone.
- Widget: "Distance, caches and the tail": first slider distance to origin (100–10,000 km), cache hit ratio slider,
  fan-out select (1 / 10 / 100 / 1,000) with p = 1%; canvas: two panels — first-byte time vs hit ratio at the chosen
  distance; P(slow page) vs fan-out with and without hedging (seeded Monte Carlo dots over the formula).
- Proto (`16_cdn.js`): numbers above; Monte Carlo fan-out 100 → 0.634.
- Use: A1, A2, F8, F9.

### 17 — Capstone: loading a page
- Job: one page load, every millisecond accounted. Sections: (1) the timeline: DNS (lesson 12) → TCP handshake (8)
  → TLS 1.3 (security track: count 1 RTT) → request → server time → response under slow start (10) on a path with a
  queue (11) and possible loss (8, 10) → more objects over HTTP/2 or QUIC (14, 15) from a CDN or origin (16);
  (2) four scenarios from the proto: cold, far origin (RTT 120 ms): ≈ 852 ms; cold, CDN edge (RTT 20): ≈ 171 ms;
  warm DNS + QUIC at the edge: ≈ 111 ms; far origin with 1% loss: ≈ 973 ms (re-derive precisely in checks/17.js;
  the proto's transfer term is approximate: doneAt minus one RTT); (3) which lever moves which term (a table: bigger
  link, CDN, QUIC, 0-RTT, AQM, more connections) — the engine's "every promise costs latency" made concrete;
  (4) the design-space map: every lesson as one row (problem → mechanism → cost); (5) a closing pointer to the
  security track (TLS, certificates) and to `../system_design/case_41_dns_http_browser.html`.
- Widget: "Page-load budget": scenario select + sliders (RTT, rate, page size, loss, DNS cached?, protocol
  TCP+TLS / QUIC / QUIC 0-RTT, CDN hit); canvas: stacked horizontal bar of the budget by phase, with the toy's
  transfer time; readouts: total, share spent on round trips vs bytes, the lever that would save most.
- Proto (`17_capstone.js`).
- Use: everything cited earlier; no new facts without addenda. Written after reviews of 01–16.

## 7. Cross-links that exist (verified paths)

- `../system_design/02_latency_throughput.html` (latency, percentiles, tail at scale, Little's law, M/M/1)
- `../system_design/05_scaling_load_balancing.html`, `../system_design/15_rate_limiting_edge.html`
- `../system_design/case_41_dns_http_browser.html` (DNS, HTTP, browser lifecycle, QUIC — interview format)
- `../kubernetes/lessons/06_networking_services.html` (flat pod network, Service VIPs), `../kubernetes/lessons/07_dns_ingress.html`
- `../data_intensive_systems/lessons/15_partial_failures_clocks_fencing.html` (timeouts under uncertainty)
- `../system_ml/lessons/03_interconnect.html` (cluster interconnect bandwidth)
- Operating-systems and security tracks: being written in parallel; the coordinator wires their links. Refer to them
  in prose as "the operating-systems track" / "the security track" without links until told the paths.

## 8. Done means

`node tools/net_qa/checks/NN.js` prints every number the page quotes; `verify_track.js … NN` passes except broken
links to unwritten siblings; the page re-read top to bottom is one argument; "Where this points next" ends on the
next lesson's forcedBy; every fact is a [V] FACTS item or a new addendum.
