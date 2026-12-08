# FACTS — "Computer Networking, from first principles"

The only permitted source of facts about real systems, protocols, papers, incidents and numbers for this track.
Tags: **[V]** verified against the primary source (quote below is from it) · **[~]** partly verified (read the note;
quote only what the note allows) · **CNV** could not verify (do not use in a page). Pages use [V] items only.
Never cite item codes in a page (the verifier rejects them); cite the RFC or paper by name and link it.

Mechanisms derived on the page (Bellman–Ford, Dijkstra, ALOHA's 1/(2e), AIMD geometry, sliding-window arithmetic,
slow-start rounds) need no entry. Numbers the page computes come from `checks/NN.js`.

Verified 2026-12-07 by the architect (RFC texts fetched from rfc-editor.org; papers from author/course copies).

## CORRECTIONS (read first)

- Jacobson's 1986 collapse: LBL and UC Berkeley were "separated by 400 yards and **two** IMP hops" (not three).
  The drop was 32 Kbps to 40 bps (a factor of 800; the paper itself says "factor-of-thousand").
- RFC 793 is **obsoleted** by RFC 9293 (2022). Cite RFC 9293 for TCP's base specification.
- RFC 6298 says the minimum RTO "SHOULD be rounded up to 1 second"; Linux uses 200 ms (`TCP_RTO_MIN` = HZ/5).
  Both are true; say which one you mean. The toy uses 200 ms by default and says so.
- CUBIC is the default in "the Linux, Windows, and Apple stacks" per RFC 9438 (2023). Linux's Kconfig also offers
  BBR, but its default is "cubic". Do not claim BBR is Linux's default.
- Stone & Partridge (SIGCOMM 2000): the conference abstract and the journal (CCR) version give **different**
  undetected-error rates. Quote only the conference abstract's "1 in 30,000 packets fails the TCP checksum" and say
  "even on links whose CRCs should catch nearly all errors". Do not quote an undetected-error rate.
- Speed of light in fibre: use the group index (1.4682 at 1550 nm, Corning SMF-28e+), giving about 204,000 km/s,
  4.90 µs/km. "Two-thirds of c" is a fine rounding; "5 µs/km" is fine as a rounding.

## DO NOT CLAIM

- Any IPv6 adoption percentage (Google's statistics page is a live chart; not verified here).
- Any specific route-stretch factor for real fibre paths.
- A specific bit error rate for a real Ethernet PHY (the IEEE 802.3 text was not read). Use "suppose" values.
- That BBR is "better" in general; quote only the BBR paper's own B4 and YouTube claims as theirs.
- Any HTTP/3 or QUIC share of traffic newer than the 2017 QUIC paper's "7%" (dated, Google's estimate).
- TLS internals (the security track teaches TLS). Only round-trip counts quoted from RFC 9001 / RFC 8446 framing.

---

## A. Physical layer, links, framing

- **A1 [V] Speed of light, exact.** BIPM, SI defining constants. "The speed of light in vacuum, c, is
  299 792 458 m s⁻¹" exactly; "The numerical values of the seven defining constants have no uncertainty."
  https://www.bipm.org/en/measurement-units/si-defining-constants
- **A2 [V] Group index of single-mode fibre.** Corning SMF-28e+ product information sheet (distributor-hosted copy):
  "Effective Group Index of Refraction (Neff) 1310 nm: 1.4676 / 1550 nm: 1.4682".
  https://img-en.fs.com/file/datasheet/corning-smf-28eplus-33175.pdf → v = c/1.4682 ≈ 204,190 km/s (checks/01.js).
- **A3 [V] PPP / HDLC-like framing (RFC 1662, 1994).** "Each frame begins and ends with a Flag Sequence, which is the
  binary sequence 01111110 (hexadecimal 0x7e)." "The Control Escape octet is defined as binary 01111101
  (hexadecimal 0x7d)"; a stuffed octet is sent as "the Control Escape octet followed by the original octet
  exclusive-or'd with hexadecimal 0x20." Appendix C gives the 16- and 32-bit FCS computations.
  https://www.rfc-editor.org/rfc/rfc1662
- **A4 [V] Internet checksum (RFC 1071, 1988).** "Adjacent octets to be checksummed are paired to form 16-bit
  integers, and the 1's complement sum of these 16-bit integers is formed." https://www.rfc-editor.org/rfc/rfc1071
- **A5 [V] Ethernet payload limits (RFC 894, 1984).** "The minimum length of the data field of a packet sent over an
  Ethernet is 46 octets." "The maximum length of the data field of a packet sent over an Ethernet is 1500 octets,
  thus the maximum length of an IP datagram sent over an Ethernet is 1500 octets." https://www.rfc-editor.org/rfc/rfc894
- **A6 [V] CRC-32 check value.** The standard reflected CRC-32 (polynomial 0x04C11DB7, reflected 0xEDB88320) of the
  ASCII string "123456789" is 0xCBF43926 — computed in tools/net_qa/proto/02_frames.js (a derived number, recorded
  here so writers use the same polynomial).
- **A7 [V] ALOHA.** Norman Abramson, "THE ALOHA SYSTEM—Another alternative for computer communications", AFIPS Fall
  Joint Computer Conference, November 1970, University of Hawaii. https://doi.org/10.1145/1478462.1478502 (Berkeley
  copy: https://people.eecs.berkeley.edu/~pister/290Q/Papers/MAC%20protocols/ALOHA%20abramson%201970.pdf).
  Throughput limits 1/(2e) and 1/e are derived on the page.
- **A8 [~] Ethernet origin.** Metcalfe & Boggs, "Ethernet: Distributed Packet Switching for Local Computer Networks",
  CACM 19(7), July 1976. Bibliographic details from memory; writer of lesson 03 must open the paper (ACM DL / a course
  copy) and upgrade to [V] with a quote before naming it.
- **A9 [~] Learning bridges / IEEE 802.1D.** The standard was not read. Teach the learning-and-flooding mechanism
  without citing the standard's text.

## B. Internetworking and routing

- **B1 [V] IPv4 (RFC 791, 1981).** Header: "Internet Header Length is the length of the internet header in 32 bit
  words ... the minimum value for a correct header is 5" (i.e. 20 bytes). Time to Live: "an indication of an upper
  bound on the lifetime of an internet datagram ... If the time to live reaches zero before the internet datagram
  reaches its destination, the internet datagram is destroyed." https://www.rfc-editor.org/rfc/rfc791
- **B2 [V] CIDR (RFC 4632, 2006; obsoletes RFC 1519 of 1993).** Title "Classless Inter-domain Routing (CIDR): The
  Internet Address Assignment and Aggregation Plan". https://www.rfc-editor.org/rfc/rfc4632
- **B3 [V] Size of the global routing table.** Geoff Huston, "BGP in 2025", APNIC blog, 8 Jan 2026: "The number of
  IPv4 entries in the DFZ is between 1,040,000 and 1,050,000 entries." Table 4 (IPv6): Jan 2026 prefix count
  241,800. AS count (IPv4) Jan 2026: 77,900. https://blog.apnic.net/2026/01/08/bgp-in-2025/
- **B4 [V] RIP (RFC 2453, 1998).** "The protocol depends upon 'counting to infinity' to resolve certain unusual
  situations"; "16 is used. This value is normally referred to as 'infinity'"; updates "once every 30 seconds".
  https://www.rfc-editor.org/rfc/rfc2453
