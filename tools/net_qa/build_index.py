#!/usr/bin/env python3
"""Build all_lessons/networking/index.html from tools/net_qa/lessons.json (cards + the chain's seams)."""
import json, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
L = json.loads((ROOT / 'tools/net_qa/lessons.json').read_text())
PARTS = [
  ('Part I · One link', 'From a bare wire to frames many machines can share.', 0, 3),
  ('Part II · Many networks', 'Addresses with structure, tables that fill themselves, and a delivery service that only tries.', 3, 6),
  ('Part III · Reliable transport', 'Reliability built at the ends: windows, TCP, and the receiver\'s limit.', 6, 9),
  ('Part IV · Sharing the network', 'Senders that find their share without a coordinator, and the queues that pay for it.', 9, 11),
  ('Part V · Names and addresses', 'Finding the machine behind a name, and living with too few addresses.', 11, 13),
  ('Part VI · The web, fast', 'Fewer round trips, shorter round trips, and one page load accounted for end to end.', 13, 17),
]
e = lambda s: html.escape(s, quote=True)
cards = []
for title, sub, a, b in PARTS:
    cards.append(f'<h2>{e(title)}</h2>\n<p>{e(sub)}</p>\n<div class="toc-grid">')
    for i in range(a, b):
        x = L[i]
        cards.append(f'''  <a class="toc-card" href="{x['file']}">
    <div class="num">{i+1:02d}</div>
    <div>
      <div class="ttl">{e(x['short'])}</div>
      <div class="sum">{e(x['thisStep'])}</div>
    </div>
  </a>''')
    cards.append('</div>')
rows = []
for i, x in enumerate(L):
    rows.append(f'<tr><td>{i+1:02d}</td><td>{e(x["forcedBy"])}</td><td><a href="{x["file"]}">{e(x["short"])}</a></td></tr>')
page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Computer Networking, from first principles: a 17-lesson forced chain from one wire to a page load, through frames, switches, IP, routing, UDP, reliable delivery, TCP, flow and congestion control, bufferbloat, DNS, NAT and IPv6, HTTP/2, QUIC and CDNs, with a packet-level simulator in every page.">
<title>Computer Networking, from first principles</title>
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="../../assets/theme.css" data-site-theme>
<script src="../../assets/theme.js" data-site-theme></script>
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../index.html">Fundamentals</a><span class="crumb">/</span><span class="crumb">Computer Networking</span><span class="crumb">/</span><span class="crumb">index</span><span class="step-pill">17 lessons · ~8h read</span></div></header>
<main>

<h1>Computer Networking, from first principles</h1>
<p class="subtitle">Two programs on two machines want to exchange bytes, reliably and fast, over a network they share with millions of others, one that loses, reorders and delays packets. This track builds the answer one forced step at a time, from a single wire to a web page arriving in a fraction of a second: each lesson exists because the one before it left a problem it could not solve.</p>

<div class="callout">
  <div class="label">The seed question</div>
  How do two programs on different machines exchange bytes reliably and fast over a shared network that loses, reorders and delays packets?
</div>

<div class="callout source-note">
  <div class="label">The engine</div>
  <strong>Every layer takes something unreliable and shared below it and builds a more useful promise above it, and every promise is paid for in time.</strong> A wire becomes frames, frames become a shared link, links become an internet of best-effort packets, packets become a reliable byte stream, byte streams learn to share the network fairly, and names, connections and caches turn all of it into a page that loads quickly. At every step the lesson counts what the new promise costs in round trips, queueing or bytes.
</div>

<div class="callout">
  <div class="label">Who this is for</div>
  An engineer who has written programs that talk over a network and wants to know what happens underneath, from the physics up. No prior networking is assumed; a little probability and the habit of putting numbers on things help. Encryption (TLS) is left to the security track and cited where a handshake costs round trips.
</div>

<div class="callout source-note">
  <div class="label">How this track is built</div>
  <strong>(1) A chain, not a survey.</strong> Every lesson opens with the problem the previous one could not solve and closes by naming the next. <strong>(2) One simulator throughout.</strong> A small seeded packet-level simulator (<code>netsim.js</code>: one bottleneck link with a rate, a delay, a queue and optional loss, shared by any number of senders) runs in your browser, so stop-and-wait, sliding windows, TCP, flow control, AIMD, bufferbloat and head-of-line blocking are watched rather than asserted. Where the toy disagrees with the real network, the lesson says so. <strong>(3) Numbers over adjectives.</strong> Every delay is split into the part bandwidth can shrink and the part it cannot. <strong>(4) Facts from primary sources.</strong> Protocol details come from the RFCs, and numbers about real systems from papers, kernel source or vendor documents.
</div>

{chr(10).join(cards)}

<h2>The chain at a glance</h2>
<p>Each row is a seam: the problem a lesson inherits, and the lesson that answers it.</p>
<table>
<tr><th>#</th><th>forced by</th><th>lesson</th></tr>
{chr(10).join(rows)}
</table>

<div class="callout ok"><div class="label">What you can do at the end</div>Take any page load, file transfer or video call and account for its delay: how many round trips each layer spends, how fast slow start fills the pipe, what the queue adds, what a loss costs under TCP and under QUIC, and which of those a CDN, a bigger link or a better protocol would actually shrink.</div>

<footer class="lesson-nav"><a href="../index.html"><span class="dir">Back</span><span class="ttl">All lessons</span></a><a class="next" href="{L[0]['file']}"><span class="dir">Start</span><span class="ttl">01 · {e(L[0]['short'])}</span></a></footer>
</main>
</body>
</html>
'''
(ROOT / 'all_lessons/networking/index.html').write_text(page)
print('wrote index.html', len(page), 'bytes')
