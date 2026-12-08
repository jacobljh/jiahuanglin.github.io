# FACTS_sec.md — the only permitted fact base for "Security and Cryptography, from first principles"

Built 2026-12-07 by reading primary sources: RFC texts from rfc-editor.org, NIST publications (PDF text extracted with
pdftotext), the papers' own PDFs or publisher pages, CVE records from the cve.org API, vendor security blogs.

Rule for writers: a number or claim about a real system, paper, standard, incident or date that is not here is not
stated as fact. Pages use only **[V]** items (or the [V] part of a [~] item). Never cite item codes in a page; cite the
source by name and link it in the Sources callout. Mechanisms derived on the page (XOR, Feistel, square-and-multiply,
RSA with toy numbers, the birthday bound) need no entry; numbers the page computes come from `checks/NN.js`.

Tags
- **[V]** read in the primary source named on the item; the quote is copied from it.
- **[~]** partly verified: the part marked [V] was read in the primary source; the rest (usually a venue or a date)
  comes from a secondary source or memory and must not be stated more precisely than written here.
- **CNV** could not verify. Do not use until a writer verifies it and moves it to an Addenda section.

---------------------------------------------------------------------

## A. Principles

**A1. Kerckhoffs's principle** [~]
- [V] Auguste Kerckhoffs, "La cryptographie militaire", *Journal des sciences militaires*, vol. IX, January and
  February 1883 (pp. 5–38, 161–191). Second of six desiderata, English rendering on the source page: "The system must
  not require secrecy and can be stolen by the enemy without causing trouble."
- [~] The French wording was not on the page read; quote only the English rendering above, and say "translated".
- Source: Fabien Petitcolas's Kerckhoffs page (scans and translation). https://www.petitcolas.net/kerckhoffs/index.html

**A2. Shannon: perfect secrecy, and "the enemy knows the system"** [~]
- [V] "'Perfect Secrecy' is defined by requiring of a system that after a cryptogram is intercepted by the enemy the a
  posteriori probabilities of this cryptogram representing various messages be identically the same as the a priori
  probabilities of the same messages before the interception. It is shown that perfect secrecy is possible but
  requires, if the number of messages is finite, the same number of possible keys."