- **B5 [V] OSPF v2 (RFC 2328, 1998).** "OSPF is a link-state routing protocol"; routes are calculated "by the
  Dijkstra algorithm (see Section 16.1)". https://www.rfc-editor.org/rfc/rfc2328
- **B6 [V] BGP-4 (RFC 4271, 2006).** "an inter-Autonomous System routing protocol" exchanging "network reachability
  information that includes information on the list of Autonomous Systems (ASes) that reachability information
  traverses. This information is sufficient for constructing a graph of AS connectivity for this reachability from
  which routing loops may be pruned, and, at the AS level, some policy decisions may be enforced."
  https://www.rfc-editor.org/rfc/rfc4271
- **B7 [~] Gao–Rexford policy model.** L. Gao and J. Rexford, "Stable Internet Routing Without Global Coordination",
  IEEE/ACM ToN 2001 (customer > peer > provider preference; valley-free export). Not opened; lesson 05's writer must
  read it and add a quote before naming it. The prefer-customer logic may be taught as a mechanism without the name.

## C. Transport: UDP, end-to-end, reliability, TCP, flow control

- **C1 [V] UDP (RFC 768, 1980).** Header fields: source port, destination port, length, checksum; "Length is the
  length in octets of this user datagram including this header and the data. (This means the minimum value of the
  length is eight.)" https://www.rfc-editor.org/rfc/rfc768
- **C2 [V] The end-to-end argument.** Saltzer, Reed and Clark, "End-to-End Arguments in System Design", ACM TOCS
  2(4), Nov 1984, pp. 277–288: "The function in question can completely and correctly be implemented only with the
  knowledge and help of the application standing at the end points of the communication system. Therefore, providing
  that questioned function as a feature of the communication system itself is not possible. (Sometimes an incomplete
  version of the function provided by the communication system may be useful as a performance enhancement.)"
  https://web.mit.edu/Saltzer/www/publications/endtoend/endtoend.pdf
- **C3 [V] Checksums miss errors in practice.** Stone and Partridge, "When the CRC and TCP Checksum Disagree",
  SIGCOMM 2000, conference abstract: "1 in 30,000 packets fails the TCP checksum", even on links where "link-level
  CRCs should catch all but 1 in 4 billion errors". https://conferences2.sigcomm.org/sigcomm/2000/conf/abstract/9-1.htm
  (See CORRECTIONS: no undetected-error rate.)
- **C4 [V] TCP base spec (RFC 9293, 2022; obsoletes RFC 793).** "Window: 16 bits"; ports 16 bits; the ISN and "the
  first data octet is ISN+1"; the connection procedure "is called the three-way (or three message) handshake
  (3WHS)"; "For this specification the MSL is taken to be 2 minutes"; TIME-WAIT lasts 2MSL; §3.8.6.2 "Silly Window
  Syndrome Avoidance"; zero-window probing ("When the receiving TCP peer has a zero window and a segment arrives ...").
  https://www.rfc-editor.org/rfc/rfc9293
- **C5 [V] Retransmission timer (RFC 6298, 2011).** "RTO <- SRTT + max (G, K*RTTVAR) where K = 4"; "alpha=1/8 and
  beta=1/4"; initial "RTO <- 1 second"; "(2.4) Whenever RTO is computed, if it is less than 1 second, then the RTO
  SHOULD be rounded up to 1 second"; "TCP MUST use Karn's algorithm [KP87] for taking RTT samples"; "(5.5) The host
  MUST set RTO <- RTO * 2 ('back off the timer')". https://www.rfc-editor.org/rfc/rfc6298
- **C6 [V] Linux timer constants.** include/net/tcp.h (torvalds/linux master, read 2026-12-07):
  `#define TCP_RTO_MIN ((unsigned)(HZ / 5))` (200 ms), `#define TCP_TIMEOUT_INIT ((unsigned)(1*HZ)) /* RFC6298 2.1
  initial RTO value */`, `#define TCP_RTO_MAX_SEC 120`, `#define TCP_INIT_CWND 10`.
  https://github.com/torvalds/linux/blob/master/include/net/tcp.h
- **C7 [V] Fast retransmit (RFC 5681, 2009).** "The fast retransmit algorithm uses the arrival of 3 duplicate ACKs
  ... as an indication that a segment has been lost. After receiving 3 duplicate ACKs, TCP performs a retransmission
  of what appears to be the missing segment, without waiting for the retransmission timer to expire."
  https://www.rfc-editor.org/rfc/rfc5681
- **C8 [V] SACK (RFC 2018, 1996)** "TCP Selective Acknowledgment Options"; **RFC 6675 (2012)** defines the "pipe"
  estimate ("'Pipe' is a sender's estimate of the number of bytes outstanding in the network") and "DupThresh".
  https://www.rfc-editor.org/rfc/rfc2018 · https://www.rfc-editor.org/rfc/rfc6675
- **C9 [V] Window scaling (RFC 7323, 2014).** "the shift count MUST be limited to 14 (which allows windows of
  2^30 = 1 GiB)". https://www.rfc-editor.org/rfc/rfc7323
- **C10 [V] TCP Fast Open (RFC 7413, 2014)** "saves up to one full round-trip time (RTT) compared to the standard
  TCP, which requires a three-way handshake (3WHS) to complete before data can be exchanged". https://www.rfc-editor.org/rfc/rfc7413
- **C11 [V] A receive buffer as the throughput limit (BBR paper, ACM Queue 14(5), 2016).** "75% of BBR connections
  were limited by the kernel's TCP receive buffer, which the network operations team had deliberately set low (8MB)
  ... (8MB/200ms intercontinental RTT ⇒ 335Mbps max throughput)." https://doi.org/10.1145/3009824 (course copy:
  https://www2.cs.arizona.edu/classes/cs525/papers/BBR.pdf)

## D. Congestion control and queues

- **D1 [V] The 1986 collapse and the 1988 algorithms.** Van Jacobson, "Congestion Avoidance and Control" (SIGCOMM
  '88, slightly revised): "In October of '86, the Internet had the first of what became a series of 'congestion
  collapses'. During this period, the data throughput from LBL to UC Berkeley (sites separated by 400 yards and two
  IMP hops) dropped from 32 Kbps to 40 bps." "this sudden factor-of-thousand drop". Conservation of packets: "A new
  packet isn't put into the network until an old packet leaves." On the RFC 793 timer: "The suggested β = 2 can adapt
  to loads of at most 30%." On loss: "loss due to damage is rare (1%) so it is probable that a packet loss is due to
  congestion in the network." Additive increase: "On each ack for new data, increase cwnd by 1/cwnd".
  https://ee.lbl.gov/papers/congavoid.pdf
- **D2 [V] AIMD converges (Chiu & Jain 1989).** "Analysis of the Increase and Decrease Algorithms for Congestion
  Avoidance in Computer Networks", Computer Networks and ISDN Systems 17(1):1–14: "It is shown that a simple additive
  increase and multiplicative decrease algorithm satisfies the sufficient conditions for convergence to an efficient
  and fair state regardless of the starting state of the network."
  https://sites.cs.ucsb.edu/~ravenben/classes/papers/cj89.pdf
- **D3 [V] TCP congestion control (RFC 5681).** "The slow start algorithm is used when cwnd < ssthresh"; congestion
  avoidance "cwnd += SMSS*SMSS/cwnd (3)"; on loss "ssthresh = max (FlightSize / 2, 2*SMSS) (4)"; after a timeout cwnd
  is "set to no more than the loss window, LW, which equals 1 full-sized segment".
