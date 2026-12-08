// proto 14: page load time, HTTP/1.1 with C parallel connections vs HTTP/2 on one connection.
// Analytic round model on a path of rate R, RTT; each connection: TCP handshake 1 RTT (+ TLS 1.3: 1 RTT),
// a request costs 1 RTT before its first byte, data flows in slow-start rounds from IW10 (no loss).
function xferMs(pkts, rttMs, bdp, iw) { // request sent at 0 -> last byte arrives; slow start, then line rate
  let w = iw, t = 0, left = pkts;
  while (left > 0 && w < bdp) { const send = Math.min(w, left); left -= send; t += rttMs; w *= 2; if (left === 0) return t; }
  return t + rttMs + left * (rttMs / bdp);   // pipe full: one RTT for the first byte, then rate-limited
}
function page(nObj, objKB, C, rttMs, rateMbps, h2) {
  const pk = Math.ceil(objKB * 1024 / 1460), bdp = rateMbps * 1000 * rttMs / 12000, setup = 2 * rttMs; // TCP + TLS
  if (h2) { const tot = pk * nObj; return setup + xferMs(tot, rttMs, bdp, 10); }
  // HTTP/1.1: objects assigned round-robin to C connections, each serves them one after another, warm cwnd ignored (pessimistic: each response restarts at the connection's current window is ignored)
  let worst = 0; const per = Math.ceil(nObj / C);
  // with persistent connections the window keeps growing; model each connection carrying per*pk packets but paying 1 RTT per request
  for (let c = 0; c < C; c++) { const t = setup + per * rttMs + xferMs(per * pk, rttMs, bdp / C, 10) - rttMs; worst = Math.max(worst, t); }
  return worst;
}
for (const rtt of [20, 100]) for (const [n, kb] of [[10, 30], [70, 30]]) {
  console.log(`RTT ${rtt} ms, ${n} objects x ${kb} KB, 20 Mbps: HTTP/1.1 1 conn ${page(n, kb, 1, rtt, 20, false).toFixed(0)} ms, 6 conns ${page(n, kb, 6, rtt, 20, false).toFixed(0)} ms, HTTP/2 ${page(n, kb, 1, rtt, 20, true).toFixed(0)} ms`);
}