- [V] "we shall assume that the enemy knows the system being used." (stated as an assumption "to make the problem
  mathematically tractable").
- [~] Venue: *Bell System Technical Journal*, vol. 28, 1949 (from the scan's citation style; the issue was not read).
  Say "Shannon, 1949".
- Source: C. E. Shannon, "Communication Theory of Secrecy Systems". https://www.cs.virginia.edu/~evans/greatworks/shannon1949.pdf

**A3. Saltzer and Schroeder's design principles** [V]
- Jerome H. Saltzer and Michael D. Schroeder, "The Protection of Information in Computer Systems", *Proceedings of
  the IEEE* 63(9), September 1975, starting p. 1278 (earlier forms at SOSP, October 1973, and CACM, July 1974).
- Three kinds of violation: "unauthorized information release" ("an unauthorized person is able to read and take
  advantage of information stored in the computer"), "unauthorized information modification" ("an unauthorized
  person is able to make changes in stored information"), "unauthorized denial of use" ("an intruder can prevent an
  authorized user from referring to or modifying information"). The paper does not use the word "confidentiality".
- Principles (quoted): Economy of mechanism "Keep the design as simple and small as possible." Fail-safe defaults
  "Base access decisions on permission rather than exclusion." Complete mediation "Every access to every object must
  be checked for authority." Open design "The mechanisms should not depend on the ignorance of potential attackers".
  Separation of privilege (two keys more robust than one). Least privilege "Every program and every user of the
  system should operate using the least set of privileges necessary to complete the job." Least common mechanism
  "Minimize the amount of mechanism common to more than one user and depended on by all users". Psychological
  acceptability "It is essential that the human interface be designed for ease of use ... so that users routinely
  and automatically apply the protection mechanisms correctly."
- Sources: https://www.cs.virginia.edu/~evans/cs551/saltzer/ ; scan header (vol. 63, no. 9, Sept 1975, p. 1278)
  https://www.cs.virginia.edu/evans/greatworks/saltzer.pdf ; MIT page https://web.mit.edu/saltzer/www/publications/protection/

**A4. The confused deputy** [V]
- Norm Hardy, "The Confused Deputy (or why capabilities might have been invented)", originally *Operating Systems
  Review* 22(4), 1988. The story (at Tymshare): a compiler held a "home files license" so it could write its
  statistics file in its home directory SYSX; "The billing information file (SYSX)BILL was also stored in SYSX. Some
  user came to know the name (SYSX)BILL and supplied it to the compiler as the name of the file to receive the
  debugging information." The compiler opened it with its own authority and overwrote the billing file.
- Source: http://www.cap-lore.com/CapTheory/ConfusedDeputy.html

## B. Symmetric encryption

**B1. NIST SP 800-38A: five confidentiality modes** [V]
- December 2001. "This recommendation defines five confidentiality modes of operation for use with an underlying
  symmetric key block cipher algorithm: Electronic Codebook (ECB), Cipher Block Chaining (CBC), Cipher Feedback (CFB),
  Output Feedback (OFB), and Counter (CTR)."
- ECB: "In the ECB mode, under a given key, any given plaintext block always gets encrypted to the same ciphertext
  block."
- CTR: "...encrypted under the given key, all of the counters must be distinct."
- Source: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38a.pdf

**B2. AES (FIPS 197)** [V]
- Published November 26, 2001; updated May 9, 2023. AES-128, AES-192, AES-256: "Each of them transforms data in blocks
  of 128 bits, and the numerical suffix indicates the bit length of the key."
- Source: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.197-upd1.pdf

**B3. DES and the EFF DES Cracker** [V]
- DES "adopted as a federal standard in 1977 ... It uses 56-bit keys".
- "the EFF DES Cracker, which was built for less than $250,000, easily won RSA Laboratory's 'DES Challenge II' contest
  and a $10,000 cash prize. It took the machine less than 3 days to complete the challenge, shattering the previous
  record of 39 days set by a massive network of tens of thousands of computers." Year: 1998 (press release of July
  1998; the page's own date stamp shows a later re-post, so say "in 1998").
- Source: https://www.eff.org/press/releases/eff-des-cracker-machine-brings-honesty-crypto-debate

**B4. GCM (NIST SP 800-38D)** [V]
- November 2007. "An important caution to the use of GCM is that a breach of the requirement in Sec. 8 for the
  uniqueness of the initialization strings may compromise the security assurance almost entirely ... this mode of
  operation should not be deployed unless compliance with this uniqueness requirement is ensured."
- "For IVs, it is recommended that implementations restrict support to the length of 96 bits".
- §8.3: for random (RBG-based) IVs, or deterministic IVs not 96 bits long, "The total number of invocations of the
  authenticated encryption function shall not exceed 2^32 ... with the given key."
- Source: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38d.pdf

**B5. AEAD interface (RFC 5116)** [V]
- January 2008. "A nonce N. Each nonce provided to distinct invocations of the Authenticated Encryption operation MUST
  be distinct, for any particular value of the key, unless each and every nonce is zero-length."
- Source: https://www.rfc-editor.org/rfc/rfc5116

**B6. ChaCha20-Poly1305 (RFC 8439)** [V]
- June 2018. The ChaCha20 state's "Words 13-15 are a nonce, which MUST not be repeated for the same key." (96-bit
  nonce.)
- Source: https://www.rfc-editor.org/rfc/rfc8439

**B7. Venona: a reused one-time pad in practice** [~]
- [~] Soviet one-time-pad pages were duplicated during the Second World War; US cryptanalysts exploited the reuse to
  read part of the traffic (the Venona project); the material was declassified in 1995. Read only in secondary
  sources (Wikipedia, NSA "VENONA: An Overview" listing whose PDF could not be downloaded). Use at most as "a famous
  wartime case (Venona)" with no numbers, or leave out.

## C. Hashes, MACs, key derivation

**C1. SHA-256 (FIPS 180-4)** [V]
- SHA-256 of "abc" = ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad (checked against node's crypto
  in `proto/test_lab.js`; sec_lab.js reproduces it).
- Source: FIPS 180-4, https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.180-4.pdf

**C2. HMAC (RFC 2104)** [V]
- February 1997. "HMAC: Keyed-Hashing for Message Authentication". Construction: "H(K XOR opad, H(K XOR ipad, text))",
  ipad = 0x36 and opad = 0x5C repeated B times (B = 64 for SHA-256).
- Source: https://www.rfc-editor.org/rfc/rfc2104

**C3. The first SHA-1 collision** [V]
- Stevens, Bursztein, Karpman, Albertini, Markov, "The first collision for full SHA-1", IACR ePrint 2017/190 (CRYPTO
  2017 [~]). [~] Announced 23 February 2017 (date from the project site shattered.io, not the paper; say "in 2017"). "In total the computational effort spent is equivalent to 2^63.1 calls to
  SHA-1's compression function, and took approximately 6,500 CPU years and 100 GPU years." SHA-1 "was officially
  deprecated by NIST in 2011". The colliding prefix lets "an attacker ... forge two distinct PDF documents with the
  same SHA-1 hash".
- Source: https://eprint.iacr.org/2017/190

**C4. MD5 (RFC 6151)** [V]
- March 2011. "MD5 is no longer acceptable where collision resistance is required".
- Source: https://www.rfc-editor.org/rfc/rfc6151

**C5. HKDF (RFC 5869)** [V]
- May 2010. "HKDF follows the 'extract-then-expand' paradigm". TLS 1.3 uses it (E4).
- Source: https://www.rfc-editor.org/rfc/rfc5869

## D. Public-key cryptography

**D1. Diffie and Hellman, "New Directions in Cryptography"** [V]
- *IEEE Transactions on Information Theory*, IT-22, no. 6, November 1976. Opens: "We stand today on the brink of a
  revolution in cryptography."
- The exchange: Y = α^X mod q for a prime q and primitive element α; "Each user generates an independent random number
  X_i chosen uniformly from the set of integers {1,2,...,q−1}. Each keeps X_i secret, but places Y_i = α^X_i mod q in
  a public file"; K_ij = α^(X_i X_j) mod q, computed by i as Y_j^X_i and by j as Y_i^X_j.
- "The security of our technique depends crucially on the difficulty of computing logarithms mod q". The paper's
  arithmetic: for q slightly below 2^b, "Exponentiation then takes at most 2b multiplications mod q, while by
  hypothesis taking logs requires q^(1/2) = 2^(b/2) operations. The cryptanalytic effort therefore grows exponentially
  relative to legitimate efforts. If b = 200, then at most 400 multiplications are required ... yet taking logs mod q
  requires 2^100 or approximately 10^30 operations."
- Also: "neither do we see any way to compute K_ij from Y_i and Y_j without first obtaining either X_i or X_j" (no
  proof that DH is as hard as logs).
- Source (scan): https://ee.stanford.edu/~hellman/publications/24.pdf

**D2. X25519 / X448 (RFC 7748)** [V]
- January 2016. curve25519 prime 2^255 − 19; curve448 prime 2^448 − 2^224 − 1. The curves are "intended to operate at
  the ~128-bit and ~224-bit security level, respectively." X25519 inputs and outputs are 32-byte strings. Parties
  "MAY check ... whether K is the all-zero value and abort if so."
- Source: https://www.rfc-editor.org/rfc/rfc7748

**D3. Comparable security strengths (NIST SP 800-57 Part 1 Rev. 5, Table 2)** [V]
- May 2020 (Elaine Barker). Rows (security strength: symmetric / FFC (DH, DSA) L,N / IFC (RSA) k / ECC f):
  ≤80: 2TDEA / L=1024, N=160 / k=1024 / f=160–223;
  112: 3TDEA / L=2048, N=224 / k=2048 / f=224–255;
  128: AES-128 / L=3072, N=256 / k=3072 / f=256–383;
  192: AES-192 / L=7680, N=384 / k=7680 / f=384–511;
  256: AES-256 / L=15360, N=512 / k=15360 / f=512+.
- Footnote: "The security-strength estimates will be significantly affected when quantum computing becomes a
  practical consideration."
- Source: https://doi.org/10.6028/NIST.SP.800-57pt1r5

**D4. Named finite-field DH groups (RFC 7919)** [V]
- August 2016. Defines ffdhe2048, ffdhe3072, ... "The primes in these finite field groups are all safe primes; that
  is, a prime p is a safe prime when q = (p-1)/2 is also prime."
- Source: https://www.rfc-editor.org/rfc/rfc7919

**D5. Logjam: small DH groups in the real world** [V]
- Adrian, Bhargavan, Durumeric, et al. (14 authors), "Imperfect Forward Secrecy: How Diffie-Hellman Fails in
  Practice", ACM CCS 2015 (best paper). "The Logjam attack allows a man-in-the-middle attacker to downgrade vulnerable
  TLS connections to 512-bit export-grade cryptography." "8.4% of the Top 1 Million domains were initially
  vulnerable." "We further estimate that an academic team can break a 768-bit prime and that a nation-state can break
  a 1024-bit prime." (an estimate, say so)
- Source: https://weakdh.org/

**D6. RSA padding (RFC 8017, PKCS #1 v2.2)** [V]
- November 2016. "RSAES-OAEP is REQUIRED to be supported for new applications; RSAES-PKCS1-v1_5 is included only for
  compatibility with existing applications." "Although no attacks are known against RSASSA-PKCS1-v1_5, in the interest
  of increased robustness, RSASSA-PSS is REQUIRED in new applications."
- Source: https://www.rfc-editor.org/rfc/rfc8017

**D7. Ed25519 (RFC 8032)** [V]
- January 2017, "Edwards-Curve Digital Signature Algorithm (EdDSA)", Ed25519 and Ed448. (Use only the name and date.)
- Source: https://www.rfc-editor.org/rfc/rfc8032

**D8. RSA's original paper** CNV
- Rivest, Shamir, Adleman, "A Method for Obtaining Digital Signatures and Public-Key Cryptosystems", CACM 1978 — not
  read. A writer who wants the citation must verify it first.

## E. Certificates and TLS

**E1. X.509 profile (RFC 5280)** [V]
- May 2008. Specifies the certificate and CRL profile and "An algorithm for X.509 certification path validation".
- Source: https://www.rfc-editor.org/rfc/rfc5280

**E2. Certificate Transparency (RFC 6962, RFC 9162)** [V]
- RFC 6962 (June 2013): "an experimental protocol for publicly logging the existence of Transport Layer Security (TLS)
  certificates as they are issued or observed". RFC 9162 (December 2021) "obsoletes RFC 6962" (CT 2.0).
- Sources: https://www.rfc-editor.org/rfc/rfc6962 , https://www.rfc-editor.org/rfc/rfc9162

**E3. Shorter certificate lifetimes (CA/Browser Forum ballot SC-081v3)** [V] / [~]
- [V] Adopted April 2025 (the ballot page lists the voting results: 25 of 30 certificate issuers voted YES).
  "Eventual reduction of maximum validity period from 398 days to 47 days ... These reductions are proposed to occur
  starting in March 2026 and concluding in March 2029". Also "Eventual reduction of SAN validation data reuse from 398
  days to 10 days".
- [~] Intermediate steps (200 days from March 2026, 100 days from March 2027) were not found in the text read; do not
  quote them.
- Source: https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/

**E4. TLS 1.3 (RFC 8446)** [V]
- August 2018. Abstract: TLS "is designed to prevent eavesdropping, tampering, and message forgery."
- §1.2: "Static RSA and Diffie-Hellman cipher suites have been removed; all public-key based key exchange mechanisms
  now provide forward secrecy." The remaining symmetric algorithms "are all Authenticated Encryption with Associated
  Data (AEAD) algorithms." "All handshake messages after the ServerHello are now encrypted." "A zero round-trip time
  (0-RTT) mode was added, saving a round trip at connection setup for some application data, at the cost of certain
  security properties."
- 0-RTT: "There are no guarantees of non-replay between connections."
- "CertificateVerify: A signature over the entire handshake using the private key corresponding to the public key in
  the Certificate message." "Finished: A MAC (Message Authentication Code) over the entire handshake." Keys derived
  with HKDF.
- Source: https://www.rfc-editor.org/rfc/rfc8446

**E5. RFC 9846 replaces RFC 8446** [V]
- July 2026, "The Transport Layer Security (TLS) Protocol Version 1.3"; "This document obsoletes RFC 8446, which
  specified TLS 1.3" (and RFC 5246, TLS 1.2). Still TLS 1.3. Pages cite RFC 8446 for the design and may add "now
  republished as RFC 9846 (2026)".
- Source: https://www.rfc-editor.org/rfc/rfc9846

**E6. DigiNotar (a compromised CA, 2011)** CNV
- Not verified. Do not name it unless a writer verifies a primary source (e.g. the Fox-IT report) and adds it.

## F. End-to-end encryption

**F1. X3DH (Signal)** [V]
- Marlinspike and Perrin, "The X3DH Key Agreement Protocol", Revision 1, 2016-11-04. "X3DH establishes a shared
  secret key between two parties who mutually authenticate each other based on public keys. X3DH provides forward
  secrecy and cryptographic deniability. X3DH is designed for asynchronous settings".
- Source: https://signal.org/docs/specifications/x3dh/

**F2. The Double Ratchet (Signal)** [V]
- Perrin (editor), Marlinspike, Schmidt (revision 3+), "The Double Ratchet Algorithm", Revision 4, 2025-11-04. "The
  Double Ratchet algorithm is used by two parties to exchange encrypted messages based on a shared secret key.
  Typically the parties will use some key agreement protocol (such as PQXDH) to agree on the shared secret key."
- KDF-chain properties as defined there: "Forward security: Output keys from the past appear random to an adversary
  who learns the KDF key at some point in time. Break-in recovery: Future output keys appear random to an adversary
  who learns the KDF key at some point in time, provided that future inputs have added sufficient entropy."
- Source: https://signal.org/docs/specifications/doubleratchet/

**F3. Messaging Layer Security (RFC 9420)** [V]
- July 2023. MLS "provides efficient asynchronous group key establishment with forward secrecy (FS) and
  post-compromise security (PCS) for groups in size ranging from two to thousands."
- Source: https://www.rfc-editor.org/rfc/rfc9420

## G. Passwords and authentication

**G1. NIST SP 800-63B-4 (Digital Identity Guidelines: Authentication)** [V]
- Published July 2025; supersedes SP 800-63B (2020).
- "Verifiers and CSPs SHALL require passwords that are used as a single-factor authentication mechanism to be a
  minimum of 15 characters in length." "Verifiers and CSPs SHALL NOT impose other composition rules (e.g., requiring
  mixtures of different character types) for passwords. Verifiers and CSPs SHALL NOT require subscribers to change
  passwords periodically. However, verifiers SHALL force a change if there is evidence that the authenticator has been
  compromised." Prospective passwords are compared "against a blocklist that contains known commonly used, expected,
  or compromised passwords".
- Storage: "Passwords SHALL be salted and hashed using a suitable password hashing scheme." "The salt SHALL be at least
  32 bits in length". The cost factor "SHOULD be as high as practical ... It SHOULD be increased over time".
- Online guessing: "the verifier SHALL limit consecutive failed authentication attempts using a specific
  authenticator on a single subscriber account to no more than 100".
- "Passwords are not phishing-resistant." AAL3 requires "a cryptographic authenticator with a non-exportable private
  key that provides phishing resistance". "Syncable authenticators" (keys managed through "a sync fabric (e.g., a cloud
  provider)") are covered in its Appendix B.
- Source: https://pages.nist.gov/800-63-4/sp800-63b.html ; date: https://csrc.nist.gov/pubs/sp/800/63/b/4/final

**G2. Argon2 (RFC 9106)** [V]
- September 2021, "Argon2 Memory-Hard Function for Password Hashing and Proof-of-Work Applications". "Argon2id MUST
  be supported". Salt: "16 bytes is RECOMMENDED for password hashing. The salt SHOULD be unique for each password."
  FIRST RECOMMENDED: Argon2id, t=1, p=4, m=2^21 (2 GiB). SECOND RECOMMENDED (less memory): Argon2id, t=3, p=4,
  m=2^16 (64 MiB), 128-bit salt, 256-bit tag.
- Source: https://www.rfc-editor.org/rfc/rfc9106

**G3. scrypt (RFC 7914)** [V]
- August 2016. A password-based KDF "based on memory-hard functions".
- Source: https://www.rfc-editor.org/rfc/rfc7914

**G4. PBKDF2 (RFC 8018, PKCS #5 v2.1)** [V]
- January 2017. On iteration counts: "A modest number of iterations (say, 1000) is" (the RFC's 2017-era example; do
  not present 1,000 as current advice — G1 and G2 are current).
- Source: https://www.rfc-editor.org/rfc/rfc8018

**G5. TOTP (RFC 6238) and HOTP (RFC 4226)** [V]
- RFC 4226 (December 2005) HOTP; examples use 6 digits ("Digit = 6"). RFC 6238 (May 2011) TOTP: "We RECOMMEND a
  default time-step size of 30 seconds."
- Sources: https://www.rfc-editor.org/rfc/rfc4226 , https://www.rfc-editor.org/rfc/rfc6238

**G6. WebAuthn: credentials scoped to the relying party, origin checked** [V]
- W3C Recommendation "Web Authentication: An API for accessing Public Key Credentials Level 2", 8 April 2021.
  Credentials are "each scoped to a given WebAuthn Relying Party"; "This scoping is enforced jointly by conforming
  User Agents and authenticators." Verification steps include: "Verify that the value of C.origin matches the Relying
  Party's origin." (C = the client data the browser assembled and the authenticator's signature covers via its hash.)
- Source: https://www.w3.org/TR/webauthn-2/

**G7. CISA: phishing-resistant MFA** [V]
- CISA fact sheet "Implementing Phishing-Resistant MFA", October 2022. "Phishing-resistant MFA is the gold standard for
  MFA". "The only widely available phishing-resistant authentication is FIDO/WebAuthn authentication."
- Source: https://www.cisa.gov/sites/default/files/publications/fact-sheet-implementing-phishing-resistant-mfa-508c.pdf

## H. Memory safety and mitigations

**H1. Chromium: share of high-severity bugs** [V]
- "Around 70% of our high severity security bugs are memory unsafety problems (that is, mistakes with C/C++
  pointers). Half of those are use-after-free bugs." Mentions its "Rule Of 2" policy (not defined on that page; do not
  define it from memory).
- Source: https://www.chromium.org/Home/chromium-security/memory-safety/

**H2. Microsoft: share of CVEs** [V]
- MSRC blog "A proactive approach to more secure code", July 16, 2019: "~70% of the vulnerabilities Microsoft assigns
  a CVE each year continue to be memory safety issues".
- Source: https://www.microsoft.com/en-us/msrc/blog/2019/07/a-proactive-approach-to-more-secure-code

**H3. Android: memory-safe new code** [V]
- Google Security Blog, "Eliminating Memory Safety Vulnerabilities at the Source", September 25, 2024. "Memory safety
  issues, which accounted for 76% of Android vulnerabilities in 2019, and are currently 24% in 2024, well below the 70%
  industry norm, and continuing to drop." Mechanism claimed: "vulnerabilities decay exponentially. They have a
  half-life." — so writing new code in memory-safe languages cuts the share even while old unsafe code remains.
- Source: https://security.googleblog.com/2024/09/eliminating-memory-safety-vulnerabilities-Android.html

**H4. Heartbleed (CVE-2014-0160)** [V]
- CVE record (published 2014-04-07): "The (1) TLS and (2) DTLS implementations in OpenSSL 1.0.1 before 1.0.1g do not
  properly handle Heartbeat Extension packets, which allows remote attackers to obtain sensitive information from
  process memory via crafted packets that trigger a buffer over-read, as demonstrated by reading private keys ... aka
  the Heartbleed bug."
- Source: https://www.cve.org/CVERecord?id=CVE-2014-0160 (read via the cve.org API)

**H5. The heartbeat message (RFC 6520)** [V]
- February 2012. HeartbeatMessage carries `payload_length` and `payload`; "If the payload_length of a received
  HeartbeatMessage is too large, the received HeartbeatMessage MUST be discarded silently." (Heartbleed: an
  implementation trusted the stated length — a mechanism the page may describe; no exploit details.)