- **D4 [V] Initial window 10 (RFC 6928, 2013).** "increase TCP's initial window (IW) to 10 segments (maximum
  14600 B)"; formula "min (10*MSS, max (2*MSS, 14600))". https://www.rfc-editor.org/rfc/rfc6928
- **D5 [V] Throughput model (Mathis, Semke, Mahdavi, Ott, CCR 27(3), 1997).** "The Macroscopic Behavior of the TCP
  Congestion Avoidance Algorithm": BW = (MSS/RTT)·C/√p, "Collect the constants in one term, C = √(3/2)"; the model is
  for "light to moderate packet losses". https://courses.cs.duke.edu/fall24/compsci514/readings/mathis-tcpmodel-ccr97.pdf
- **D6 [V] CUBIC (RFC 9438, 2023).** "CUBIC has been adopted as the default TCP congestion control algorithm by the
  Linux, Windows, and Apple stacks"; "β_cubic SHOULD be set to 0.7"; "C SHOULD be set to 0.4".
  https://www.rfc-editor.org/rfc/rfc9438 ; Linux net/ipv4/Kconfig: `config DEFAULT_TCP_CONG ... default "cubic"`.
- **D7 [V] TCP Vegas.** Brakmo & Peterson, "TCP Vegas: End to End Congestion Avoidance on a Global Internet", IEEE
  JSAC 13(8), Oct 1995. Linux net/ipv4/tcp_vegas.c defaults: `static int alpha = 2; static int beta = 4;`
  (packets queued). https://github.com/torvalds/linux/blob/master/net/ipv4/tcp_vegas.c
- **D8 [V] Bufferbloat (Gettys & Nichols, ACM Queue 2011 / CACM 55(1) 2012).** "The culprit is bufferbloat, which
  is the existence of excessively large and frequently full buffers inside the network." Gettys' own measurement:
  "The uncongested RTT of this path is less than 10 milliseconds, yet I was experiencing more than 1.2 seconds of
  latency". https://web.mit.edu/6.033/2015/wwwdocs/papers/gettys.pdf
- **D9 [V] CoDel (RFC 8289, 2018).** "CoDel configures itself based on a round-trip time metric that can be set to
  100 ms for the normal, terrestrial Internet"; "TARGET SHOULD be set to 5 ms for normal Internet traffic".
  https://www.rfc-editor.org/rfc/rfc8289 ; FQ-CoDel: RFC 8290.
- **D10 [V] ECN (RFC 3168, 2001)** defines ECT codepoints and Congestion Experienced marking.
  https://www.rfc-editor.org/rfc/rfc3168 (mechanism only; no deployment numbers).
- **D11 [V] BBR (Cardwell, Cheng, Gunn, Hassas Yeganeh, Jacobson, ACM Queue 14(5), Sep–Oct 2016).** Subtitle
  "Measuring bottleneck bandwidth and round-trip propagation time." "When bottleneck buffers are large, loss-based
  congestion control keeps them full, causing bufferbloat. When bottleneck buffers are small, loss-based congestion
  control misinterprets loss as a signal of congestion, leading to low throughput." On B4: "since 2016 all B4 TCP
  traffic uses BBR"; "BBR's throughput is consistently 2 to 25 times greater than CUBIC's"; one U.S.–Europe path:
  BBR "2Gbps, while CUBIC remained at 15Mbps—the 133x relative improvement predicted by Mathis et al."
  https://doi.org/10.1145/3009824 (BBRv2/v3 are IETF drafts; do not describe their internals without an addendum.)

## E. Names and addresses

- **E1 [V] DNS (RFC 1034 / 1035, 1987).** RFC 1035 size limits: "labels 63 octets or less", "names 255 octets or
  less", "UDP messages 512 octets or less". RFC 1034: TTL "is the time to live of the RR. This field is a 32 bit
  integer ... The TTL describes how long a RR can be cached before it should be discarded."
  https://www.rfc-editor.org/rfc/rfc1035 · https://www.rfc-editor.org/rfc/rfc1034
- **E2 [V] Negative caching (RFC 2308)**; **EDNS(0) (RFC 6891)** for larger UDP responses (mechanism only).
- **E3 [V] Root servers.** root-servers.org (read 2026-12-08): 13 root server identities, A through M, "operated by
  12 independent organisations"; the system "consists of 2058 operational instances" (a live count; say "about
  2,000 instances, as of late 2026"). https://root-servers.org/
- **E4 [V] IPv4 free pool exhausted.** NRO, "Free Pool of IPv4 Address Space Depleted", 3 February 2011: "the free
  pool of available IPv4 addresses is now fully depleted"; each of the five RIRs received "its final full /8 from
  IANA". https://www.nro.net/ipv4-free-pool-depleted/
- **E5 [V] Private addresses (RFC 1918, 1996).** 10.0.0.0–10.255.255.255 (10/8), 172.16.0.0–172.31.255.255
  (172.16/12), 192.168.0.0–192.168.255.255 (192.168/16). https://www.rfc-editor.org/rfc/rfc1918
- **E6 [V] NAPT (RFC 3022, 2001).** "Network Address Port Translation, or NAPT is a method by which many network
  addresses and their TCP/UDP (Transmission Control Protocol/User Datagram Protocol) ports are translated into a
  single network address and its TCP/UDP ports." https://www.rfc-editor.org/rfc/rfc3022
- **E7 [V] NAT UDP timers (RFC 4787, 2007).** "REQ-5: A NAT UDP mapping timer MUST NOT expire in less than two
  minutes"; "A default value of five minutes or more for the NAT UDP mapping timer is RECOMMENDED."
  https://www.rfc-editor.org/rfc/rfc4787
- **E8 [V] IPv6 (RFC 8200, 2017).** "IPv6 increases the IP address size from 32 bits to 128 bits"; "Unlike IPv4,
  fragmentation in IPv6 is performed only by source nodes, not by routers along a packet's delivery path". The fixed header is 40 octets, derived from the
  §3 header diagram (32 + 32 + 128 + 128 bits); RFC 8200 also says "the minimum-length IPv6 header (i.e., an IPv6
  header with no extension headers) is 20 octets longer than a minimum-length IPv4 header". https://www.rfc-editor.org/rfc/rfc8200

## F. The web, QUIC, latency at scale

- **F1 [V] HTTP/1.1 persistence (RFC 9112, 2022).** "HTTP/1.1 defaults to the use of 'persistent connections',
  allowing multiple requests and responses to be carried over a single connection." §9.3.2 Pipelining.
  https://www.rfc-editor.org/rfc/rfc9112 ; semantics RFC 9110.
- **F2 [V] HTTP/2's motivation and limit (RFC 9113, 2022).** "HTTP/1.0 allowed only one request to be outstanding at
  a time on a given TCP connection. HTTP/1.1 added request pipelining, but this only partially addressed request
  concurrency and still suffers from application-layer head-of-line blocking. Therefore, HTTP/1.0 and HTTP/1.1
  clients use multiple connections to a server to make concurrent requests." "Note, however, that TCP head-of-line
  blocking is not addressed by this protocol." https://www.rfc-editor.org/rfc/rfc9113 ; HPACK RFC 7541.
- **F3 [V] Chromium's per-host connection limit.** net/socket/client_socket_pool_manager.cc (chromium main, read
  2026-12-07): `g_max_sockets_per_group = ... { 6, // kNormal  255 // kWebSocket }`.
  https://source.chromium.org/chromium/chromium/src/+/main:net/socket/client_socket_pool_manager.cc
