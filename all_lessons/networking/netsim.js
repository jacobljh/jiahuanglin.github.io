/* netsim.js — a tiny, deterministic packet-level network you can run in the browser.
 * Shared by the lessons of "Computer Networking, from first principles". Writers: do not edit.
 *
 * The world: one bottleneck link (rate, one-way propagation delay, a queue of `buffer` packets, optional random
 * loss on the wire, drop-tail or CoDel queue management). Any number of flows share it. Each flow is a sender and a
 * receiver; data packets cross the bottleneck, acknowledgements come back on an uncongested reverse path (pure delay,
 * never lost). Packets are all `mss` bytes. Time is in milliseconds.
 *
 * Senders ("algo"):
 * Per flow: start (ms), count (packets, default unlimited), window, cc, iw (initial window; tcp default 10),
 *   rto ('auto' = RFC 6298 estimator, or a fixed number of ms), minRto (default 200), initRto (default 1000),
 *   extraDelayMs (added one way, both directions: a longer path), accessMbps (sender NIC rate; default: bursts
 *   leave instantly), rbuf, appRate, wndCap.
 *   'blast' : send `count` packets paced at `sendRateMbps` (default: the link rate); no acks, no retransmission (UDP).
 *   'gbn'   : go-back-N with a fixed window W; cumulative acks; one timer; a timeout resends everything outstanding.
 *             W = 1 is stop-and-wait.
 *   'sr'    : selective repeat with a fixed window W; the receiver buffers out of order and acks each packet; one
 *             timer per packet; a timeout resends only that packet.
 *   'tcp'   : a TCP-like byte-stream sender counted in packets: cumulative acks, duplicate-ack counting, fast
 *             retransmit on 3 duplicate acks, an RFC 6298 retransmission timer (Karn's rule, exponential backoff),
 *             go-back-N from the first hole on timeout, the receiver's advertised window, and a congestion
 *             controller `cc`:
 *               'fixed' : window W, never reacts to loss (pre-1988 behaviour)
 *               'reno'  : slow start + AIMD + fast recovery (NewReno partial acks)
 *               'cubic' : CUBIC window growth (C = 0.4, beta = 0.7; no Reno-friendly region)
 *               'vegas' : delay-based: keeps 2–4 packets queued, measured against the minimum RTT seen
 * Options: sack (default true; false = cumulative acks only, NewReno recovery), dupThresh (default 3; 99 turns
 * fast retransmit off, so only the timer recovers losses).
 * Receiver: buffer `rbuf` packets (default 1000), application reads `appRate` packets per ms (Infinity = immediately); the
 * advertised window is rbuf minus unread data, capped at `wndCap` packets (the 16-bit window field).
 *
 * Everything is seeded (hashed seed, first draw discarded): no Math.random, no Date.
 */