- Source: https://www.rfc-editor.org/rfc/rfc6520

**H6. StackGuard (stack canaries)** [V]
- Cowan, Pu, Maier, Walpole, Bakke, Beattie, Grier, Wagle, Zhang (OGI) and Hinton, "StackGuard: Automatic Adaptive
  Detection and Prevention of Buffer-Overflow Attacks", 7th USENIX Security Symposium (1998). "a simple compiler
  technique that virtually eliminates buffer overflow vulnerabilities with only modest performance penalties.
  Privileged programs that are recompiled with the StackGuard compiler extension no longer yield control to the
  attacker, but rather enter a fail-safe state."
- Source: https://www.usenix.org/conference/7th-usenix-security-symposium/stackguard-automatic-adaptive-detection-and-prevention

**H7. Control-flow integrity** [V]
- Abadi, Budiu, Erlingsson, "Control-Flow Integrity", ACM CCS, November 2005 (MSR-TR-2005-18). "The enforcement of a
  basic safety property, Control-Flow Integrity (CFI), can prevent such attacks from arbitrarily controlling program
  behavior."
- Source: https://www.microsoft.com/en-us/research/publication/control-flow-integrity/

**H8. The Morris worm (1988) used a buffer overflow** CNV
- Not verified. Do not use unless a writer verifies a primary analysis (e.g. Spafford 1988) and adds it.