- **F4 [V] QUIC streams avoid HOL blocking (RFC 9000, 2021).** "One of the benefits of QUIC is avoidance of
  head-of-line blocking across multiple streams. When a packet loss occurs, only streams with data in that packet
  are blocked waiting for a retransmission to be received, while other streams can continue making progress."
  Connection IDs §5.1; 1-RTT handshake overview Figure 5. https://www.rfc-editor.org/rfc/rfc9000
- **F5 [V] QUIC loss detection (RFC 9002, 2021).** packet threshold "(kPacketThreshold) is 3"; "The RECOMMENDED time
  threshold (kTimeThreshold), expressed as an RTT multiplier, is 9/8." https://www.rfc-editor.org/rfc/rfc9002
- **F6 [V] QUIC-TLS (RFC 9001)** defines 0-RTT (§4.6) and the 1-RTT handshake; HTTP/3 is RFC 9114, QPACK RFC 9204.
  Cite for round-trip counts only; TLS mechanics belong to the security track.
- **F7 [V] QUIC at Google (Langley et al., SIGCOMM 2017).** "The QUIC Transport Protocol: Design and Internet-Scale
  Deployment": "We estimate that 7% of Internet traffic is now QUIC"; QUIC "reduces latency of Google Search
  responses by 8.0% for desktop users and by 3.6% for mobile users, and reduces rebuffer rates of YouTube playbacks by
  18.0% for desktop users and 15.3% for mobile users"; design goal includes "limiting ossification of the protocol
  by middleboxes"; QUIC "currently accounts for over 30% of Google's total egress traffic in bytes".
  https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/46403.pdf (2017 numbers; date them.)
- **F8 [V] The tail at scale (Dean & Barroso, CACM 56(2), Feb 2013).** "consider a system where each server
  typically responds in 10ms but with a 99th-percentile latency of one second. If a user request is handled on just
  one such server, one user request in 100 will be slow (one second)"; "If a user request must collect responses from
  100 such servers in parallel, then 63% of user requests will take more than one second." Google example: 99th
  percentile for a single request 10 ms, for all requests to finish 140 ms, for 95% of requests 70 ms.
  https://doi.org/10.1145/2408776.2408794
- **F9 [V] Anycast BCP (RFC 4786, 2006)** "Operation of Anycast Services". https://www.rfc-editor.org/rfc/rfc4786
- **F10 [V] Web page size (HTTP Archive Web Almanac 2024, Page Weight).** "The median desktop homepage requested 76
  resources in 2022 and now requests 74"; median page weight October 2024: desktop 2,652 KB, mobile 2,311 KB.
  https://almanac.httparchive.org/en/2024/page-weight

## G. Still to verify (writers: add under Addenda when you need them)

- Akamai platform paper (Nygren, Sitaraman, Sun, SIGOPS OSR 2010) server and country counts — CNV so far.
- Middlebox ossification measurements (Honda et al., IMC 2011, "Is it still possible to extend TCP?") — CNV so far.
- Pakistan Telecom / YouTube BGP hijack, Feb 2008 (RIPE NCC case study) — CNV so far; security track may own it.
- TLS 1.3 handshake round trips (RFC 8446) — cite only via the security track once its FACTS exist.
- Wi-Fi / cellular link-layer retransmission (802.11) — CNV; out of the chain's scope.

## Addenda

(Writers append here: `### Addenda (writer NN)`, then items with tag, URL and a short quote.)

### Addenda (writer 02)

- **A5-note [V] RFC 894's own text has a typo on the maximum.** Read 2026-12-08: the sentence FACTS quotes as
  "The maximum length of the data field ... is 1500 octets" reads in the RFC itself "The minimum length of the data
  field of a packet sent over an Ethernet is 1500 octets, thus the maximum length of an IP datagram sent over an
  Ethernet is 1500 octets." The meaning (a 1,500-octet maximum) is clear from the second clause. Pages should
  paraphrase "at most 1,500 bytes" or quote only the second clause, never the first. https://www.rfc-editor.org/rfc/rfc894
- **A10 [V] Ethernet addresses and broadcast (RFC 894, 1984).** "This memo applies to the Ethernet (10-megabit/second,
  48-bit addresses)." "The broadcast Internet address ... should be mapped to the broadcast Ethernet address (of all
  binary ones, FF-FF-FF-FF-FF-FF hex)." Also: "If necessary, the data field should be padded (with octets of zero)
  to meet the Ethernet minimum frame size." https://www.rfc-editor.org/rfc/rfc894

- **A3a [V] PPP's 32-bit FCS is the standard CRC-32 (RFC 1662, Appendix C.3).** "The FCS-32 generator polynomial:
  x**0 + x**1 + x**2 + x**4 + x**5 + x**7 + x**8 + x**10 + x**11 + x**12 + x**16 + x**22 + x**23 + x**26 + x**32."
  (15 terms; the lookup table begins 0x00000000, 0x77073096, ...), i.e. 0x04C11DB7, reflected 0xEDB88320, as A6.
  https://www.rfc-editor.org/rfc/rfc1662
- **C3a [V] Stone & Partridge, rest of the conference abstract** (read 2026-12-08): authors "Jonathan Stone (Stanford
  University)" and "Craig Partridge (BBN Technologies)"; "Traces of Internet packets over the last two years show that
  1 in 30,000 packets fails the TCP checksum"; "the Internet has a wide variety of error sources which are not detected
  by link-level checksums"; "errors occur at all levels of the network". (Still no undetected-error rate, per
  CORRECTIONS.) https://conferences2.sigcomm.org/sigcomm/2000/conf/abstract/9-1.htm

### Addenda (writer 03)