(function (root) {
  'use strict';
  var NET = {};
  NET.MSS = 1500;

  /* ---------- seeded PRNG ---------- */
  function hashSeed(seed) {
    var h, i;
    if (typeof seed === 'string') {
      h = 2166136261;
      for (i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    } else h = (seed | 0) >>> 0;
    h = (h + 0x9E3779B9) >>> 0;
    h ^= h >>> 16; h = Math.imul(h, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16;
    return h >>> 0;
  }
  NET.rng = function (seed) {
    var a = hashSeed(seed);
    var f = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f();
    return f;
  };

  /* ---------- small helpers ---------- */
  NET.serMs = function (rateMbps, mss) { return (mss || NET.MSS) * 8 / (rateMbps * 1000); };
  NET.bdpPackets = function (rateMbps, rttMs, mss) { return rateMbps * 1000 * rttMs / ((mss || NET.MSS) * 8); };
  NET.jain = function (xs) {
    var s = 0, q = 0, i;
    for (i = 0; i < xs.length; i++) { s += xs[i]; q += xs[i] * xs[i]; }
    return q > 0 ? s * s / (xs.length * q) : 1;
  };
  NET.mean = function (xs) { var s = 0; for (var i = 0; i < xs.length; i++) s += xs[i]; return xs.length ? s / xs.length : 0; };
  NET.quantile = function (xs, p) {
    if (!xs.length) return 0;
    var a = xs.slice().sort(function (x, y) { return x - y; });
    var i = Math.min(a.length - 1, Math.max(0, Math.ceil(p * a.length) - 1));
    return a[i];
  };

  /* ---------- event heap (time, then insertion order: deterministic ties) ---------- */
  function Heap() { this.a = []; this.n = 0; }
  Heap.prototype.push = function (e) {
    e.k = this.n++;
    var a = this.a, i = a.length; a.push(e);
    while (i > 0) {
      var p = (i - 1) >> 1;
      if (a[p].t < e.t || (a[p].t === e.t && a[p].k < e.k)) break;
      a[i] = a[p]; i = p;
    }
    a[i] = e;
  };
  Heap.prototype.pop = function () {
    var a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      var i = 0, n = a.length;
      for (;;) {
        var l = 2 * i + 1, r = l + 1, m = i;
        var x = (m === i) ? last : a[m];
        if (l < n && (a[l].t < x.t || (a[l].t === x.t && a[l].k < x.k))) { m = l; x = a[l]; }
        if (r < n && (a[r].t < x.t || (a[r].t === x.t && a[r].k < x.k))) { m = r; x = a[r]; }
        if (m === i) break;
        a[i] = a[m]; i = m;
      }
      a[i] = last;
    }
    return top;
  };

  /* ---------- the simulator ---------- */
  NET.run = function (cfg) {
    var L = cfg.link || {};
    var rate = L.rateMbps || 20, delay = L.delayMs === undefined ? 20 : L.delayMs;
    var ackDelay = L.ackDelayMs === undefined ? delay : L.ackDelayMs;
    var buffer = L.buffer === undefined ? 67 : L.buffer, loss = L.loss || 0;
    var aqm = L.aqm || 'droptail', target = L.codelTarget || 5, interval = L.codelInterval || 100;
    var mss = cfg.mss || NET.MSS, ser = NET.serMs(rate, mss);
    var duration = cfg.duration || 10000, sampleMs = cfg.sampleMs || 10, logN = cfg.logPackets || 0;
    var rng = NET.rng(cfg.seed === undefined ? 1 : cfg.seed);
    var H = new Heap(), now = 0;
    var queue = [], qHead = 0, busy = false;
    var stats = { dropsQ: 0, dropsLoss: 0, dropsAqm: 0, departed: 0, busyMs: 0, maxQ: 0, qSamples: [], qAreaMs: 0, lastQt: 0 };
    var log = [];
    var cod = { firstAbove: 0, dropping: false, dropNext: 0, count: 0, lastCount: 0 };

    var F = (cfg.flows || [{ algo: 'tcp' }]).map(function (fc, i) {
      var f = {
        i: i, algo: fc.algo || 'tcp', cc: fc.cc || 'reno', count: fc.count === undefined ? Infinity : fc.count,
        start: fc.start || 0, W: fc.window || 64, extra: fc.extraDelayMs || 0,
        rtoMode: fc.rto === undefined ? 'auto' : fc.rto, minRto: fc.minRto === undefined ? 200 : fc.minRto,
        initRto: fc.initRto === undefined ? 1000 : fc.initRto, maxRto: fc.maxRto || 60000,
        rbuf: fc.rbuf === undefined ? 1000 : fc.rbuf, dupThresh: fc.dupThresh === undefined ? 3 : fc.dupThresh, appRate: fc.appRate === undefined ? Infinity : fc.appRate,
        wndCap: fc.wndCap === undefined ? Infinity : fc.wndCap,
        sendGap: NET.serMs(fc.sendRateMbps || rate, mss),
        nicGap: fc.accessMbps ? NET.serMs(fc.accessMbps, mss) : 0, nicFree: 0,
        // sender
        una: 0, nxt: 0, cwnd: fc.iw === undefined ? (fc.algo === 'tcp' ? 10 : 1) : fc.iw,
        ssthresh: fc.ssthresh === undefined ? Infinity : fc.ssthresh, dup: 0, inRec: false, recover: 0,
        rwnd: Infinity, srtt: 0, rttvar: 0, rto: fc.initRto === undefined ? 1000 : fc.initRto, tok: 0,
        sentAt: [], rtxd: [], rtxMax: -1, acked: [], ptok: [], sack: fc.sack === undefined ? true : !!fc.sack,
        sacked: [], highSack: -1, rackXmit: -Infinity, timerOn: false,
        wmax: 0, epoch: 0, K: 0, baseRtt: Infinity, vegasNext: 0, vegasRtt: [],
        // receiver
        exp: 0, ooo: {}, oooN: 0, unread: 0, lastAdv: Infinity, reading: false,
        // stats
        sent: 0, rtx: 0, timeouts: 0, fastRtx: 0, delivered: 0, dupRx: 0, arrive: [], inorder: [],
        rtts: [], series: [], doneAt: null, lossEvents: 0
      };
      if (f.algo !== 'tcp') f.cwnd = f.W;
      if (f.algo === 'tcp' && f.cc === 'fixed') f.cwnd = f.W;
      return f;
    });

    function at(t, type, o) { o.t = t; o.type = type; H.push(o); }

    /* ----- bottleneck ----- */
    function qlen() { return queue.length - qHead; }
    function noteQ() { stats.qAreaMs += qlen() * (now - stats.lastQt); stats.lastQt = now; }
    function arriveQ(p) {
      noteQ();
      if (p.log) p.log.q = now;
      if (!busy) { serve(p); return; }
      if (qlen() >= buffer) { stats.dropsQ++; if (p.log) p.log.drop = 'queue'; return; }
      p.enq = now; queue.push(p);
      if (qlen() > stats.maxQ) stats.maxQ = qlen();
    }
    function serve(p) {
      busy = true; p.svc = now; if (p.log) p.log.svc = now;
      at(now + ser, 'dep', { p: p });
      stats.busyMs += ser;
    }
    function dequeue() {
      // returns next packet to serve, applying CoDel (RFC 8289 control law) if enabled
      for (;;) {
        if (qlen() === 0) { cod.firstAbove = 0; return null; }
        var p = queue[qHead++]; noteQ();
        if (qHead > 4096 && qHead * 2 > queue.length) { queue = queue.slice(qHead); qHead = 0; }
        if (aqm !== 'codel') return p;
        var soj = now - p.enq, okDrop = false;
        if (soj < target || qlen() === 0) cod.firstAbove = 0;
        else if (cod.firstAbove === 0) cod.firstAbove = now + interval;
        else if (now >= cod.firstAbove) okDrop = true;
        if (cod.dropping) {
          if (!okDrop) { cod.dropping = false; return p; }
          if (now >= cod.dropNext) {
            stats.dropsAqm++; if (p.log) p.log.drop = 'aqm';
            cod.count++; cod.dropNext = cod.dropNext + interval / Math.sqrt(cod.count);
            continue;
          }
          return p;
        }
        if (okDrop) {
          stats.dropsAqm++; if (p.log) p.log.drop = 'aqm';
          cod.dropping = true;
          var delta = cod.count - cod.lastCount;
          cod.count = (delta > 1 && now - cod.dropNext < 16 * interval) ? delta : 1;
          cod.lastCount = cod.count;
          cod.dropNext = now + interval / Math.sqrt(cod.count);
          continue;
        }
        return p;
      }
    }
    function depart(p) {
      busy = false; stats.departed++;
      if (p.log) p.log.dep = now;
      if (loss > 0 && rng() < loss) { stats.dropsLoss++; if (p.log) p.log.drop = 'wire'; }
      else at(now + delay + F[p.f].extra, 'rx', { p: p });
      var nx = dequeue();
      if (nx) serve(nx);
    }

    /* ----- sender ----- */
    function rtoOf(f) { return f.rtoMode === 'auto' ? f.rto : f.rtoMode; }
    function sendPkt(f, seq, isRtx) {
      var p = { f: f.i, seq: seq, tx: now, rtx: !!isRtx };
      if (logN && log.length < logN) { p.log = { f: f.i, seq: seq, send: now, rtx: !!isRtx }; log.push(p.log); }
      f.sent++; if (isRtx) { f.rtx++; f.rtxd[seq] = true; if (seq > f.rtxMax) f.rtxMax = seq; }
      f.sentAt[seq] = now;
      var leave = now;
      if (f.nicGap) { leave = Math.max(now, f.nicFree) + f.nicGap; f.nicFree = leave; }
      at(leave + f.extra, 'arrQ', { p: p });
    }
    function armTimer(f) { f.tok++; f.timerOn = true; at(now + rtoOf(f), 'to', { f: f.i, tok: f.tok }); }
    function stopTimer(f) { f.tok++; f.timerOn = false; }
    function window(f) {
      var w = f.algo === 'tcp' ? Math.floor(f.cwnd + 1e-9) : f.W;
      return Math.max(1, Math.min(w, f.rwnd));
    }
    function trySend(f) {
      if (now < f.start || f.doneAt !== null) return;
      if (f.algo === 'blast') return;
      if (f.rwnd < 1) return;                               // zero window: wait for the update
      if (f.algo === 'tcp' && f.sack) { sendSack(f); return; }
      var w = window(f), sentAny = false;
      while (f.nxt < f.count && f.nxt - f.una < w) {
        var seq = f.nxt++;
        if (f.algo === 'sr') {
          if (f.acked[seq]) continue;
          sendPkt(f, seq, f.sentAt[seq] !== undefined);
          f.ptok[seq] = (f.ptok[seq] || 0) + 1;
          at(now + rtoOf(f), 'pto', { f: f.i, seq: seq, tok: f.ptok[seq] });
        } else {
          sendPkt(f, seq, f.sentAt[seq] !== undefined);
          if (!sentAny && f.nxt - 1 === f.una) armTimer(f);
        }
        sentAny = true;
      }
    }
    /* SACK-based sending (RFC 6675's "pipe" with RACK-style loss marking, in miniature): the receiver reports every
       packet it holds, so the sender knows the holes. A packet is lost when a packet sent after it (plus a reordering
       allowance of a quarter of the minimum RTT) has been delivered; a retransmission is judged by its own send time,
       so a lost retransmission is caught the same way. "pipe" = packets neither delivered nor lost; send while
       pipe < cwnd: first lost packets, then new data. */
    function isLost(f, s) {
      return !f.sacked[s] && f.sentAt[s] !== undefined && f.sentAt[s] < f.rackXmit - f.baseRtt / 4;
    }
    function pipeOf(f) {
      var pipe = 0;
      for (var s = f.una; s < f.nxt; s++) if (!f.sacked[s] && !isLost(f, s)) pipe++;
      return pipe;
    }
    function sendSack(f) {
      var cw = Math.max(1, Math.floor(f.cwnd + 1e-9)), pipe = pipeOf(f), hole = f.una;
      while (pipe < cw) {
        while (hole < f.nxt && !isLost(f, hole)) hole++;
        if (hole < f.nxt) { sendPkt(f, hole, true); if (hole === f.una) armTimer(f); pipe++; hole++; continue; }
        while (f.nxt < f.count && f.sacked[f.nxt]) f.nxt++;
        if (f.nxt >= f.count || f.nxt - f.una >= f.rwnd) break;
        sendPkt(f, f.nxt, f.sentAt[f.nxt] !== undefined); f.nxt++; pipe++;
      }
      if (!f.timerOn && f.nxt > f.una) armTimer(f);
    }
    function sampleRtt(f, r) {
      f.rtts.push(now, r);
      if (f.srtt === 0) { f.srtt = r; f.rttvar = r / 2; }
      else { f.rttvar = 0.75 * f.rttvar + 0.25 * Math.abs(f.srtt - r); f.srtt = 0.875 * f.srtt + 0.125 * r; }
      f.rto = Math.min(f.maxRto, Math.max(f.minRto, f.srtt + Math.max(1, 4 * f.rttvar)));
      if (r < f.baseRtt) f.baseRtt = r;
      f.vegasRtt.push(r);
    }
    function onLoss(f, kind) {
      var flight = f.nxt - f.una;
      f.lossEvents++;
      if (f.cc === 'fixed') return;
      if (f.cc === 'cubic') {
        f.wmax = f.cwnd; f.ssthresh = Math.max(2, f.cwnd * 0.7);
        f.epoch = now; f.K = Math.cbrt(f.wmax * 0.3 / 0.4);
      } else f.ssthresh = Math.max(2, flight / 2);
      if (kind === 'timeout') { f.cwnd = 1; if (f.cc === 'cubic') f.epoch = 0; }
      else f.cwnd = f.sack ? f.ssthresh : f.ssthresh + 3;
    }
    function grow(f, n) {
      for (var j = 0; j < n; j++) {
        if (f.cc === 'fixed') return;
        if (f.cc === 'vegas' && f.cwnd < f.ssthresh && now >= f.vegasNext && f.vegasRtt.length) {
          var r0 = Math.min.apply(null, f.vegasRtt); f.vegasRtt = []; f.vegasNext = now + (f.srtt || f.baseRtt);
          if (f.cwnd * (1 - f.baseRtt / r0) > 4) f.ssthresh = f.cwnd;  // queue building: leave slow start
        }
        if (f.cwnd < f.ssthresh) { f.cwnd += 1; continue; }        // slow start: +1 per ack, x2 per RTT
        if (f.cc === 'reno') f.cwnd += 1 / f.cwnd;                  // congestion avoidance: +1 per RTT
        else if (f.cc === 'cubic') {
          if (!f.epoch) { f.epoch = now; f.wmax = Math.max(f.wmax, f.cwnd); f.K = Math.cbrt(Math.max(0, f.wmax - f.cwnd) / 0.4); }
          var t = (now - f.epoch) / 1000, tgt = Math.min(1.5 * f.cwnd, 0.4 * Math.pow(t - f.K, 3) + f.wmax);  // RFC 9438 caps growth at 1.5x per RTT
          f.cwnd += tgt > f.cwnd ? (tgt - f.cwnd) / f.cwnd : 0.01 / f.cwnd;
        } else if (f.cc === 'vegas') {
          if (now >= f.vegasNext && f.vegasRtt.length) {
            var rtt = Math.min.apply(null, f.vegasRtt); f.vegasRtt = [];
            var diff = f.cwnd * (1 - f.baseRtt / rtt);
            if (diff < 2) f.cwnd += 1; else if (diff > 4) { f.cwnd = Math.max(2, f.cwnd - 1); f.ssthresh = Math.min(f.ssthresh, f.cwnd); }
            f.vegasNext = now + (f.srtt || f.baseRtt);
          }
        }
      }
    }
    function onAck(f, a) {
      if (f.doneAt !== null) return;
      f.rwnd = a.rwnd;
      if (f.algo === 'gbn') {
        if (a.ack > f.una) {
          if (!f.rtxd[a.ack - 1]) sampleRtt(f, now - f.sentAt[a.ack - 1]);
          f.una = a.ack;
          if (f.una === f.nxt) stopTimer(f); else armTimer(f);
        }
      } else if (f.algo === 'sr') {
        if (a.sack !== undefined && !f.acked[a.sack]) {
          f.acked[a.sack] = true;
          if (!f.rtxd[a.sack]) sampleRtt(f, now - f.sentAt[a.sack]);
          while (f.acked[f.una]) f.una++;
        }
      } else if (f.sack) { // tcp with selective acknowledgements
        if (a.sack !== undefined) {
          f.sacked[a.sack] = true; if (a.sack > f.highSack) f.highSack = a.sack;
          if (a.tx > f.rackXmit) f.rackXmit = a.tx;          // send time of the newest packet known delivered
        }
        var newly = a.ack > f.una, nNew = a.ack - f.una;
        if (newly) {
          if (f.una > f.rtxMax && f.sentAt[a.ack - 1] !== undefined) sampleRtt(f, now - f.sentAt[a.ack - 1]);
          f.una = a.ack; if (f.nxt < f.una) f.nxt = f.una; f.dup = 0;
        } else if (a.data && f.nxt > f.una) f.dup++;
        if (f.inRec && f.una > f.recover) { f.inRec = false; if (f.cc === 'fixed') f.cwnd = f.W; }
        if (!f.inRec && f.nxt > f.una && (f.dup >= f.dupThresh || (f.dupThresh < 99 && isLost(f, f.una)))) {
          onLoss(f, 'dup'); f.fastRtx++; f.inRec = true; f.recover = f.nxt - 1;
        } else if (!f.inRec && newly) grow(f, nNew);
        if (newly) { if (f.una >= f.nxt) stopTimer(f); else armTimer(f); }
      } else { // tcp, cumulative acks only (NewReno)
        if (a.ack > f.una) {
          var n = a.ack - f.una;
          // Karn's rule: no RTT sample from an ack that covers any retransmitted packet
          if (f.una > f.rtxMax && f.sentAt[a.ack - 1] !== undefined) sampleRtt(f, now - f.sentAt[a.ack - 1]);
          f.una = a.ack; if (f.nxt < f.una) f.nxt = f.una;
          if (f.inRec) {
            if (f.una > f.recover) { f.inRec = false; f.cwnd = f.cc === 'fixed' ? f.W : f.ssthresh; }
            else { sendPkt(f, f.una, true); if (f.cc !== 'fixed') f.cwnd = Math.max(f.ssthresh, f.cwnd - n + 1); }
          } else grow(f, n);
          f.dup = 0;
          if (f.una === f.nxt) stopTimer(f); else armTimer(f);
        } else if (a.ack === f.una && f.nxt > f.una && a.data) {
          f.dup++;
          if (f.dup === f.dupThresh && !f.inRec) {
            onLoss(f, 'dup'); f.fastRtx++; f.inRec = true; f.recover = f.nxt - 1;
            sendPkt(f, f.una, true); armTimer(f);
          } else if (f.inRec && f.cc !== 'fixed') f.cwnd += 1;
        }
      }
      if (f.una >= f.count && f.doneAt === null) { f.doneAt = now; stopTimer(f); return; }
      trySend(f);
    }
    function onTimeout(f) {
      f.timeouts++;
      if (f.rtoMode === 'auto') f.rto = Math.min(f.maxRto, f.rto * 2);
      if (f.algo === 'tcp') { onLoss(f, 'timeout'); f.inRec = false; f.dup = 0; f.timerOn = false; }
      f.nxt = f.una;                                         // go back to the first unacknowledged packet
      trySend(f);
      if (f.una < f.nxt) armTimer(f);
    }

    /* ----- receiver ----- */
    function adv(f) {
      var w = f.rbuf === Infinity ? Infinity : Math.max(0, f.rbuf - f.unread);   // right edge = ack + free space
      return Math.min(w, f.wndCap);
    }
    function sendAck(f, sack, isData, tx) {
      var w = adv(f); f.lastAdv = w;
      at(now + ackDelay + f.extra, 'ack', { f: f.i, ack: f.exp, sack: sack, rwnd: w, data: isData, tx: tx });
    }
    function deliverInOrder(f) {
      f.inorder[f.exp] = now; f.exp++; f.delivered++;
      if (f.appRate !== Infinity) { f.unread++; if (!f.reading) { f.reading = true; at(now + 1 / f.appRate, 'read', { f: f.i }); } }
    }
    function onRx(p) {
      var f = F[p.f];
      if (p.log) p.log.rx = now;
      if (f.arrive[p.seq] === undefined) f.arrive[p.seq] = now;
      if (f.algo === 'blast') {
        if (p.seq === f.exp) { deliverInOrder(f); while (f.ooo[f.exp]) { delete f.ooo[f.exp]; f.oooN--; deliverInOrder(f); } }
        else if (p.seq > f.exp && !f.ooo[p.seq]) { f.ooo[p.seq] = 1; f.oooN++; }
        else f.dupRx++;
        return;
      }
      if (f.algo === 'gbn') {
        if (p.seq === f.exp) deliverInOrder(f); else f.dupRx += p.seq < f.exp ? 1 : 0;
        sendAck(f, undefined, true); return;
      }
      if (p.seq < f.exp || f.ooo[p.seq]) f.dupRx++;
      else if (p.seq === f.exp) {
        deliverInOrder(f);
        while (f.ooo[f.exp]) { delete f.ooo[f.exp]; f.oooN--; deliverInOrder(f); }
      } else if (p.seq < f.exp + f.rbuf - f.unread) { f.ooo[p.seq] = 1; f.oooN++; }
      sendAck(f, p.seq, true, p.tx);
    }
    function onRead(f) {
      if (f.unread > 0) f.unread--;
      if (f.lastAdv < 1 && adv(f) >= 1) sendAck(f, undefined, false);   // window update after a zero window
      if (f.unread > 0) at(now + 1 / f.appRate, 'read', { f: f.i }); else f.reading = false;
    }

    /* ----- start ----- */
    F.forEach(function (f) {
      if (f.algo === 'blast') {
        var n = Math.min(f.count, 1e6);
        for (var s = 0; s < n; s++) at(f.start + s * f.sendGap, 'blast', { f: f.i, seq: s });
      } else at(f.start, 'go', { f: f.i });
    });
    for (var ts = 0; ts <= duration; ts += sampleMs) at(ts, 'sample', {});

    var e;
    while (H.a.length) {
      e = H.pop();
      if (e.t > duration) break;
      now = e.t;
      switch (e.type) {
        case 'arrQ': arriveQ(e.p); break;
        case 'dep': depart(e.p); break;
        case 'rx': onRx(e.p); break;
        case 'ack': onAck(F[e.f], e); break;
        case 'to': if (e.tok === F[e.f].tok && F[e.f].doneAt === null) onTimeout(F[e.f]); break;
        case 'pto': {
          var f = F[e.f];
          if (e.tok === f.ptok[e.seq] && !f.acked[e.seq] && f.doneAt === null) {
            f.timeouts++; sendPkt(f, e.seq, true);
            f.ptok[e.seq]++; at(now + rtoOf(f), 'pto', { f: f.i, seq: e.seq, tok: f.ptok[e.seq] });
          }
          break;
        }
        case 'blast': sendPkt(F[e.f], e.seq, false); break;
        case 'go': trySend(F[e.f]); break;
        case 'read': onRead(F[e.f]); break;
        case 'sample':
          stats.qSamples.push(qlen() + (busy ? 1 : 0));
          F.forEach(function (fl) {
            fl.series.push(fl.algo === 'tcp' ? Math.min(fl.cwnd, fl.rwnd) : Math.min(fl.W, fl.rwnd), fl.delivered);
          });
          break;
      }
    }
    noteQ();
    var T = Math.min(duration, now);
    var out = {
      duration: duration, serMs: ser, rateMbps: rate, delayMs: delay, buffer: buffer, mss: mss, sampleMs: sampleMs,
      bdp: NET.bdpPackets(rate, 2 * delay + ser, mss),
      utilization: stats.busyMs / duration,
      dropsQueue: stats.dropsQ, dropsWire: stats.dropsLoss, dropsAqm: stats.dropsAqm, departed: stats.departed,
      maxQueue: stats.maxQ, meanQueue: stats.qAreaMs / Math.max(1e-9, T), qSeries: stats.qSamples, log: log,
      flows: F.map(function (f) {
        var active = Math.max(1e-9, (f.doneAt === null ? duration : f.doneAt) - f.start);
        var rs = []; for (var j = 1; j < f.rtts.length; j += 2) rs.push(f.rtts[j]);
        return {
          algo: f.algo, cc: f.cc, sent: f.sent, retransmits: f.rtx, timeouts: f.timeouts, fastRetransmits: f.fastRtx,
          delivered: f.delivered, dupReceived: f.dupRx, doneAt: f.doneAt, lossEvents: f.lossEvents,
          goodputMbps: f.delivered * mss * 8 / (active * 1000), arrive: f.arrive, inorder: f.inorder,
          rtts: rs, rttT: f.rtts, srtt: f.srtt, rto: f.rto, cwnd: f.cwnd, series: f.series
        };
      })
    };
    return out;
  };

  /* ---------- head-of-line blocking: who waits for whom ---------- */
  // Given first-arrival times of packets 0..n-1 (data assigned to K streams round-robin), return per-packet
  // delivery times when the transport hands data over in one global order (TCP) or per stream (QUIC).
  NET.hol = function (arrive, n, K) {
    var tcp = [], quic = [], mx = -Infinity, smx = [], k;
    for (k = 0; k < K; k++) smx.push(-Infinity);
    for (var i = 0; i < n; i++) {
      var a = arrive[i] === undefined ? Infinity : arrive[i];
      mx = Math.max(mx, a); tcp.push(mx);
      k = i % K; smx[k] = Math.max(smx[k], a); quic.push(smx[k]);
    }
    return { tcp: tcp, quic: quic };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = NET;
  else root.NET = NET;
})(this);