## I. The web

**I1. The web origin (RFC 6454)** [V]
- December 2011, "The Web Origin Concept". Two URIs are same-origin "if, and only if, the two URIs belong to the same
  origin, e.g., have the same scheme, host, and port."
- Source: https://www.rfc-editor.org/rfc/rfc6454

**I2. OWASP Top 10:2025** [V]
- List: A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04
  Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data
  Integrity Failures, A09 Security Logging and Alerting Failures, A10 Mishandling of Exceptional Conditions.
- Source: https://owasp.org/Top10/2025/

**I3. OWASP Top 10:2021 A03 Injection (XSS counted as injection)** [V]
- "Injection slides down to the third position. 94% of the applications were tested for some form of injection ...
  Notable Common Weakness Enumerations (CWEs) included are CWE-79: Cross-site Scripting, CWE-89: SQL Injection".
- Source: https://owasp.org/Top10/2021/A03_2021-Injection/

**I4. Log4Shell (CVE-2021-44228): data in a log line treated as a lookup** [V]
- CVE record (published 2021-12-10): Apache Log4j2 2.0-beta9 through 2.15.0 (excluding 2.12.2, 2.12.3, 2.3.1): "An
  attacker who can control log messages or log message parameters can execute arbitrary code loaded from LDAP servers
  when message lookup substitution is enabled." Disabled by default from 2.15.0, removed in 2.16.0. (Mechanism only:
  data was interpreted. No strings, no payloads in pages.)