- **A8 upgraded to [V] Ethernet origin.** Robert M. Metcalfe and David R. Boggs, "Ethernet: Distributed Packet
  Switching for Local Computer Networks", Communications of the ACM, July 1976 (Xerox PARC). Read 2026-12-08 in the
  digitized copy hosted by Cornell (https://www.cs.cornell.edu/courses/cs414/2004fa/papers/ethernet/ethernet.htm;
  note that copy's header prints "Vol. 19, No. 5"; ACM lists 19(7). Cite as "CACM, July 1976" without the issue.)
  Quotes: "With carrier detection we are able to implement deference: no station will start transmitting while
  hearing carrier. With deference comes acquisition: once a packet transmission has been in progress for an Ether
  end-to-end propagation time, all stations are hearing carrier and are deferring"; "The Aloha Network does not have
  carrier detection and consequently suffers a substantially higher collision rate"; interference detection:
  "Interference is indicated when the transceiver notices a difference between the value of the bit it is receiving
  from the Ether and the value of the bit it is attempting to transmit"; "Retransmission intervals are multiples of a
  slot, the maximum time between starting a transmission and detecting a collision, one end-to-end round trip
  delay"; "Each time a transmission attempt ends in collision, the controller delays for an interval of random length
  with a mean twice that of the previous interval ... This heuristic approximates an algorithm we have called Binary
  Exponential Backoff"; parameters of the experimental Ethernet: "Our choices of 1 kilometer, 3 megabits per second,
  and 256 stations". On ALOHA: "The Aloha Network at the University of Hawaii was originally developed to apply packet
  radio techniques for communication between a central computer and its terminals scattered among the Hawaiian
  Islands". DOI https://doi.org/10.1145/360248.360253
- **A9 stays [~]** (802.1D not read): the learning switch is taught as a mechanism only; no standard text quoted.

### Addenda (writer 04)

- **B1a [V] More IPv4 header fields (RFC 791).** "Time to Live: 8 bits ... every module that processes a datagram
  must decrease the TTL by at least one even if it process the datagram in less than a second ... The intention is to
  cause undeliverable datagrams to be discarded, and to bound the maximum datagram lifetime." "Protocol: 8 bits. This
  field indicates the next level protocol used in the data portion of the internet datagram." "Header Checksum: 16
  bits. A checksum on the header only. Since some header fields change (e.g., time to live), this is recomputed and
  verified at each point that the internet header is processed." "Total Length: 16 bits ... This field allows the
  length of a datagram to be up to 65,535 octets." "The maximal internet header is 60 octets, and a typical internet
  header is 20 octets". "Identification: 16 bits"; "Fragment Offset: 13 bits"; "The fragment offset is measured in
  units of 8 octets (64 bits)." Flags: "(DF) 0 = May Fragment, 1 = Don't Fragment"; "(MF) 0 = Last Fragment, 1 = More
  Fragments." "Source Address: 32 bits", "Destination Address: 32 bits". https://www.rfc-editor.org/rfc/rfc791
- **B2a [V] Longest match (RFC 4632 §5.1, §4.1).** "Forwarding in the Internet is done on a longest-match basis."
  On an organisation that changes provider without renumbering: it is "'punching a hole' in one of the original
  service provider's aggregated route advertisements ... this advertisement is preferred over provider aggregates
  because it is a longer match." https://www.rfc-editor.org/rfc/rfc4632
- **A11 [V] Routers fragment (RFC 894).** "Gateway implementations MUST be prepared to accept full-length packets
  and fragment them if necessary." https://www.rfc-editor.org/rfc/rfc894
- **A12 [V] IP inside an Ethernet frame, and ARP (RFC 894).** "IP datagrams are transmitted in standard Ethernet
  frames. The type field of the Ethernet frame must contain the value hexadecimal 0800." "Mappings between 32-bit
  Internet addresses and 48-bit Ethernet addresses could be accomplished through the Address Resolution Protocol
  (ARP)"; "The use of the ARP dynamic discovery procedure is strongly recommended." https://www.rfc-editor.org/rfc/rfc894

### Addenda (writer 05)

- **B4a [V] Split horizon and its limit (RFC 2453 §3.4.3, §3.4.4).** "it is never useful to claim reachability for a
  destination network to the neighbor(s) from which the route was learned"; "'Split horizon with poisoned reverse'
  includes such routes in updates, but sets their metrics to infinity." "Split horizon with poisoned reverse will
  prevent any routing loops that involve only two routers. However, it is still possible to end up with patterns in
  which three routers are engaged in mutual deception ... Split horizon cannot stop such a loop." On infinity = 16:
  "The designers of RIP believed that the protocol was unlikely to be practical for networks with a diameter larger
  than 15." https://www.rfc-editor.org/rfc/rfc2453
- **B7 upgraded to [V] Gao–Rexford.** L. Gao and J. Rexford, "Stable Internet Routing Without Global Coordination",
  IEEE/ACM Transactions on Networking 9(6), December 2001, pp. 681ff. Read 2026-12-08 (author copy
  https://www.cs.princeton.edu/~jrex/papers/ton01-stable.pdf). "A customer pays its provider for connectivity to the
  rest of the Internet, whereas peers agree to exchange traffic between their respective customers free of charge";
  "Under our guidelines, routing via a peer or a provider is never preferable to routing via a customer link"; export
  rules: "Exporting to a provider: ... an AS can export its routes and the routes of its customers, but can not export
  routes learned from other providers or peers. That is, an AS does not provide transit services for its provider."
  "Exporting to a customer: ... an AS can export its routes, as well as routes learned from its providers and peers."
  "Exporting to a peer: ... an AS does not provide transit services for its peers." "BGP itself does not constrain
  routing policies to ensure convergence."

### Addenda (writer 11)

- **D8a [V] Gettys' measurement context (same article, read 2026-12-08).** Title "Bufferbloat: Dark Buffers in the
  Internet", authors "Jim Gettys, Bell Labs, Alcatel-Lucent; and Kathleen Nichols, Pollere Inc." The 1.2 s figure was
  recorded "while moving 20 GB of data from my house to MIT". https://web.mit.edu/6.033/2015/wwwdocs/papers/gettys.pdf
- **D9a [V] CoDel's reasoning (RFC 8289, Nichols, Jacobson, McGregor, Iyengar; title "Controlled Delay Active Queue
  Management").** Standing queue: "A standing queue occurs when the minimum queue over the "long" time is non-zero".
  The 25-packet-window example: "Nothing can be inferred about the sending rate from the queue size, and any queue
  other than transient bursts only creates delays in the network." "At the heart of queue management is the notion of
  "good" queue and "bad" queue". "Instead of averages, we recommend tracking the minimum sojourn time; then, if there is
  one packet that has a zero sojourn time, there is no persistent queue." Control law: "The "next drop time" is
  decreased in inverse proportion to the square root of the number of drops since the drop state was entered, using the
  well-known non-linear relationship of drop rate to throughput to get a linear change in throughput".
  https://www.rfc-editor.org/rfc/rfc8289
- **D9b [V] FQ-CoDel (RFC 8290, title "The Flow Queue CoDel Packet Scheduler and Active Queue
  Management Algorithm").** Abstract: "It provides isolation for low-rate traffic such as DNS, web, and videoconferencing
  traffic." §1: "based on a modified Deficit Round Robin (DRR) queue scheduler ... with the CoDel AQM ... algorithm
  operating on each queue"; "each queue is set up to have a separate set of CoDel state variables"; "On dequeue,
  FQ-CoDel selects a queue from which to dequeue by a two-tier, round-robin scheme". https://www.rfc-editor.org/rfc/rfc8290
- **D10a [V] ECN response (RFC 3168, title "The Addition of Explicit Congestion Notification (ECN) to IP").** "Upon the
  receipt by an ECN-Capable transport of a single CE packet, the congestion control algorithms followed at the
  end-systems MUST be essentially the same as the congestion control response to a *single* dropped packet. For
  example, for ECN-Capable TCP the source TCP is required to halve its congestion window"; the receiver echoes it with
  "the ECN-Echo (ECE) flag in the TCP header". https://www.rfc-editor.org/rfc/rfc3168
- **D11a [V] BBR's mechanism (same article; CACM 60(2), Feb 2017 reprint at the course copy URL; title "BBR:
  Congestion-Based Congestion Control"; authors Neal Cardwell, Yuchung Cheng, C. Stephen Gunn, Soheil Hassas Yeganeh,
  Van Jacobson).** "A connection runs with the highest throughput and lowest delay when (rate balance) the bottleneck
  packet arrival rate equals BtlBw and (full pipe) the total data in flight is equal to the BDP (= BtlBw × RTprop)."
  "BBR paces every data packet"; "pacing_rate is BBR's primary control parameter. A secondary parameter, cwnd_gain,
  bounds inflight to a small multiple of the BDP". https://www2.cs.arizona.edu/classes/cs525/papers/BBR.pdf

### Addenda (writer 12)

- **E1a [V] Why DNS replaced HOSTS.TXT (RFC 1034 §2.1).** "Host name to address mappings were maintained by the
  Network Information Center (NIC) in a single file (HOSTS.TXT) which was FTPed by all hosts"; "The total network
  bandwidth consumed in distributing a new version by this scheme is proportional to the square of the number of hosts
  in the network"; organisations "had to wait for the NIC to change HOSTS.TXT to make changes visible to the Internet
  at large"; the design: "a hierarchical name space, with the hierarchy roughly corresponding to organizational
  structure, and names using "." as the character to mark the boundary between hierarchy levels."
  https://www.rfc-editor.org/rfc/rfc1034
- **E1b [V] Iterative vs recursive, glue (RFC 1034).** "The two general approaches to dealing with this problem are
  "recursive", in which the first server pursues the query for the client at another server, and "iterative", in which
  the server refers the client to another server and lets the client pursue the query. Both approaches have advantages
  and disadvantages, but the iterative approach is preferred for the datagram style of access." Recursive service is
  helpful for "a network where we want to concentrate the cache rather than having a separate cache for each client."
  Glue: "a zone contains "glue" RRs which are not part of the authoritative data, and are address RRs for the servers."
- **E1c [V] DNS over UDP and TCP (RFC 1035 §4.2).** "Messages carried by UDP are restricted to 512 bytes (not counting
  the IP or UDP headers). Longer messages are truncated and the TC bit is set in the header." "Queries sent using UDP
  may be lost, and hence a retransmission strategy is required." Recommended: "The client should try other servers and
  server addresses before repeating a query to a specific address of a server" and "the minimum retransmission
  interval should be 2-5 seconds." §4.2.2: "Messages sent over TCP connections use server port 53 (decimal). The
  message is prefixed with a two byte length field". https://www.rfc-editor.org/rfc/rfc1035
- **E2a [V] Negative caching (RFC 2308 abstract).** "A large proportion of DNS traffic on the Internet could be
  eliminated if all resolvers implemented negative caching." https://www.rfc-editor.org/rfc/rfc2308

### Addenda (writer 13)

- **E6a [V] NAPT costs, in RFC 3022's own words (title "Traditional IP Network Address Translator (Traditional
  NAT)").** Checksums: "modifications must include update of checksum in the TCP/UDP headers. This is because TCP/UDP
  checksum also covers a pseudo header which contains the source and destination IP addresses." ALGs: "FTP is the most
  popular ALG resident on NAT devices. Applications requiring ALG intervention must not have their payload encoded";
  §4.4 mentions "FTP PORT commands or PASV responses". State: "rerouted flows could fail at the time of switchover to
  the new NAT router"; "This solution has the disadvantage of taking away the end-to-end significance of an IP address,
  and making up for it with increased state in the network." https://www.rfc-editor.org/rfc/rfc3022
