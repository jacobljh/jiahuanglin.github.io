// proto 17: page-load budget assembled from the chain's formulas, with the toy for the transfer.
const NET = require('../../../all_lessons/networking/netsim.js');
function budget(o) {
  const rtt = o.rttMs, dns = o.dnsCached ? 0 : o.dnsMs, tcp = o.quic ? 0 : rtt, tls = o.resume0rtt ? 0 : rtt;
  const req = rtt; // request -> first byte (plus server time)
  const pk = Math.ceil(o.kb * 1024 / 1460);
  const R = NET.run({ link: { rateMbps: o.rate, delayMs: rtt / 2, buffer: Math.max(8, Math.round(NET.bdpPackets(o.rate, rtt))), loss: o.loss }, flows: [{ algo: 'tcp', cc: 'cubic', count: pk }], duration: 60000, seed: 17 });
  const xfer = R.flows[0].doneAt - rtt; // time beyond the first round trip
  return { dns, tcp, tls, req, server: o.serverMs, xfer, total: dns + tcp + tls + req + o.serverMs + xfer };
}
for (const o of [
  { name: 'cold, TCP+TLS1.3, far origin', rttMs: 120, rate: 20, kb: 100, dnsMs: 80, serverMs: 50, loss: 0 },
  { name: 'cold, TCP+TLS1.3, CDN edge', rttMs: 20, rate: 20, kb: 100, dnsMs: 40, serverMs: 5, loss: 0 },
  { name: 'warm DNS, QUIC 1-RTT, CDN', rttMs: 20, rate: 20, kb: 100, dnsCached: true, quic: true, serverMs: 5, loss: 0 },
  { name: 'far origin, 1% loss', rttMs: 120, rate: 20, kb: 100, dnsMs: 80, serverMs: 50, loss: 0.01 }]) {
  const b = budget(o); console.log(o.name, JSON.stringify(Object.fromEntries(Object.entries(b).map(([k, v]) => [k, +v.toFixed(1)]))));
}