- Source: https://www.cve.org/CVERecord?id=CVE-2021-44228 (read via the cve.org API)

**I5. Cookies (RFC 6265)** [V] (date only)
- April 2011, "HTTP State Management Mechanism". SameSite is NOT in RFC 6265 (it is in the 6265bis draft): CNV until a
  writer verifies the current draft or browser documentation.
- Source: https://www.rfc-editor.org/rfc/rfc6265

## J. Side channels

**J1. Kocher's timing attacks** [~]
- [V] Paul C. Kocher, "Timing Attacks on Implementations of Diffie-Hellman, RSA, DSS, and Other Systems": "By carefully
  measuring the amount of time required to perform private key operations, attackers may be able to find fixed
  Diffie-Hellman exponents, factor RSA keys, and break other cryptosystems." Causes listed include "performance
  optimizations to bypass unnecessary operations, branching and conditional statements, RAM cache hits".
- [~] Venue/year CRYPTO '96 from memory; say "Kocher, 1996" only if needed, preferably no year.
- Source: https://www.paulkocher.com/doc/TimingAttacks.pdf

**J2. Spectre** [V]
- Kocher, Genkin, Gruss, Haas, Hamburg, Lipp, Mangard, Prescher, Schwarz, Yarom, "Spectre Attacks: Exploiting
  Speculative Execution", arXiv:1801.01203, submitted 3 January 2018. "Modern processors use branch prediction and
  speculative execution to maximize performance ... When the memory value finally arrives, the CPU either discards or
  commits the speculative computation."
- Meltdown (spectreattack.com): "Meltdown breaks the most fundamental isolation between user applications and the
  operating system."
- Sources: https://arxiv.org/abs/1801.01203 , https://spectreattack.com/

**J3. Site Isolation in Chrome** [V]
- Reis, Moshchuk, Oskov (Google), "Site Isolation: Process Separation for Web Sites within the Browser", USENIX
  Security 2019: with "transient execution attacks like Spectre and Meltdown that can leak data via microarchitectural
  state, it is no longer safe to render documents from different web sites in the same process." Deployed "to all
  desktop users of Google Chrome as a mitigation for process-wide attacks"; "Site Isolation locks each renderer process
  to documents from a single site and filters certain cross-site data from each process."
- Source: https://www.usenix.org/conference/usenixsecurity19/presentation/reis

---------------------------------------------------------------------

## K. DO NOT CLAIM

- No GPU or cluster hash rates, cracking speeds or "a password like X falls in Y hours" as fact. Pages use an
  attacker rate stated as an assumption ("suppose 10^10 guesses per second") and compute from it.
- No ASLR entropy figures for real operating systems, no real canary widths, no real addresses.
- Do not say Diffie–Hellman is proven as hard as the discrete log (D1 says the opposite).
- Do not say TLS 1.3 "always takes one round trip": 1-RTT for a full handshake without HelloRetryRequest; 0-RTT data
  has no replay protection between connections (E4).
- Do not present 1,000 PBKDF2 iterations as advice (G4).
- Do not quote the CA/B intermediate lifetime steps (E3 [~]).
- Do not name DigiNotar, the Morris worm or RSA's 1978 paper until verified (CNV).
- No real phishing domains, no real product's vault format, no exploit strings for real software (Log4Shell is
  described as a mechanism only).

## L. Addenda — facts writers may need (verify first, then add under "## M. Addenda (writer NN)")

- SameSite cookie attribute and browsers' Lax-by-default behaviour (6265bis draft, browser docs) — lesson 16.
- Content Security Policy Level 3 (W3C) — lesson 16.
- OpenSSH privilege separation (Provos, Friedl, Honeyman, USENIX Security 2003), Linux seccomp (kernel docs), the
  Chromium sandbox design doc — lesson 15.
- ARM Memory Tagging Extension, Intel CET shadow stacks (vendor docs) — lesson 14, optional.
- FIPS 203 (ML-KEM) and Signal's PQXDH (the Double Ratchet spec already names PQXDH) — lessons 06 / 10, one paragraph
  on post-quantum key agreement, optional.
- Certificate revocation in practice (OCSP stapling / CRLite) — lesson 08, optional.
- Let's Encrypt and ACME (RFC 8555) — lesson 08, optional.