- **E7a [V] More of RFC 4787.** "REQ-1: A NAT MUST have an "Endpoint-Independent Mapping" behavior." Justification:
  "In order for UNSAF methods to work, REQ-1 needs to be met. Failure to meet REQ-1 will force the use of a UDP relay".
  Endpoint-Independent Filtering: "sending packets from the internal side of the NAT to any external IP address is
  sufficient to allow any packets back to the internal endpoint." "REQ-8: If application transparency is most
  important, it is RECOMMENDED that a NAT have an "Endpoint-Independent Filtering" behavior. If a more stringent
  filtering behavior is most important, it is RECOMMENDED that a NAT have an "Address-Dependent Filtering" behavior."
  REQ-3 a): "If the host's source port was in the range 1024-65535, it is RECOMMENDED that the NAT's source port be in
  that range." https://www.rfc-editor.org/rfc/rfc4787
- **E7b [V] NAT TCP idle timeout (RFC 5382).** "REQ-5: If a NAT cannot determine whether the endpoints of a TCP
  connection are active, it MAY abandon the session if it has been idle for some time. In such cases, the value of the
  "established connection idle-timeout" MUST NOT be less than 2 hours 4 minutes." https://www.rfc-editor.org/rfc/rfc5382
- **E8a [V] More of RFC 8200, and RFC 4291.** Header fields (§3): Version, Traffic Class, "20-bit flow label", Payload
  Length, Next Header, Hop Limit, Source and Destination Address; no checksum field. §5: "IPv6 requires that every link
  in the Internet have an MTU of 1280 octets or greater." §8.1: "Any transport or other upper-layer protocol that
  includes the addresses from the IP header in its checksum computation must be modified for use over IPv6, to include
  the 128-bit IPv6 addresses". RFC 4291 (IPv6 Addressing Architecture): "For all unicast addresses, except those that
  start with the binary value 000, Interface IDs are required to be 64 bits long". https://www.rfc-editor.org/rfc/rfc8200
  · https://www.rfc-editor.org/rfc/rfc4291

### Addenda (writer 14)

- **F1a [V] HTTP/1.1 pipelining rule (RFC 9112 §9.3.2, read 2026-12-08).** "A client that supports persistent
  connections MAY "pipeline" its requests (i.e., send multiple requests without waiting for each response). A server
  MAY process a sequence of pipelined requests in parallel if they all have safe methods ..., but it MUST send the
  corresponding responses in the same order that the requests were received." https://www.rfc-editor.org/rfc/rfc9112
- **F2a [V] HTTP/2 streams, frames and why headers are compressed (RFC 9113 §1, §2, §4.1, §5).** "HTTP fields are often
  repetitive and verbose, causing unnecessary network traffic as well as causing the initial TCP congestion window to
  quickly fill. This can result in excessive latency when multiple requests are made on a new TCP connection."
  "Specifically, it allows interleaving of messages on the same connection and uses an efficient coding for HTTP
  fields." "The resulting protocol is more friendly to the network because fewer TCP connections can be used in
  comparison to HTTP/1.x." "HTTP/2 also enables more efficient processing of messages through use of binary message
  framing." "Multiplexing of requests is achieved by having each HTTP request/response exchange associated with its own
  stream"; "A "stream" is an independent, bidirectional sequence of frames exchanged between the client and server
  within an HTTP/2 connection"; "All frames begin with a fixed 9-octet header followed by a variable-length frame
  payload." https://www.rfc-editor.org/rfc/rfc9113
- **F2b [V] HPACK (RFC 7541, 2015).** Abstract: "a compression format for efficiently representing HTTP header fields,
  to be used in HTTP/2." §1.1: "In the encoded form, a header field is represented either literally or as a reference
  to a header field in one of the header field tables." §2.3.2: "The dynamic table consists of a list of header fields
  maintained in first-in, first-out order." https://www.rfc-editor.org/rfc/rfc7541
- **TLS-RT [V] TLS 1.3 round trips, per coordinator RULING 3 (Security track FACTS E4, M-G2-3, M-G2-8; RFC 8446).**
  Count only: a full handshake is one round trip when the server accepts the client's key share; otherwise "the server
  corrects the mismatch with a HelloRetryRequest and the client needs to restart the handshake" (one more round trip).
  0-RTT: "saving a round trip at connection setup for some application data, at the cost of certain security
  properties"; "There are no guarantees of non-replay between connections." https://www.rfc-editor.org/rfc/rfc8446

### Addenda (writer 15)

