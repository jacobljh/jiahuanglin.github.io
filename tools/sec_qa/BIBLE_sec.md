# BIBLE — "Security and Cryptography, from first principles"

Track folder: `all_lessons/security/` (flat: `NN_*.html`, `index.html`, `style.css`, `sec_lab.js`).
Kit: `tools/sec_qa/` — `lessons.json` (the chain, exact seam text), `FACTS_sec.md` (the only fact base),
`checks/NN.js` (one per lesson: recomputes every number the prose quotes, plus a widget oracle),
`proto/widgets.js` (node prototypes of every widget model, with results), `proto/test_lab.js` (the toy's test).
Gate: `node tools/consolidate/verify_track.js security tools/sec_qa/lessons.json "Security and Cryptography, from first principles" NN`.
Exemplars: `01_what_secure_means.html` (analytic widget + threat graph) and `06_key_agreement_in_public.html`
(toy-group widget). Copy their skeleton, voice, density and widget code style.

## 0. What this track is

Question: **what does it mean for a system to be secure, and how do the building blocks — cryptography, isolation,
careful code — actually deliver it?** One forced chain of 18 lessons. Every lesson exists because the previous one
left a specific attacker standing; every section inside a lesson is forced by the one before.

**The engine (verbatim; every lesson serves it):**
> Security is always relative to a threat model: who attacks, what they can do, and what is protected.
> Cryptography turns protecting a lot of data into protecting a small key.
> Isolation and least privilege limit what any one failure can reach.

Short form for prose: *name the attacker, shrink the secret, shrink the blast radius.* Lessons 2–10 shrink the
secret; 11–12 make people's secrets survive people; 13–17 shrink the blast radius; 18 uses all of it.

Audience: an engineer who reads JavaScript or C, knows processes, pointers and HTTP, has met modular arithmetic.
English. Plain, concrete, derivation-first. Numbers over adjectives. Builds on the Operating Systems and Networking
tracks (processes, address spaces, privilege modes; packets, TCP, DNS); link back to them once the coordinator wires
their final file names (see §7).

## 1. Red lines (a lesson that breaks one is rejected)

1. **Defensive and educational only.** Attacks are explained at the level of mechanism and shown only in
   self-contained toy simulations that run inside the page (the 16-byte simulated stack, the 32-bit toy cipher, the
   toy group). Never: working exploit code, shellcode, payload strings aimed at real software, real memory addresses
   or offsets, step-by-step instructions against a real product, service, network or person, phishing templates or
   real look-alike domains. Named example hosts use reserved names (`example`, `.example`, `example.com`, `.test`).
2. **Toy parameters only, labelled insecure on the page**, next to the widget (a `callout bad` "Toy, not tool" as in
   lesson 06, or a sentence in the hint). Where it applies (lessons 03, 04, 05, 06, 07, 09, 10, 11), say plainly that
   real systems use vetted libraries and standard parameters, and that one does not invent ciphers or protocols.
3. **Widgets never execute input.** No `innerHTML`, `eval`, `new Function`, `document.write` with any string a
   reader or a toy attacker controls. Injection lessons (16) parse inputs with a toy tokenizer and *show* the token
   stream; output goes through `textContent` or canvas `fillText`.
4. **Facts only from `FACTS_sec.md`, [V] items only.** Respect its DO NOT CLAIM list literally. Named incidents and
   CVEs only from FACTS. If you need a fact that is not there, read the primary source (RFC, NIST, paper, CVE record,
   vendor doc), then append it under `## M. Addenda (writer NN)` with tag, URL and a short quote. Never cite item
   codes in a page; cite the source by name and link it in the Sources callout.
5. **No real private individuals.** Alice, Bob, Eve, Mallory are the field's placeholders. Real people appear only
   as authors of cited work.
6. **Every number you compute is node-checked.** `tools/sec_qa/checks/NN.js` prints every number the prose, tables,
   takeaway and prompts quote, and drives the widget with dom_probe to check that the page prints the same (see
   checks/01.js and 06.js). Attacker speeds are **assumptions stated as such** ("suppose 10<sup>9</sup> keys per
   second"), never presented as measured facts (§5).
7. **Deterministic widgets.** No `Math.random`, no `Date`. Seeds go through `SEC.rng(seed)`, which hashes the seed
   and discards the first draw. Same input, same picture.
8. **Pronoun-neutral.** "they", "the authors", "the Chromium team". Never he/she for a generic person.
9. **No LaTeX.** HTML math: `<span class="math">g<sup>ab</sup> mod p</span>`, block formulas `<p class="math block">`.
10. **No working vocabulary in pages:** no TODO, BIBLE, FACTS, "spec", "writer".
11. **Toy honesty.** When the toy agrees with the literature, say it *illustrates*; when it does not (§6 toy truths),
    say so and teach from the analytic argument or the cited source.
12. **Machine rule.** Heavy checks only through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`,
    one per call, never in the background, never in parallel. `node` on one check script and verify_track.js on
    one lesson are light.

## 2. Page skeleton (copy lesson 01 / 06; the verifier enforces it)

```
<!doctype html> … <title>NN · Short | Security and Cryptography, from first principles</title>
<link rel="stylesheet" href="style.css"> + the two theme lines exactly as in 01
<header class="topnav"><div class="inner"><a class="crumb-link" href="../index.html">Fundamentals</a><span class="crumb">/</span>
  <a class="crumb-link" href="index.html">Security &amp; Cryptography</a><span class="crumb">/</span><span class="crumb">NN · Short</span>
  <span class="step-pill">lesson N / 18</span></div></header>
<main>
<h1>Short</h1>
<p class="subtitle">two or three sentences: the problem and the answer</p>
<div class="callout source-note"><div class="label">The thesis, here</div>…</div>
<div class="callout"><div class="label">Linear position</div><div class="chain">
  <span><b>Forced by NN</b>{forcedBy}</span><span class="this"><b>This step</b>{thisStep}</span><span><b>Forces NN</b>{forces}</span></div></div>
<div class="callout"><div class="label">The plan</div>(1)…(n)</div>
<h2>1 · …</h2> … 5–7 numbered sections
<div class="widget" id="wNN"> .title .hint .controls <canvas id="wNN-canvas"> .readout(.metric>.k+.v) <details><summary>Show the core JS</summary>…</div>
<h2>Where this points next</h2>  (lands on lessons.json "forces", ideally quoting it)
<div class="callout ok"><div class="label">Takeaway</div>…</div>
<h2>Interview prompts</h2><ul class="prompt-list"> 6–8 <li>question <em>(§n — answer)</em></li></ul>
<div class="callout source-note"><div class="label">Sources</div>…</div>
<footer class="lesson-nav"> prev / next (01's prev and 18's next are index.html) </footer>
</main>
<script src="sec_lab.js"></script>   (if the widget uses the lab)
<script> … </script>
```
- Chain text verbatim from lessons.json (18 has no Forces: `<span><b>Closes</b>the track</span>`).
- Exactly one `.widget` with a canvas; the **first range slider** must change a readout (dom_probe). Checkboxes and
  selects are driven too.
- Size 22–45 KB. Classes: `callout`, `callout ok`, `callout bad`, `callout source-note`, `topic-grid/topic-card`,
  tables, `math`, `math block`. No page-level layout or typography CSS (the site layer styles everything).
- Widget ids prefixed `wNN-`; `fit()` with devicePixelRatio, `css()` colour lookup, `$()` helper, cache per setting;
  under ~1 s per interaction (time it in node).

## 3. The chain (exact seam text in lessons.json)

| # | file | inherits → builds |
|---|------|-------------------|
| 01 | what_secure_means | "secure" is empty → threat model; one path beats many; the three moves |
| 02 | the_one_time_pad | a reader on the wire → XOR with a one-use key, perfect secrecy; reuse leaks m1⊕m2 |
| 03 | block_ciphers_and_modes | key as long as data → short key, keyed permutation, ECB vs CBC/CTR, key length vs brute force |
| 04 | hashes_and_macs | ciphertext is malleable → hashes (preimage, birthday 2^(n/2)), MACs, HMAC |
| 05 | authenticated_encryption | combining by hand breaks → AEAD (GCM, ChaCha20-Poly1305); nonces never repeat |
| 06 | key_agreement_in_public | no shared key → Diffie–Hellman; honest 2b vs exponential; MITM |
| 07 | signatures | MITM on DH → trapdoor key pairs, textbook RSA, hash-then-sign, signed key shares |
| 08 | certificates | whose key? → signed name-to-key statements, chains, roots, expiry, revocation, CT |
| 09 | tls13 | assemble it → 1-RTT handshake, transcript signature, Finished MAC, forward secrecy, 0-RTT caveat |
| 10 | end_to_end | the server reads all → E2EE, X3DH, Double Ratchet, MLS; what a stolen device exposes |
| 11 | passwords | people hold passwords, not keys → salted slow memory-hard hashing, online limits, guessing arithmetic |
| 12 | phishing_and_passkeys | passwords get typed into fakes → relay model, OTP/push fail, origin-bound passkeys |
| 13 | memory_unsafe_code | the software is the door → toy stack overflow, toy use-after-free, the 70% share |
| 14 | mitigations | bugs will remain → canary, NX, ASLR, CFI as probabilities; memory-safe languages |
| 15 | least_privilege | some bug will succeed → privilege separation, complete mediation, capabilities, sandboxes |
| 16 | the_web | the browser is the everyday sandbox → origins, XSS, SQL injection, CSRF as confused deputy |
| 17 | side_channels | logical boundaries share hardware → timing, cache, Spectre; constant time, site isolation |
| 18 | capstone | everything → threat-model a password manager with cloud sync, end to end |

Why this order (the seam tests that decided it): the crypto arc follows the attacker's capabilities in order (reads →
changes → no prior key → impersonates in the middle → which key is real → one protocol → the server itself), so each
primitive answers exactly the capability the previous one left. Passwords come *after* E2EE, not before ciphers,
because the forcing fact is "keys are 128 bits on devices; people remember passwords" — and because hashing (04) and
slow KDFs need to exist first. Phishing sits next to passwords (same attacker, a person in the loop) and passkeys need
signatures (07) and origins (previewed, taught in 16). The code arc runs bug → make it costly → contain it → the
everyday container (the browser) → what leaks across containers anyway. Least privilege comes before the web so CSRF
can be taught as a confused deputy and the same-origin policy as a sandbox rule.

## 4. Per-lesson specs

Section lists are guidance; seams, widget model, numbers and facts are requirements. "Cites" lists FACTS items.
"Proto" is what `node tools/sec_qa/proto/widgets.js NN` printed on 2026-12-07 — re-run with your exact settings.

### 01 — What "secure" means (written; exemplar)
- Widget: threat board on `SEC.systems.notes` + weakest-link sliders. Numbers in checks/01.js.

### 02 — The one-time pad
- Job: the best possible answer to a reader, and its price. Sections: (1) XOR as the only operation needed (its
  truth table; XOR with the same key twice is the identity); (2) perfect secrecy, derived: for any ciphertext and any
  candidate plaintext of the same length exactly one key maps one to the other, so with a uniform key the ciphertext
  says nothing (Shannon's definition and his "same number of possible keys" result, A2); (3) the price: key bits =
  message bits, the key must be truly random and shared in secret beforehand (8,388,608 key bits for a 1 MiB message);
  (4) the two-time pad: c1⊕c2 = m1⊕m2, the key cancels; crib-dragging a guessed word recovers fragments of the other
  message; (5) [optional, hedged] Venona only if a writer upgrades B7 to [V]; (6) the forcing move: a short secret.
- Widget: two toy messages and a seeded random key (SEC.rng); select "one message / two messages under one key";
  a "candidate plaintext" select shows the key that would explain the ciphertext (perfect secrecy, visibly); in
  two-time mode, a crib slider (position) slides " the " across c1⊕c2 and shows the other message's bytes there,
  marking positions where the result is all lowercase letters/space. Canvas: byte strips (c1, c2, c1⊕c2, crib hit).
  Readouts: key length = message length, readable crib positions, bytes recovered.
- Numbers: messages "meet me at the north gate at nine" / "the password is under the red mat" (33 bytes each),
  key seed 2. Proto: crib " the " over 29 positions → exactly 2 readable positions, 10 → "rd is" and 21 → "gate ",
  both genuine. Any candidate plaintext has a key. 1 MiB → 8,388,608 key bits.
- Cites: A2, (A1 for "the key is the only secret"), B7 only if upgraded.

### 03 — Block ciphers and modes
- Job: stretch a short key; the mode is part of the security. Sections: (1) a keyed permutation on fixed-size
  blocks; the toy 4-round Feistel on 32-bit blocks (`SEC.block`), why a Feistel network is invertible whatever the
  round function; AES is the real one (128-bit blocks, 128/192/256-bit keys, B2); (2) brute force sets the key size:
  2<sup>k</sup> keys; the toy's 20-bit key falls in milliseconds in the browser (proto: 1,048,576 keys in 13 ms; one
  known pair singles out the key); 56-bit DES fell to the EFF machine in under 3 days for under $250,000 in 1998 (B3);
  at an assumed 10<sup>9</sup> keys/s, 2<sup>56</sup> takes 2.28 years and 2<sup>128</sup> takes 1.08×10<sup>22</sup>
  years (1.08×10<sup>19</sup> at 10<sup>12</sup>/s); (3) ECB encrypts equal blocks to equal blocks (B1 quote): the toy
  padlock image keeps its shape — 97.1% of its 384 blocks repeat in plaintext and in ECB; (4) CBC (chain with an IV)
  and CTR (encrypt a counter, XOR the stream) remove repeats (0.0%); CTR needs distinct counters (B1), the IV/nonce
  rules preview lesson 5; (5) the 32-bit toy block is itself a weakness (blocks start repeating after ~2<sup>16</sup>),
  which is why real blocks are 128 bits; the same ciphers encrypt disks at rest, which answers lesson 1's laptop
  thief (one sentence; lesson 1 points here); (6) the forcing move: CTR's bit-for-bit malleability.
- Widget: mode select (ECB / CBC / CTR), key-size slider (first slider; 8–32 bits) with the brute-force readout,
  canvas = toy image | ciphertext image (bytes as grey levels), readouts: repeated blocks %, keys to try, time at the
  assumed rate, toy brute force actually run for ≤ 20 bits (time it; cache).
- Toy: `SEC.toyImage()` (48×32), `SEC.ecb/cbc/ctr`, `SEC.repeatedBlocks`. Key 0xBEEF, IV 77, nonce 1 in proto.
- Cites: B1, B2, B3. Say "don't build your own cipher; use AES or ChaCha20 from a vetted library".

### 04 — Integrity: hashes and MACs
- Job: detect change. Sections: (1) malleability in CTR, shown: flipping bits by "1"⊕"9" = 8 at byte 4 turns
  "PAY 100 TO BOB" into "PAY 900 TO BOB" (proto, key 0x1234, nonce 9); (2) a hash: properties (preimage, second
  preimage, collision), why a checksum fails (anyone can recompute it); (3) the birthday bound derived: with n-bit
  outputs, the first collision comes after about √(π/2 · 2<sup>n</sup>) tries; toy 24-bit hash (SHA-256 truncated,
  `SEC.toyHash`): proto mean 5,070 vs predicted 5,134 over 200 seeds (16 bits: 327 vs 321; 20 bits: 1,278 vs
  1,283); real: SHA-256's ~2<sup>128</sup>; SHA-1's published collision cost 2<sup>63.1</sup> compression calls and
  6,500 CPU-years + 100 GPU-years (C3); MD5 unacceptable where collision resistance is needed (C4); (4) a MAC: a keyed
  tag; forging a t-bit tag by guessing succeeds with 2<sup>−t</sup> per try (2<sup>−64</sup> = 5.42×10<sup>−20</sup>);
  (5) why not H(key ‖ message): for SHA-256 and other Merkle–Damgård hashes the output is the internal state, so
  anyone can extend a tagged message (mechanism only, toy-level: show the state continuing, no code against a real
  service); HMAC's nested construction (C2 formula) fixes it; (6) forcing move: two keys, two algorithms, an order.
- Widget: mode select (flip a ciphertext bit with no MAC / with HMAC / birthday search); in birthday mode a bits
  slider (first slider, 12–24) runs seeded searches and plots tries vs √(π/2·2<sup>n</sup>); readouts: plaintext after
  flip, tag verifies?, tries to collision, predicted. Keep ≤ ~0.5 s per change (24 bits ≈ 2 ms per search).
- Cites: C1, C2, C3, C4.

### 05 — Authenticated encryption and nonces
- Job: one primitive, one rule. Sections: (1) three ways to combine encryption and a MAC; encrypt-then-MAC is the one
  that never decrypts unauthenticated data (mechanism argument; no padding-oracle recipes); (2) AEAD as an interface:
  key, nonce, plaintext, associated data → ciphertext + tag; decrypt returns plaintext or "invalid" (B5); AES-GCM
  and ChaCha20-Poly1305 (B4, B6); (3) the nonce rule, quoted (B5, B6), and why: CTR keystream reuse is lesson 2's
  two-time pad again (proto: ca⊕cb = a⊕b), and for GCM a repeat also undermines authentication ("compromise the
  security assurance almost entirely", B4 — do not describe forgery algebra beyond that); (4) choosing nonces:
  counters (never repeat while state is kept), random 96-bit (collision probability ≈ N²/2<sup>97</sup>: N = 2<sup>32</sup>
  → 1.16×10<sup>−10</sup>, which is why SP 800-38D caps random-IV invocations at 2<sup>32</sup> per key, B4), and the
  toy's 16-bit nonces (first repeat after ~341 messages in proto vs √(π/2·65536) = 321); 32-bit random nonces reach
  50% after 77,163 messages; (5) associated data: authenticate headers you cannot encrypt; (6) forcing move.
- Widget: nonce strategy select (counter / random 96-bit / random 32-bit / toy 16-bit) × messages-per-key slider
  (log scale, first slider): canvas = P(any repeat) curve with the current point; plus a toy demo strip encrypting two
  messages with `SEC.ctr` + `SEC.hmac` (encrypt-then-MAC) and showing what a repeat reveals. Readouts: P(repeat),
  messages to 50%, tampered message accepted? (always "rejected").
- Cites: B4, B5, B6 (+ B1 for CTR). "Use an AEAD from a library; never manage CTR+MAC by hand."

### 06 — Agreeing on a key in public (written; exemplar)
- Widget: `SEC.safePrimeBelow`, `SEC.powmod`, `SEC.dlogBrute`, `SEC.dlogBSGS`; MITM toggle. Numbers in checks/06.js.

### 07 — Public keys and signatures
- Job: something only Alice can produce and anyone can check. Sections: (1) what is needed: a key pair where the
  public half verifies and cannot sign; a trapdoor one-way function; (2) textbook RSA with p = 61, q = 53: n = 3233,
  φ = 3120, e = 17, d = 2753 (e·d ≡ 1 mod φ, derive d with the extended Euclidean algorithm); encrypt 65 → 2790 →
  65; why it works (Euler) at the level of the toy; (3) signing = applying the private exponent to a hash;
  verifying = public exponent; tamper → fails (proto: 11-bit toy hash 1517 → sig 2403 verifies; altered message
  hash 12 fails); (4) why hash-then-sign and padding: textbook RSA is multiplicative, sig(2)·sig(3) mod n = 2902 =
  sig(6) (proto), so raw RSA lets anyone forge signatures on products; RSASSA-PSS and RSAES-OAEP are what RFC 8017
  requires for new applications (D6); Ed25519 as the modern signature (D7) — name only; (5) the attacker's route:
  factor n; trial division cost ~√n (proto: 32-bit n in 32,759 steps, 48-bit n in 7.7 M steps / 91 ms); real RSA
  needs 3,072 bits for 128-bit security (D3); (6) signed DH: Alice signs her g<sup>a</sup>; Mallory's substitute no
  longer verifies — if Bob has Alice's real public key. Forcing move.
- Widget: prime-pair select (61·53, 1009·1013 with e = 65537, …), message select, "tamper" checkbox, "Mallory swaps
  the public key" checkbox; canvas = the modular arithmetic as a strip of steps + a log plot of trial-division steps
  vs bits of n; readouts: n, d, signature, verifies?, factoring steps. BigInt (`SEC.rsa`). Note: e = 17 fails for
  some prime pairs (gcd(e, φ) ≠ 1); `SEC.rsa.keygen` returns null — use 65537 for those (proto hit this).
- Cites: D3, D6, D7 (D8 CNV: do not cite the 1978 paper unless verified).

### 08 — Whose key is it? Certificates
- Job: bind names to keys with someone else's signature. Sections: (1) the problem restated: Bob needs a reason to
  believe a public key is Alice's; (2) a certificate = issuer's signature over (subject name, public key, validity,
  …), X.509 (E1); chains to a root in the browser's store; why intermediates exist (roots kept offline — say only as a
  design reason, no stats); (3) the checks, each answering an attack: signature chain (forged certificate), name
  match (a valid certificate for the wrong site), validity dates, revocation; (4) lifetimes as damage control: a key
  stolen at a random time stays usable L/2 on average: 398 days → 199, 47 → 23.5 (proto), the CA/B Forum's SC-081
  schedule (398 → 47 days by March 2029, E3; do not quote intermediate steps); (5) the CA problem: any trusted CA can
  sign any name; Certificate Transparency makes issuance public so mis-issuance is visible (E2); (6) forcing move.
- Widget: a toy chain (root in store → intermediate → leaf), signatures with toy RSA over `SEC.toyHash`; select a
  presented certificate scenario (valid / wrong name / expired / revoked / unknown root / swapped key) and a "today"
  slider; canvas = the chain with each check lit pass/fail; readouts: verdict, first failing check, days of exposure.
  Proto: all six scenarios give the expected verdicts with keygen(1009,1013,65537) etc.
- Cites: E1, E2, E3. DigiNotar is CNV: do not name it.

### 09 — TLS 1.3
- Job: assemble lessons 4–8 into one round trip. Sections: (1) the goals from the abstract (E4): no eavesdropping,
  tampering or forgery; (2) the flights: ClientHello with key share → ServerHello with key share, then encrypted
  {Certificate, CertificateVerify, Finished} → client Finished + request; derive keys with HKDF (C5, E4); (3) each
  message against an attacker: key shares vs reader (06), CertificateVerify = signature over the whole transcript vs
  middleman (07, E4 quote), certificate vs impostor (08), Finished = MAC over the transcript vs tampering (04); in the
  toy, swapping Y makes the old signature fail to verify over the new transcript (proto: false); (4) forward secrecy:
  static-RSA key transport vs ephemeral (EC)DHE when the server key leaks later (10 of 10 recorded sessions readable
  vs 0 of 10), and TLS 1.3 removed static RSA/DH (E4); (5) latency: first response byte at RTT r = 3r with TCP + TLS
  1.3 vs 4r with TLS 1.2's two-round-trip handshake (100 ms → 300 vs 400 ms), 0-RTT resumption 2r, with the replay
  caveat (E4); TCP and QUIC belong to the Networking track — link it; (6) RFC 9846 (July 2026) republishes TLS 1.3
  (E5); forcing move: the server is an endpoint.
- Widget: an animated (on-change, not timer) handshake ladder: version select (TLS 1.2 full / TLS 1.3 / TLS 1.3
  0-RTT), RTT slider (first slider), "attacker swaps the key share" and "server key leaks later" checkboxes; uses a toy
  handshake from the lab (DH + RSA signature + HMAC Finished, proto numbers X=604966 Y=39589 K=374073 at seed 909);
  readouts: time to first response byte, which check fails under attack, past sessions readable after a leak.
- Note "TLS 1.2 full handshake = 2 round trips" is derived from the message flow of RFC 5246; if quoted as a fact,
  add RFC 5246 to Addenda first.
- Cites: C5, E4, E5 (+ D2 for X25519 as the usual key share).

### 10 — End-to-end encryption and ratchets
- Job: take the server out of the trusted set. Sections: (1) the threat model changes: the server (or anyone who
  breaches it) reads all TLS-terminated plaintext; (2) E2EE: keys on devices, server relays ciphertext; the hard part
  is that the other party may be offline — X3DH (F1: "designed for asynchronous settings") at mechanism level
  (prekeys published on the server, signed); (3) forward secrecy and break-in recovery as defined in F2; a KDF chain
  with HMAC (proto: three chained keys) deletes old keys; a DH ratchet adds fresh entropy so a stolen state heals;
  (4) the count (proto, N = 40 messages, compromise at 20, a reply every 5): TLS-only → 40 exposed (to the server),
  one static E2EE key → 40, symmetric ratchet only → 20 (future), Double Ratchet → 5; (5) groups: MLS (F3, "two to
  thousands"); (6) what E2EE does not hide (metadata, the endpoints themselves: a compromised device reads
  everything shown on it) and key verification (safety numbers) as lesson 8's problem again; forcing move: keys
  live on devices, people remember passwords.
- Widget: scheme select (TLS only / static E2EE / symmetric ratchet / double ratchet), compromise-time slider (first
  slider), reply-burst slider; canvas = a message timeline coloured readable/protected, ratchet steps marked;
  readouts: messages exposed, which party reads them. Uses `SEC.hmac` for the chain.
- Cites: F1, F2, F3 (+ E4). PQXDH: name only (F2 mentions it); FIPS 203 only via Addenda.

### 11 — Passwords
- Job: secrets chosen by people. Sections: (1) the brute-force arithmetic for human secrets, entropy derived:
  8 random lowercase = 37.6 bits, 15 random lowercase = 70.5, 4 words from 7,776 = 51.7, 6 words = 77.5 (proto) — and
  why chosen passwords are far weaker than their length (a toy Zipf population); (2) storage, step by step against a
  stolen database: plaintext → fast hash (one guess tests every user, precomputed tables) → salted (cost multiplied by
  users, tables useless) → slow and memory-hard (Argon2id, scrypt; G2, G3; PBKDF2 G4 with its caveat) — NIST: salt
  ≥ 32 bits, cost "as high as practical" (G1); (3) the toy population (10,000 users; 70% from a Zipf(1.0) list of
  10<sup>6</sup> common passwords, 30% random 12-character): at an assumed 10<sup>10</sup> fast hashes/s for a day,
  71.0% fall whether salted or not (the dictionary is exhausted either way — salt's gain is cost × users and no
  tables), a 100 ms slow hash on one core cuts it to 25.0%; (4) online guessing: 100 failed attempts before lockout
  (G1) still yields 25.7% in the toy, which is why blocklists of common passwords matter (G1) and why length ≥ 15 for
  single-factor (G1); no composition rules, no forced rotation (G1 quotes); (5) the forcing move: the user types it.
- Widget: storage select × attacker-rate slider (log, first slider; labelled "assumed") × hash-cost slider; canvas =
  fraction cracked vs guesses per user with the population's CDF; readouts: guesses per user per day, % cracked,
  entropy of a generated example. **Toy truth:** with few users and a fast hash, salting alone does not reduce the
  cracked fraction in a day; teach salt as cost-per-user and the slow hash as the real lever.
- Cites: G1, G2, G3, G4. DO NOT CLAIM hardware cracking rates.

### 12 — Phishing, second factors and passkeys
- Job: a person in the loop. Sections: (1) phishing as a relay (mechanism, no templates): the look-alike page
  forwards what the user types to the real site in real time; (2) one-time codes: TOTP (G5, 30 s step, 6 digits)
  stops password reuse and blind guessing (100 tries → 10<sup>−4</sup>) but a relay forwards the code inside its window;
  push approval invites fatigue: P = 1 − (1 − a)<sup>k</sup> (a = 0.1, 20 prompts → 87.8%; proto); (3) passkeys:
  WebAuthn credentials are scoped to the relying party and the browser puts the origin it actually visited into the
  signed client data; the relying party verifies it (G6 quotes) — the toy signature over "https://bank.example.evil|
  challenge" does not verify as "https://bank.example|challenge" (proto: false); (4) the standards' verdict: passwords
  are not phishing-resistant, AAL3 needs phishing resistance (G1); CISA's "gold standard" (G7); syncable passkeys
  (G1 Appendix B mention); (5) what remains (account recovery, a compromised device); forcing move.
- Widget: method select (password / + code / + push / passkey) × "user fooled" checkbox × prompts slider (first
  slider, for push); canvas = the relay sequence diagram user → fake origin → real origin with what passes; readouts:
  attacker success, why. Signature via toy RSA over `SEC.toyHash`.
- Cites: G1, G5, G6, G7. Hosts: `bank.example` and `bank.example.evil` only.

### 13 — When code does more than it says
- Job: the software as the door, at mechanism level. Sections: (1) memory safety defined: every access stays inside
  the object it was meant for, while the object exists; C/C++ check neither (link cpp 02/04/19, rust 01);
  (2) spatial: the 16-byte frame (`SEC.machine`: buf 8 | canary 2 | saved FP 2 | return 2 | arg 2); an unchecked copy
  of 5 bytes returns normally, 14 bytes of filler crash (ret 0x4141), a crafted 14-byte toy input redirects to the toy
  `grant_admin()` at 0x1080, and a toy "inject" input points the return into the buffer (proto); 12 bytes separate
  buf[0] from the return address; (3) Heartbleed as the over-read sibling (H4, H5): a length field trusted (mechanism
  only); (4) temporal: use-after-free on `SEC.heap` — freed session slot reused by attacker bytes, stale pointer reads
  role = 1 (proto); (5) the scale: ~70% of Chromium high-severity bugs, half of those use-after-free (H1); ~70% of
  Microsoft's CVEs (H2); (6) forcing move.
- Widget: mode select (stack / heap), input select (name / long / crafted reuse / crafted inject), canvas = the 16
  bytes before/after with the regions labelled, control-flow arrow to the toy function; readouts: bytes written,
  return address, outcome. No real addresses; the toy's addresses are labelled toy.
- Cites: H1, H2, H4, H5.

### 14 — Mitigations and memory-safe languages
- Job: make each bug costly; then remove the class. Sections: (1) canaries (H6): the toy 2-byte canary → a blind
  overwrite survives 1 in 65,536 (proto: 1 hijack in 51,200); real canaries are wider (no figure, DO NOT CLAIM);
  (2) NX/W^X: the inject input faults; (3) ASLR as entropy: the toy's b bits → hit chance 2<sup>−b</sup> per attempt,
  restarting services let attackers retry (proto: 4 bits → 3,136 of 51,200; 8 bits → 193; expected attempts 2<sup>b−1</sup>);
  leaks of one pointer collapse it (mechanism); (4) CFI (H7): the return must go to a valid site → abort; (5) the
  arms race argument and its end: memory-safe languages make the bug class impossible; Android's share fell from 76%
  (2019) to 24% (2024) as new code moved to memory-safe languages, because vulnerabilities decay with code age (H3);
  link the Rust track; (6) forcing move: some bug still succeeds.
- Widget: same machine; checkboxes canary / NX / CFI / bounds check, ASLR bits slider (first slider, 0–8), input
  select, "attempts" slider (log, up to ~50k — 7 ms in node); canvas = outcome histogram (hijack / crash / abort /
  fault / rejected) and the frame; readouts: hijack rate per attempt, expected attempts, outcome of one run.
- Cites: H3, H6, H7 (+ H1/H2 recalled).

### 15 — Least privilege and sandboxes
- Job: contain the compromise. Sections: (1) the principles as tools, quoted (A3: least privilege, complete
  mediation, fail-safe defaults, separation of privilege, economy of mechanism); (2) blast radius as a number: a toy
  mail service, monolith (every component holds every right: 5 of 5 assets per compromise) vs split and sandboxed
  (parser 0, web 2, auth 1, billing 1 → expected 1.00 vs 5.00; proto); (3) ambient authority and the confused deputy
  (A4, the (SYSX)BILL story) → capabilities: pass the right with the request; (4) sandboxes in practice at mechanism
  level: process isolation from the OS track, system-call filtering, a parser with no file or network rights (Addenda
  for seccomp / OpenSSH privsep / Chromium sandbox if named); Kubernetes RBAC as least privilege applied (link);
  (5) forcing move: the browser.
- Widget: component select (which part is compromised), design select (monolith / split / split + sandboxed parser),
  "ambient vs capability" toggle for the deputy demo; canvas = components × assets grid with reached cells; readouts:
  assets reached, expected blast radius. May reuse `SEC.threat.reach` with a page-local system.
- Cites: A3, A4.

### 16 — The web: origins and injection
- Job: the everyday sandbox and its two classic crossings. Sections: (1) the origin (I1: scheme, host, port) and
  the same-origin policy as the browser's isolation rule; cookies are attached by destination (I5) — the ambient
  authority from lesson 15; (2) injection = data parsed as code: a toy tokenizer shows `owner = '` + input + `'`
  changing from 8 tokens to 12 on a quote-breaking input, while a parameterised query keeps 8 tokens + 1 bound value
  (proto); the same story for HTML (escape for the context; proto: `<b>hi</b>` → `&lt;b&gt;hi&lt;/b&gt;`) and in
  logs (Log4Shell as mechanism, I4); OWASP 2021 counts XSS under injection (I3), 2025 list (I2: A01 broken access
  control, A05 injection); (3) XSS: injected script runs with the victim origin's authority — defences: contextual
  escaping, templating that escapes by default, Content Security Policy (Addenda); (4) CSRF: a cross-site request
  rides the victim's cookies — a confused deputy; defences: SameSite cookies (Addenda required before naming
  defaults), anti-CSRF tokens, checking Origin; (5) forcing move: logical boundaries share hardware.
- Widget: scenario select (SQL / HTML / CSRF), input select from fixed toy strings (never free text), defence
  checkbox (parameterise / escape / SameSite+token); canvas = token stream coloured code vs data, or the request with
  its cookie; readouts: did data become code?, tokens, request accepted?. **Never** inject into the DOM (red line 3).
- Cites: I1–I5.

### 17 — Side channels
- Job: what leaks across boundaries anyway. Sections: (1) time is an output: Kocher's observation (J1 quote);
  (2) the early-exit compare (`SEC.timing`): recovering an 8-byte secret byte by byte costs 256 × 8 × samples queries
  instead of 256<sup>8</sup> = 1.84×10<sup>19</sup> (proto: 7 of 8 bytes with 5 samples at noise 4, 10,240 queries;
  noise 12 needs more samples; constant-time compare → 0 of 8); **toy truth:** the last byte is never revealed by
  timing (a full match and a last-byte miss take the same time in the model) — the accept itself confirms it, at most
  256 tries; (3) caches as a timing channel (mechanism); (4) Spectre: speculation runs ahead and leaves cache traces
  (J2), Meltdown breaks user/kernel isolation (J2) — concept only, no gadget code; (5) defences: constant-time code
  (no secret-dependent branches or memory indices), and not sharing hardware with untrusted code: Chrome's Site
  Isolation (J3); link OS track (processes, address spaces); (6) forcing move: assemble everything.
- Widget: secret length select, samples slider (first slider), noise slider, compare select (early-exit /
  constant-time); canvas = per-guess timing bars for the current byte with the winner marked, and recovered bytes so
  far; readouts: bytes right, queries, brute-force equivalent. Seeded (`SEC.rng(17)` in proto).
- Cites: J1, J2, J3.

### 18 — Capstone: threat-model a password manager (written after reviews)
- Job: use every lesson on one system. Sections: (1) the system and its assets (`SEC.systems.vault`); (2) attackers
  by capability (8 in the lab); (3) path by path, which defence (lesson) cuts it — proto with all ten defences:
  every attacker stopped except malware on the unlocked laptop (one user's passwords, one site's) and the insider's
  availability attack (sync down); with none, the remote attacker and the insider take every user's passwords;
  (4) the quantitative core: offline guessing of an encrypted vault, KDF cost × master-password entropy (proto:
  0.1 s per guess, 60-bit password, 10<sup>4</sup> cores → 1.83×10<sup>5</sup> years on average; 40-bit → 0.17 years),
  Argon2id parameters from RFC 9106 as the reference point; (5) the subtle one: with E2EE, the server can still serve
  tampered client code — the `requires: ['e2ee']` edge — so signed releases matter; (6) out of scope, written down
  (endpoint malware, availability against a network owner), and the residual-risk table.
- Widget: attacker select, ten defence checkboxes, KDF-cost slider (first slider) and master-password entropy slider
  for the offline-guessing readout; canvas = the vault graph with reached footholds; readouts: assets lost, the
  lesson that would cut the first live path, offline guessing time.
- Cites: everything already cited; no new facts expected.

## 5. Constants and assumptions (state as assumptions in prose)

| name | value | used in |
|---|---|---|
| block-cipher key search rate | 10<sup>9</sup> keys/s (and 10<sup>12</sup> for "a much bigger attacker") | 03 |
| fast password hash guesses | 10<sup>10</sup> per second per attacker | 11, 18 |
| slow hash cost | 100 ms per guess per core | 11, 18 |
| offline attacker cores | 10<sup>4</sup> | 18 |
| online lockout | 100 consecutive failures (G1) | 11, 12 |
| share of users fooled by a look-alike page | 10% (toy) | 12 |
| toy sizes | block 32 bits; key ≤ 32 bits; groups ≤ 24 bits (p < 2<sup>26</sup>); RSA primes ≤ ~2<sup>24</sup> (BigInt); stack frame 16 bytes; ASLR ≤ 8 bits; canary 2 bytes; toy hash ≤ 32 bits | lab |
| seeds | document every seed in checks/NN.js; SEC.rng hashes it | all |

## 6. sec_lab.js — the shared toy (do not edit; implement anything extra inline)

`<script src="sec_lab.js"></script>` exposes `SEC`; in node `require('…/all_lessons/security/sec_lab.js')`.
Test: `node tools/sec_qa/proto/test_lab.js` (38 checks: SHA-256/HMAC against node crypto and the FIPS "abc" vector,
Feistel invertibility and injectivity, modes, safe primes, DLOG, RSA 3233/2753, threat reachability, machine
outcomes, heap, timing).

- `SEC.rng(seed)`, `SEC.randInt(r, n)`, `SEC.hashSeed`, `SEC.fmix32`.
- `SEC.bytes/str/hex/xor/concat`.
- `SEC.sha256(bytes)`, `SEC.hmac(key, msg)` (real), `SEC.toyHash(msg, bits)` (truncated, toy).
- `SEC.block.encrypt/decrypt(x32, key, rounds=4)`; `SEC.ecb/ecbDecrypt/cbc/ctr/keystream`, `SEC.repeatedBlocks`,
  `SEC.toyImage()` → {w: 48, h: 32, px}.
- `SEC.mulmod/powmod` (`SEC.powmod.lastMults` = multiplications of the last call), `SEC.isPrime`,
  `SEC.safePrimeBelow(bits)` → {p, q, g: 4}, `SEC.dlogBrute(g, y, p)`, `SEC.dlogBSGS(g, y, p, q)` → {x, steps}.
- `SEC.rsa.keygen(p, q, e)` (null if gcd(e, φ) ≠ 1), `.pow`, `.sign(h, key)`, `.verify(h, s, pub)`, `.factor(n)`,
  `.modinv` — all BigInt.
- `SEC.threat.reach(system, start, defences)` → {reached, via, lost}; edges may have `from` arrays (AND) and
  `requires`; `SEC.threat.path(res, foothold)`. `SEC.systems.notes` (lesson 1), `SEC.systems.vault` (lesson 18).
- `SEC.machine.input(kind)` kind ∈ name/long/reuse/inject; `.run(input, {canary, nx, aslrBits, cfi, boundsCheck},
  seed)` → {outcome ∈ normal/crash/hijack/abort-canary/abort-cfi/fault-nx/runs-stack-bytes/rejected, before, after,
  base, canary, ret, written}; `.attempts(kind, opt, n, seed)` → tally. Layout constants `.BUF .CANARY .SAVED_FP .RET
  .ARG`; code base 0x1000 (+k·0x20 under ASLR).
- `SEC.heap.scenario({safe, quarantine})` → {log, role, outcome}.
- `SEC.timing.measure(secret, guess, constantTime, r, noise)`.

Toy truths (re-run before quoting):
- ECB keeps 97.1% repeated blocks on the toy image; CBC/CTR 0.0% (the image is mostly flat — say so).
- One known plaintext–ciphertext pair singled out the 20-bit toy key (1 match in 2<sup>20</sup>); at smaller block/key
  ratios several keys can match one pair — check before claiming uniqueness for other settings.
- Birthday: the toy hash matches √(π/2·2<sup>n</sup>) within ~2% over 200 seeds at 16–24 bits; single searches scatter.
- Salting does not change the toy's cracked fraction at fast-hash speeds (see 11).
- Timing attack: the last byte is not revealed by timing (see 17).
- `SEC.rsa.keygen(…, 17)` returns null for prime pairs with 17 | (p−1)(q−1), e.g. 1019·1021.

## 7. Cross-links

Exist now: `../cpp/lessons/02_memory_model.html`, `../cpp/lessons/04_heap_lifetime.html`,
`../cpp/lessons/19_undefined_behavior.html`, `../rust/lessons/01_the_promise.html`,
`../rust/lessons/19_unsafe_obligations.html`, `../kubernetes/lessons/12_security.html`,
`../kubernetes/lessons/01_the_container.html`, `../ml_math/lessons/14_information_theory.html` (entropy, for 11),
`../math/lessons/12_groups_symmetry.html` (groups; Chinese), `../data_intensive_systems/lessons/15_partial_failures_clocks_fencing.html`.
Operating Systems (`../operating_systems/`) and Networking (`../networking/`) are being written in parallel: do not
link specific lesson files until the coordinator gives final names; mention "the Operating Systems track" /
"the Networking track" in prose, and list wanted links in your report.

## 8. Done means

`node tools/sec_qa/checks/NN.js` prints every quoted number and "widget oracle: OK"; verify_track.js passes for
your lessons except broken links to unwritten siblings; you re-read the page top to bottom once for one argument
flowing section to section, and "Where this points next" lands on the next lesson's "Forced by".