## M. Addenda (writer 07–10; also the post-quantum paragraph in 06)

**M-G2-1. FIPS 203: ML-KEM, a lattice-based KEM** [V]
- NIST FIPS 203, "Module-Lattice-Based Key-Encapsulation Mechanism Standard", "Published August 13, 2024".
- Abstract: "This standard specifies a key-encapsulation mechanism called ML-KEM. The security of ML-KEM is related to
  the computational difficulty of the Module Learning with Errors problem. At present, ML-KEM is believed to be
  secure, even against adversaries who possess a quantum computer."
- §1.1: "The key establishment schemes specified in SP 800-56A and SP 800-56B [discrete-logarithm and integer-
  factorization schemes] are vulnerable to attacks that use sufficiently-capable quantum computers."
- §1.2: "If large-scale quantum computers are realized, the security of many commonly used public-key cryptosystems
  will be at risk. This would include key-establishment schemes and digital signature schemes whose security depends
  on the difficulty of solving the integer factorization and discrete logarithm problems (both over finite fields and
  elliptic curves)." "ML-KEM is derived from the round-three version of the CRYSTALS-KYBER KEM".
- No timeline for when such a computer will exist is given or to be stated.
- Source: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf (DOI https://doi.org/10.6028/NIST.FIPS.203)

**M-G2-2. TLS 1.2 full handshake (RFC 5246)** [V]
- August 2008, Dierks and Rescorla, "The Transport Layer Security (TLS) Protocol Version 1.2". Figure 1 "Message flow
  for a full handshake": ClientHello → ; ← ServerHello, Certificate*, ServerKeyExchange*, CertificateRequest*,
  ServerHelloDone ; Certificate*, ClientKeyExchange, CertificateVerify*, [ChangeCipherSpec], Finished → ;
  ← [ChangeCipherSpec], Finished ; then Application Data.
- §7.3: "Application data MUST NOT be sent prior to the completion of the first handshake".
- Derived (two flights each way before the client's first request = two round trips); the page states it as read
  from this message flow. Obsoleted by RFC 9846 (E5).
- Source: https://www.rfc-editor.org/rfc/rfc5246

**M-G2-3. TLS 1.3 full handshake flow and HelloRetryRequest (RFC 8446)** [V]
- Figure 1 "Message Flow for Full TLS Handshake": ClientHello + key_share → ; ← ServerHello + key_share,
  {EncryptedExtensions}, {CertificateRequest*}, {Certificate*}, {CertificateVerify*}, {Finished}, [Application Data*] ;
  {Certificate*}, {CertificateVerify*}, {Finished} → ; [Application Data] both ways. "{} Indicates messages protected
  using keys derived from a [sender]_handshake_traffic_secret."
- "If the client has not provided a sufficient "key_share" extension (e.g., it includes only DHE or ECDHE groups
  unacceptable to or unsupported by the server), the server corrects the mismatch with a HelloRetryRequest and the
  client needs to restart the handshake with an appropriate "key_share" extension".
- Source: https://www.rfc-editor.org/rfc/rfc8446

## M. Addenda (writer 02–05)

**M-G1-1. Venona: duplicated one-time-pad pages (upgrades B7)** [V]
- Robert Louis Benson and Michael Warner (eds.), *Venona: Soviet Espionage and the American Response, 1939–1957*,
  National Security Agency and Central Intelligence Agency, 1996 (preface dated August 1996). Read in the CIA-hosted
  PDF of the front matter and introduction (the boxed inset whose title ends "Possible?").
- "The flaw in the Soviet messages resulted from the manufacturers' duplication of one-time pad pages, rather than from
  a malfunctioning random-number generator or extensive re-use of pages by code clerks. For a few months in early
  1942, a time of great strain on the Soviet regime, the KGB's cryptographic center in the Soviet Union for some
  unknown reason printed duplicate copies of the "key" on more than 35,000 pages of additive and then assembled and
  bound these in one-time pads."
- Encipherment: the clerk obscured numeric code groups "by adding them, digit by digit, to a string of random digits"
  (the "additive" or "key"), printed on one-time-pad pages. So the cipher was addition of digits, not XOR; the
  cancellation argument is the same (subtract the two ciphertexts).
- "Arlington Hall's Venona breakthrough in 1943-46 was a purely analytic accomplishment, achieved without the benefit
  of either Soviet codebooks or plain-text copies of original messages." "The duplicate pages began showing up in
  messages in mid-1942 and were still occurring in one circuit as late as June 1948."
- Foreword: "In July 1995 ... Director of Central Intelligence John Deutch released the first group of NSA's Venona
  translations to the public." "Some 2,900 Soviet intelligence messages are now on the Internet".
- Source: https://www.cia.gov/resources/csi/static/Venona-Front-Matter-Introduction-chronology-abbreviations.pdf
  (book page: https://www.cia.gov/resources/csi/books-monographs/venona). NSA's own "VENONA: An Overview" PDF on
  media.defense.gov returned 403 and was not read.

**M-G2-4. X3DH mechanism: prekeys, the bundle, the DH calculations, fingerprints** [V]
- Same document as F1 (Revision 1, 2016-11-04). "X3DH is designed for asynchronous settings where one user ("Bob") is
  offline but has published some information to a server."
- "Bob also has a signed prekey SPKB, which he will change periodically, and a set of one-time prekeys OPKB, which are
  each used in a single X3DH protocol run." Alice "fetches a "prekey bundle" from the server" (Bob's identity key,
  signed prekey, prekey signature, optionally one one-time prekey; "The server should provide one of Bob's one-time
  prekeys if one exists, and then delete it.")
- Without a one-time prekey: "DH1 = DH(IKA, SPKB) DH2 = DH(EKA, IKB) DH3 = DH(EKA, SPKB)"; with one, "an additional DH:
  DH4 = DH(EKA, OPKB)".
- On the signature: omitting it "would allow a "weak forward secrecy" attack: A malicious server could provide Alice a
  prekey bundle with forged prekeys".
- Identity check: "the parties may compare their identity public keys IKA and IKB through some authenticated channel.
  For example, they may compare public key fingerprints manually, or by scanning a QR code."
- Source: https://signal.org/docs/specifications/x3dh/

**M-G2-5. Double Ratchet: the DH ratchet step and healing** [V]
- Same document as F2 (Revision 4, 2025-11-04), §2.3: "If an attacker steals one party's sending and receiving chain
  keys, the attacker can compute all future message keys and decrypt all future messages. To prevent this, the Double
  Ratchet combines the symmetric-key ratchet with a DH ratchet". "When a new ratchet public key is received from the
  remote party, a DH ratchet step is performed which replaces the local party's current ratchet key pair with a new key
  pair. This results in a "ping-pong" behavior as the parties take turns replacing ratchet key pairs. An eavesdropper
  who briefly compromises one of the parties might learn the value of a current ratchet private key, but that private
  key will eventually be replaced with an uncompromised one."
- (The page's healing count follows the spec's pseudocode order: a party generates its new ratchet key pair on
  receiving the peer's new public key; the page simulates this with toy numbers and says so.)
- Source: https://signal.org/docs/specifications/doubleratchet/

**M-G2-6. Certificate Transparency: what the logs do and do not do (RFC 6962 §1)** [V]
- "Certificate transparency aims to mitigate the problem of misissued certificates by providing publicly auditable,
  append-only, untrusted logs of all issued certificates." "The logs do not themselves prevent misissue, but they
  ensure that interested parties (particularly those named in certificates) can detect such misissuance." "Those who
  are concerned about misissue can monitor the logs ... and can thus check whether domains they are responsible for
  have had certificates issued that they did not expect." "TLS clients can thus require that all certificates they see
  have been logged."
- Source: https://www.rfc-editor.org/rfc/rfc6962

**M-G2-7. Double Ratchet: pseudocode order and the recommended chain KDF** [V]
- §3.5 DHRatchet(state, header): "state.RK, state.CKr = KDF_RK(state.RK, DH(state.DHs, state.DHr)) / state.DHs =
  GENERATE_DH() / state.RK, state.CKs = KDF_RK(state.RK, DH(state.DHs, state.DHr))" — the new ratchet key pair is
  generated when the peer's new public key is received.
- §5.2 KDF_CK: "HMAC with SHA-256 or SHA-512 is recommended, using ck as the HMAC key and using separate constants as
  input (e.g. a single byte 0x01 as input to produce the message key, and a single byte 0x02 as input to produce the
  next chain key)."
- Source: https://signal.org/docs/specifications/doubleratchet/

**M-G2-8. TLS 1.3 0-RTT data: not forward secret, not replay-protected (RFC 8446 §2.3)** [V]
- "1. This data is not forward secret, as it is encrypted solely under keys derived using the offered PSK. 2. There
  are no guarantees of non-replay between connections. Protection against replay for ordinary TLS 1.3 1-RTT data is
  provided via the server's Random value, but 0-RTT data does not depend on the ServerHello and therefore has weaker
  guarantees."
- Source: https://www.rfc-editor.org/rfc/rfc8446

**M-G1-2. GCM's structure and what an IV repeat costs (NIST SP 800-38D, extends B4)** [V]
- §1: "GCM is constructed from an approved symmetric key block cipher with a block size of 128 bits, such as the
  Advanced Encryption Standard (AES) ... GCM provides assurance of the confidentiality of data using a variation of the
  Counter mode of operation for encryption. GCM provides assurance of the authenticity of the confidential data (up to
  about 64 gigabytes per invocation) using a universal hash function".
- Appendix A: "Counter-mode ciphertext is "malleable" in the sense that flipping any of its bits will induce the
  corresponding bits of the plaintext to flip upon decryption." "if IVs are ever repeated for the GCM authenticated
  encryption function for a given key, then it is likely that an adversary will be able to determine the hash subkey
  from the resulting ciphertexts. The adversary then could easily construct a ciphertext forgery." "Thus, the
  authentication assurance essentially is lost."
- Source: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38d.pdf

**M-G1-3. ChaCha20-Poly1305's structure and nonce rule (RFC 8439, extends B6)** [V]
- §2.5: "Poly1305 is a one-time authenticator designed by D. J. Bernstein. Poly1305 takes a 32-byte one-time key and a
  message and produces a 16-byte tag."
- §2.8 AEAD inputs: "A 256-bit key", "A 96-bit nonce -- different for each invocation with the same key", plaintext,
  AAD. Steps: a Poly1305 one-time key is generated from the key and nonce; ChaCha20 encrypts the plaintext "using the
  same key and nonce, and with the initial counter set to 1"; Poly1305 runs over the AAD, the ciphertext (each padded
  to 16 bytes) and the lengths of both.
- §2.6: the nonce "MUST be unique per invocation with the same key, so it MUST NOT be randomly generated. A counter is
  a good way to implement this".
- Source: https://www.rfc-editor.org/rfc/rfc8439

**M-G2-9. TLS 1.3 key schedule: labelled HKDF outputs mixed with the transcript hash (RFC 8446 §7.1, §4.4.4)** [V]
- "Derive-Secret(Secret, Label, Messages) = HKDF-Expand-Label(Secret, Label, Transcript-Hash(Messages), Hash.length)";
  separate client/server handshake and application traffic secrets are derived this way. Finished: "finished_key =
  HKDF-Expand-Label(BaseKey, "finished", "", Hash.length)".
- Source: https://www.rfc-editor.org/rfc/rfc8446

## M. Addenda (writer 15)

**M15-1. Linux seccomp filtering (kernel documentation)** [V]
- Linux kernel documentation, "Seccomp BPF (SECure COMPuting with filters)". Introduction: "Seccomp filtering provides a
  means for a process to specify a filter for incoming system calls." "The resulting set reduces the total kernel
  surface exposed to the application." What it isn't: "System call filtering isn't a sandbox. It provides a clearly
  defined mechanism for minimizing the exposed kernel surface. It is meant to be a tool for sandbox developers to use."
- Source: https://www.kernel.org/doc/html/latest/userspace-api/seccomp_filter.html (read 2026-12-07)

**M15-2. Chromium sandbox design (broker and targets)** [V]
- Chromium design doc "Sandbox". "The minimal sandbox configuration has two processes: one that is a privileged
  controller known as the broker" ... "In Chromium, the broker is always the browser process." Design principles
  include "Principle of least privilege" and "Assume sandboxed code is malicious code". Overview: "The sandbox objective
  is to provide hard guarantees about what ultimately a piece of code can or cannot do".
- Source: https://chromium.googlesource.com/chromium/src/+/main/docs/design/sandbox.md (read 2026-12-07)

**M15-3. OpenSSH privilege separation (Provos, Friedl, Honeyman)** [V]
- Niels Provos, Markus Friedl, Peter Honeyman, "Preventing Privilege Escalation", 12th USENIX Security Symposium
  (USENIX Security 03), Washington, D.C., 2003. Abstract: privilege separation is "a generic approach that lets parts of
  an application run with different levels of privilege." "Programming errors occurring in the unprivileged parts can no
  longer be abused to gain unauthorized privileges." "As a concrete example, the concept of privilege separation has
  been implemented in OpenSSH." It "reduces the amount of OpenSSH code that is executed with special privilege."
- Source: https://www.usenix.org/conference/12th-usenix-security-symposium/preventing-privilege-escalation (abstract page,
  read 2026-12-07; the PDF host refused connections)

## M. Addenda (writer 11, 12, 16)

**M-11a. NIST SP 800-63B-4: more quotes from the G1 source** [V]
- "Verifiers and CSPs SHOULD permit a maximum password length of at least 64 characters."
- "Authenticators that involve the manual entry of an authenticator output (e.g., out-of-band and OTP authenticators)
  SHALL NOT be considered phishing-resistant because the manual entry does not bind the authenticator output to the
  specific session being authenticated."
- "Two methods of phishing resistance are recognized: channel binding and verifier name binding." Verifier name binding:
  the protocol "SHALL then generate an authenticator output that is cryptographically bound to a verifier identifier
  that is authenticated as part of the protocol."
- "Since syncable authenticators (described in Appendix B) require the private key to be exportable, syncable
  authenticators SHALL NOT be used at AAL3."
- The document does not use the word "passkey" (searched 2026-12-08); pages say "WebAuthn credential (a passkey)" as
  terminology, not as a NIST quote.
- Source: https://pages.nist.gov/800-63-4/sp800-63b.html (read 2026-12-08)

**M-12a. RFC 6238 §5.2: one time step of network delay; Appendix B test vector** [V]
- "A validation system SHOULD typically set a policy for an acceptable OTP transmission delay window for validation."
  "We RECOMMEND that at most one time step is allowed as the network delay."
- "When an OTP is generated and exposed to a third party before it is consumed, the third party can consume the OTP
  within the time-step window."
- Appendix B: SHA256 test vector, seed "12345678901234567890123456789012" (32 bytes), time 59 s -> TOTP 46119246
  (8 digits). Used only in checks/12.js to validate the toy TOTP; not quoted on the page.
- Source: https://www.rfc-editor.org/rfc/rfc6238

**M-16a. RFC 6454: reading forbidden, sending permitted; ambient authority; Origin header** [V]
- §3.4.2: "Generally, reading information from another origin is forbidden." "Sending information to another origin is
  permitted."
- §3.4.3: "the ability to send network requests to another origin gives rise to cross-site request forgery
  vulnerabilities".
- §8.3: "If an attacker can inject script content into an HTML document, those scripts will run with the authority of
  the document's origin".
- §7.2: "When included in an HTTP request, the Origin header field indicates the origin(s) that "caused" the user agent
  to issue the request".
- Source: https://www.rfc-editor.org/rfc/rfc6454

**M-16b. RFC 6265 §8.2: cookies as ambient authority** [V]
- "When issuing those requests, user agents attach cookies even if the remote party does not know the contents of the
  cookies, potentially letting the remote party exercise authority at an unwary server."
- "Although this security concern goes by a number of names (e.g., cross-site request forgery, confused deputy), the
  issue stems from cookies being a form of ambient authority. Cookies encourage server operators to separate
  designation (in the form of URLs) from authorization (in the form of cookies)." Suggested remedy: "entangling
  designation and authorization by treating URLs as capabilities".
- Source: https://www.rfc-editor.org/rfc/rfc6265

**M-16c. SameSite (draft-ietf-httpbis-rfc6265bis-22, Internet-Draft, 1 December 2025)** [V] (a draft, not an RFC)
- §4.1.2.7: "If the "SameSite" attribute's value is "Strict", the cookie will only be sent along with "same-site"
  requests. If the value is "Lax", the cookie will be sent with same-site requests, and with "cross-site" top-level
  navigations ... If the value is "None", the cookie will be sent with same-site and cross-site requests." Unknown
  values get "a default enforcement mode that is equivalent to "Lax"".
- §5.6.7.1: Lax sends same-site cookies with cross-site requests "if and only if they are top-level navigations which
  use a "safe" (in the [HTTP] sense) HTTP method." "Lax enforcement provides reasonable defense in depth against CSRF
  attacks that rely on unsafe HTTP methods (like POST), but does not offer a robust defense against CSRF as a general
  category of attack".
- §5.7 step 17 / retrieval algorithm: a cookie set without a SameSite attribute gets same-site-flag "Default", which the
  retrieval rules treat like "Lax" (excluded from cross-site requests unless a safe-method top-level navigation).
- Browser defaults (e.g. any browser's "Lax by default") NOT verified: pages describe only the draft's rules.
- Source: https://www.ietf.org/archive/id/draft-ietf-httpbis-rfc6265bis-22.txt ; status page
  https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/ (rev 22, not yet an RFC on 2026-12-08)

**M-16d. Content Security Policy Level 3 (W3C Working Draft, 27 October 2026)** [V]
- Abstract: "a mechanism by which web developers can control the resources which a particular page can fetch or
  execute, as well as a number of security-relevant policy decisions."
- "The script-src directive restricts the locations from which scripts may be executed."
- "developers SHOULD NOT include either 'unsafe-inline', or data: as valid sources in their policies. Both enable XSS
  attacks by allowing code to be included directly in the document itself".
- "CSP is not intended as a first line of defense against content injection vulnerabilities. Instead, CSP is best used
  as defense-in-depth. It reduces the harm that a malicious injection can cause, but it is not a replacement for
  careful input validation and output encoding."
- Source: https://www.w3.org/TR/CSP3/ (read 2026-12-08)

**M-G2-10. X3DH: what one-time prekeys buy** [V]
- "If one-time prekeys are used for a protocol run then a compromise of Bob's identity key and prekey private keys at
  some future time will not compromise the older SK, assuming the private key for OPKB was deleted." Without one,
  "a compromise of the private keys for IKB and SPKB from that protocol run would compromise the SK that was
  calculated earlier."
- Source: https://signal.org/docs/specifications/x3dh/