- **F4a [V] More of RFC 9000 (read 2026-12-08).** Abstract: "QUIC provides applications with flow-controlled streams for
  structured communication, low-latency connection establishment, and network path migration." §13 (stream
  multiplexing): "Note that when data from multiple streams is included in a single QUIC packet, loss of that packet
  blocks all those streams from making progress." §5.1: "The primary function of a connection ID is to ensure that
  changes in addressing at lower protocol layers (UDP, IP) do not cause packets for a QUIC connection to be delivered to
  the wrong endpoint." §9: "The peer could experience NAT rebinding: a change of address due to a middlebox, usually a
  NAT, allocating a new outgoing port or even a new outgoing IP address for a flow. An endpoint MUST perform path
  validation (Section 8.2) if it detects any change to a peer's address, unless it has previously validated that
  address." §7: "QUIC relies on a combined
  cryptographic and transport handshake to minimize connection establishment latency." §12.3: "A QUIC endpoint MUST NOT
  reuse a packet number within the same packet number space in one connection." §13.3: "QUIC packets that are
  determined to be lost are not retransmitted whole ... Instead, the information that might be carried in frames is
  sent again in new frames as needed." https://www.rfc-editor.org/rfc/rfc9000
- **F5a [V] Retransmission ambiguity (RFC 9002 §4.2).** "TCP conflates transmission order at the sender with delivery
  order at the receiver, resulting in the retransmission ambiguity problem. QUIC separates transmission order from
  delivery order: packet numbers indicate transmission order, and delivery order is determined by the stream offsets in
  STREAM frames." §6.1.2 note: "TCP's RACK [RFC8985] specifies a slightly larger threshold, equivalent to 5/4, for a
  similar purpose." https://www.rfc-editor.org/rfc/rfc9002
- **F6a [V] QUIC-TLS handshake modes (RFC 9001 §2).** "A full 1-RTT handshake, in which the client is able to send
  application data after one round trip"; "A 0-RTT handshake, in which the client uses information it has previously
  learned about the server to send application data immediately. This application data can be replayed by an attacker,
  so 0-RTT is not suitable for carrying instructions that might initiate any action that could cause unwanted effects if
  replayed." §5.4: "Parts of QUIC packet headers, in particular the Packet Number field, are protected using a key that
  is derived separately from the packet protection key and IV." https://www.rfc-editor.org/rfc/rfc9001
- **F7a [V] More of Langley et al. 2017 (same PDF, read 2026-12-08).** "This paper describes pre-IETF QUIC design and
  deployment"; IETF work will "replace QUIC's cryptographic handshake with the more recent TLS 1.3". Why not TCP: "Any packet content not protected by end-to-end security, such as the TCP packet header,
  has become fair game for middleboxes to inspect and modify."
  "even modifying TCP remains challenging due to its ossification by middleboxes"; "simple protocol changes are now
  expected to take upwards of a decade to see significant deployment"; "TCP is commonly implemented in the Operating
  System (OS) kernel. As a result, even if TCP modifications were deployable, pushing changes to TCP stacks typically
  requires OS upgrades"; "firewalls tend to block anything unfamiliar for security reasons and Network Address
  Translators (NATs) rewrite the transport header". "While network bandwidth has increased over time, the speed of light
  remains constant." Design: "It encrypts and authenticates packets to avoid tampering by middleboxes and to limit
  ossification of the protocol"; "It allows connections to migrate across IP address changes by using a Connection ID
  to identify connections instead of the IP/port 5-tuple." Fallback: the client "races a QUIC and a TLS/TCP connection"
  and "If QUIC is blocked on the path ... the client uses the fallback TLS/TCP connection"; November 2016 video clients:
  "QUIC is successfully used for 95.3% of video clients attempting to use QUIC. 4.4% of clients are unable to use QUIC";
  "The remaining 0.3% of users are in networks that seem to rate limit QUIC and/or UDP traffic." CPU: "QUIC's server
  CPU-utilization was about 3.5 times higher than TLS/TCP"; after optimisation "approximately twice that of TLS/TCP".
  On TFO: "its deployment is limited due to middlebox interference and due to slow client OS upgrades."
  https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/46403.pdf
  Where the Search gain came from (§6): "This improvement comes primarily from reducing handshake latency"; "As the
  user's RTT increases, the impact of saving handshake round trips is higher"; "about 88% of QUIC connections from
  desktop achieve a 0-RTT handshake" (pre-IETF QUIC with Google's own crypto handshake; date it 2017).
  User space (§1): "We developed QUIC as a user-space transport with UDP as a substrate. Building QUIC in user-space
  facilitated its deployment as part of various applications and enabled iterative changes to occur at application
  update timescales. The use of UDP allows QUIC packets to traverse middleboxes."
  CPU sources (§6.7): "The three major sources of QUIC's CPU cost were: cryptography, sending and receiving of UDP
  packets, and maintaining internal QUIC state." Blocked clients (§7.2): "Manual inspection showed that these users are
  commonly found in corporate networks, and are likely behind enterprise firewalls."
  RFC 9000 §7, Figure 5 text: "the first packet is of type Initial, with packet number 0, and contains a CRYPTO frame
  carrying the ClientHello."

### Addenda (writer 16)

- **F8a [V] Hedged requests (Dean & Barroso, CACM Feb 2013; author-hosted PDF
  https://www.barroso.org/publications/TheTailAtScale.pdf, read 2026-12-08).** "Hedged requests. A simple way to curb
  latency variability is to issue the same request to multiple replicas and use the results from whichever replica
  responds first." "One such approach is to defer sending a secondary request until the first request has been
  outstanding for more than the 95th-percentile expected latency for this class of requests. This approach limits the
  additional load to approximately 5% while substantially shortening the latency tail." "in a Google benchmark that
  reads the values for 1,000 keys stored in a BigTable table distributed across 100 different servers, sending a
  hedging request after a 10ms delay reduces the 99.9th-percentile latency for retrieving all 1,000 values from 1,800ms
  to 74ms while sending just 2% more requests."
  Byline: "By Jeffrey Dean and Luiz André Barroso". On the fan-out table (individual-leaf-request finishing times for a
  large fan-out service tree): "The 99th-percentile latency for a single random request to finish, measured at the root,
  is 10ms. However, the 99th-percentile latency for all requests to finish is 140ms, and the 99th-percentile latency for
  95% of the requests finishing is 70ms, meaning that waiting for the slowest 5% of the requests to complete is
  responsible for half of the total 99%-percentile latency."
- **F9a [V] Anycast (RFC 4786, 2006, Best Current Practice).** "To distribute a service using anycast, the service is
  first associated with a stable set of IP addresses, and reachability to those addresses is advertised in a routing
  system from multiple, independent service nodes." "The service provided by each node is generally consistent
  regardless of the particular node chosen by the routing system to handle a particular request". On TCP: "there is a
  risk that different request packets associated with a single transaction might be delivered to more than one node.
  Services provided over TCP necessarily involve transactions with multiple request packets, due to the TCP setup
  handshake." https://www.rfc-editor.org/rfc/rfc4786
- **F11 [V] DNS answers tailored by location (RFC 7871, 2016, "Client Subnet in DNS Queries").** "Many Authoritative
  Nameservers today return different responses based on the perceived topological location of the user. These servers
  use the IP address of the incoming query to identify that location. Since most queries come from Intermediate
  Recursive Resolvers, the source address is that of the Recursive Resolver rather than of the query originator."
  "Increasingly, though, a class of Recursive Resolvers has arisen that handles query sources that are often not
  topologically close." Abstract: "an Extension Mechanisms for DNS (EDNS0) option that is in active use to carry
  information about the network that originated a DNS query and the network for which the subsequent response can be
  cached. Since it has some known operational and privacy shortcomings, a revision will be worked through the IETF".
  https://www.rfc-editor.org/rfc/rfc7871

### Addenda (writer 06)

- **C1a [V] What UDP says about itself (RFC 768, read 2026-12-08).** "delivery and duplicate protection are not
  guaranteed." Checksum: "the 16-bit one's complement of the one's complement sum of a pseudo header of information
  from the IP header, the UDP header, and the data"; "The pseudo header conceptually prefixed to the UDP header
  contains the source address, the destination address, the protocol, and the UDP length. This information gives
  protection against misrouted datagrams." "An all zero transmitted checksum value means that the transmitter
  generated no checksum (for debugging or for higher level protocols that don't care)." https://www.rfc-editor.org/rfc/rfc768
- **C3a [V] Stone & Partridge, rest of the conference abstract (read 2026-12-08).** "Analysis of 100,000 packets which
  fail the TCP checksum shows the Internet has a wide variety of error sources which are not detected by link-level
  checksums"; the categories "show that errors occur at all levels of the network." (CORRECTIONS still apply: no
  undetected-error rate.) https://conferences2.sigcomm.org/sigcomm/2000/conf/abstract/9-1.htm

### Addenda (writer 08)

- **C4a [V] More of RFC 9293 (read 2026-12-08).** "Sequence Number: 32 bits"; Acknowledgment Number: "the value of the
  next sequence number the sender of the segment is expecting to receive". §3.4.1: "how does the TCP implementation
  identify duplicate segments from previous incarnations of the connection?"; "the TIME-WAIT state limits the rate of
  connection reuse, while the initial sequence number selection described below further protects against ambiguity
  about which incarnation of a connection an incoming packet corresponds to"; "There are security issues that result
  if an off-path attacker is able to predict or guess ISN values"; the ISN clock "typically increments at least once
  every roughly 4 microseconds". §3.5: "The principal reason for the three-way handshake is to prevent old duplicate
  connection initiations from causing confusion"; Figure 8, "Recovery from Old Duplicate SYN": the old SYN is answered,
  the client "detects that the ACK field is incorrect and returns a RST (reset)", the server returns to LISTEN, and
  "When the original SYN finally arrives at line 6, the synchronization proceeds normally." FIN occupies sequence
  space: "The segment length (SEG.LEN) includes both data and sequence space-occupying controls."
  https://www.rfc-editor.org/rfc/rfc9293
- **C5a [V] RFC 6298 details (read 2026-12-08).** (2.2) first measurement: "SRTT <- R", "RTTVAR <- R/2"; §3: "RTT samples
  MUST NOT be made using segments that were retransmitted (and thus for which it is ambiguous whether the reply was
  for the first instance of the packet or a later instance). The only case when TCP can safely take RTT samples from
  retransmitted segments is when the TCP timestamp option [JBB92] is employed". RFC 9293 §3.8.3 summarises: "RFC 6298
  describes exponential backoff of RTO values, including keeping the backed-off value until a subsequent segment with
  new data has been sent and acknowledged without retransmission." https://www.rfc-editor.org/rfc/rfc6298
- **C7a [V] Why three duplicate acks (RFC 5681 §3.2).** "duplicate ACKs can be caused by the re-ordering of data
  segments by the network (not a rare event along some network paths [Pax97])." https://www.rfc-editor.org/rfc/rfc5681
- **C9a [V] Sequence wrap and PAWS (RFC 7323 §1.2, §5).** "A TCP sequence number contains 32 bits. At a high enough
  transfer rate of large volumes of data (at least 4 GiB in the same session), the 32-bit sequence space may be
  'wrapped' (cycled) within the time that a segment is delayed in queues." "Section 5 presents a different mechanism,
  which we call PAWS, to extend TCP reliability to transfer rates well beyond the foreseeable upper limit of network
  bandwidths. PAWS uses the TCP Timestamps option". https://www.rfc-editor.org/rfc/rfc7323

### Addenda (writer 09)

- **C4b [V] Window, zero-window probing, silly windows (RFC 9293, read 2026-12-08).** Window field: "The number of data
  octets beginning with the one indicated in the acknowledgment field that the sender of this segment is willing to
  accept." §3.8.6.1: "The sending TCP peer must regularly transmit at least one octet of new data (if available), or
  retransmit to the receiving TCP peer even if the send window is zero, in order to 'probe' the window"; "When the
  receiving TCP peer has a zero window and a segment arrives, it must still send an acknowledgment showing its next
  expected sequence number and current window (zero)"; "The transmitting host SHOULD send the first zero-window probe
  when a zero window has existed for the retransmission timeout period ... and SHOULD increase exponentially the
  interval between successive probes". §3.8.6.2: SWS is "a stable pattern of small incremental window movements
  resulting in extremely poor TCP performance"; receiver rule: keep RCV.NXT+RCV.WND fixed until the reduction
  "RCV.BUFF - RCV.USER - RCV.WND >= min( Fr * RCV.BUFF, Eff.snd.MSS )" with "Fr is a fraction whose recommended value
  is 1/2". https://www.rfc-editor.org/rfc/rfc9293
- **C9b [V] Window scale is negotiated in the SYN (RFC 7323 §2.1).** "The exponent of the scale factor is carried in a
  TCP option, Window Scale. This option is sent only in a <SYN> segment (a segment with the SYN bit on), hence the
  window scale is fixed in each direction when a connection is opened." https://www.rfc-editor.org/rfc/rfc7323
- **C11a [V] Why the B4 receive buffer was 8 MB (BBR paper, section "Google B4 WAN Deployment Experience"; course copy
  read 2026-12-08, CACM reprint text).** "Google's B4 network is a high-speed WAN (wide-area network) built using
  commodity switches." "We had expected even more improvement but discovered that 75% of BBR connections were limited
  by the kernel's TCP receive buffer, which the network operations team had deliberately set low (8MB) to prevent
  CUBIC flooding the network with megabytes of excess inflight (8MB/200ms intercontinental RTT ⇒ 335Mbps max
  throughput). Manually raising the receive buffer on one U.S.-Europe path caused BBR immediately to reach 2Gbps".
  https://www2.cs.arizona.edu/classes/cs525/papers/BBR.pdf
- **C12 [V] Linux receive-buffer auto-tuning (Documentation/networking/ip-sysctl.rst, torvalds/linux master, read
  2026-12-08).** tcp_moderate_rcvbuf: "If enabled, TCP performs receive buffer auto-tuning, attempting to
  automatically size the buffer (no greater than tcp_rmem[2]) to match the size required by the path for full
  throughput." "Default: 1 (enabled)". tcp_rmem max: "Calling setsockopt() with SO_RCVBUF disables automatic tuning of
  that socket's receive buffer size, in which case this value is ignored." "Default: between 131072 and 32MB,
  depending on RAM size." https://github.com/torvalds/linux/blob/master/Documentation/networking/ip-sysctl.rst

### Addenda (reviewer 15)

- **F4b [V] Migration resets congestion state (RFC 9000 §9.4, read 2026-12-08 from rfc9000.txt).** "The capacity
  available on the new path might not be the same as the old path. Packets sent on the old path MUST NOT contribute to
  congestion control or RTT estimation for the new path." "On confirming a peer's ownership of its new address, an
  endpoint MUST immediately reset the congestion controller and round-trip time estimator for the new path to initial
  values (see Appendices A.3 and B.3 of [QUIC-RECOVERY]) unless the only change in the peer's address is its port
  number. Because port-only changes are commonly the result of NAT rebinding or other middlebox activity, the endpoint
  MAY instead retain its congestion control state and round-trip estimate in those cases". https://www.rfc-editor.org/rfc/rfc9000
