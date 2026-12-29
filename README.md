# verifier-divergence-corpus

<p align="center"><img src="assets/social-preview.png" alt="Correctover — independently verifiable verdict data for AI agent actions" width="720"></p>

[![gate-selftest](https://github.com/DSHCorrectover/verifier-divergence-corpus/actions/workflows/gate-selftest.yml/badge.svg)](https://github.com/DSHCorrectover/verifier-divergence-corpus/actions/workflows/gate-selftest.yml) 

<img src="docs/verify-asciinema.svg" width="800" alt="node verify.mjs replay — 62 PASS">

> Notes, vectors, and replay scripts for our upstream verification work are collected at [correctover-api.pages.dev/battlefield](https://correctover-api.pages.dev/battlefield)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24618874.svg)](https://doi.org/10.5281/zenodo.24618874) **Reproduction dataset published:** this repository is archived and citable as [10.5281/zenodo.24618874](https://doi.org/10.5281/zenodo.24618874) (2026-11-28; 20 files, manifest-locked; independent third-party verification log included).
> 🛡️ Part of [Correctover Agent Audit Hub](https://github.com/DSHCorrectover/agent-audit-hub) — open an [Audit Request](https://github.com/DSHCorrectover/agent-audit-hub/issues/new?template=audit-request.yml) or [Data Request](https://github.com/DSHCorrectover/agent-audit-hub/issues/new?template=data-request.yml).


> **Positioning**: We certify that an agent's action did not exceed the authorization it was actually granted — with evidence a third party can re-verify offline.
> （我们证明：Agent 的每一个动作没有越出它实际被授予的授权——以任何第三方都能离线重验的证据为准。）— Independent Authorization Verification / Court-ready Evidence

**Ed25519 small-order zero-key forgery — cross-verifier verdict divergence dataset (v1.1, 2026-11-20)**

**v1.2** (2026-12-04): 10 vectors = 8 canonical small-order encodings (orders 1/2/4/4/8/8/8/8) + 2 **non-canonical encodings with the sign bit set on a zero x coordinate** (orders 1 and 2; RFC 8032 decoding refuses these). Earlier v1.1 drafts described re-encodings with `y' = y + p` — that description was wrong and is corrected here following an outside run (holistis, 2026-12-05, see commit note). Empirical core result unchanged: the *same small-order group element* changes verdicts depending on encoding; any enumeration/denylist-style defense is incomplete by construction; only a decode-then-subgroup property test (8P = I / `isSmallOrder`) is complete.

## One-page thesis

The same zero-secret forgery — a public key taken from the 8-point small-order torsion subgroup of Ed25519, paired with a signature an attacker computes without knowing any scalar — produces **different verdicts on every mainstream verifier**:

| Verifier (same machine, same vectors) | accepts enumerated R=S·G forgery | accepts all-zero signature |
|---|---|---|
| @noble/curves 2.4.0 `verify()` **default** | **10/10** | **10/10** |
| @noble/curves 2.4.0 `{zip215:true}` | 10/10 | 0/10 |
| @noble/curves 2.4.0 `{zip215:false}` | 0/10 | 0/10 |
| tweetnacl (latest) | 10/10 | 5/10 |
| OpenSSL CLI 3.5.7 (`pkeyutl -rawin`) | 10/10 | 5/10 |
| pyca/cryptography 44.0.3 | 10/10 | 5/10 |
| pyca/cryptography 51.0.1 | 10/10 | 1/10 |
| jwcrypto 1.6.3 | 4/10 | 2/10 |
| python-jose 3.5.0 | 0/10 | 0/10 |
| pycryptodome | 0/10 | 0/10 |
| Bouncy Castle 1.78.1 (JCA) | 0/10 | 0/10 |
| node:crypto (**Node ≥ 24.19.0**; OpenSSL 3.5.8 lib) | 0/10 | 0/10 |

> **Label note (2026-12-21).** This row measures **Node**, not OpenSSL. The small-order check was added in nodejs/node#64026 (*crypto: reject small-order EdDSA points during verify*, commit 7907134734) and shipped in Node v24.19.0 on 2026-08-03; it appears in `CHANGELOG_V24.md` and in neither `CHANGELOG_V22.md` nor `CHANGELOG_V23.md`. Control: same OpenSSL 3.5.7 — Node 22.23.0 accepts, Node 24.20.0 rejects. Node 22.24.0 carries OpenSSL 3.5.10, the newest in the tree, and still accepts. The check runs inside `verify()`, not at key import — `createPublicKey` succeeds on every version tested, so this is not a parsing or SPKI-encoding difference.

## ⚠️ Erratum 2026-12-03 (v1.1) — builder defects fixed, vector locks re-issued

Three builder defects were found and fixed (credit: **Justin Kintzele**, independent cross-check published in [jdieselny/aix-core @ 5604dad](https://github.com/jdieselny/aix-core/blob/5604dad/docs/CORRECTOVER_INDEPENDENT_VERIFICATION_2026-12-02.md)):

1. **Group order L was wrong** in `corpus-build.mjs` (+2,800,174,936,941,350 off RFC 8032 L). With the wrong ℓ, `k_true mod ord(A)` was non-zero on 7/8 rows — the "k ≡ 0 mod ord(A)" property claimed for RSB rows did not hold as stated. **Rebuilt with true ℓ: all 8 rows now satisfy `S·G == R + k·A` with `k = H(R‖A‖M) mod ℓ_true`.**
2. noble / node:crypto / openssl-cli rows verified the base message instead of the enumerated per-encoding message variant `Mv`. All rows now verify `Mv` consistently.
3. `SIG_ZERO` used `R = 00..00` (an order-4 point encoding), not the identity. The ZERO family is rebuilt with `R = 0100..00`.

**Current locks (supersede any earlier pins):**
- repo commit: `2704e43004fc` (data-defining commit; docs commits after it do not touch vector files)
- `vectors.json` sha256: `82d15c0a0c587f961f41a21bfc1dca3d083a1f2a28d41117e371bfd0f726e52a`
- `rows.json` sha256: `f756ab8227220f34cd52185fe830c0e026037cae841a5ac79b575d41d100e348`

Any external citation pinning the previous `vectors.json` lock `0c517462…` should re-pin to the hashes above. The divergence findings themselves (noble/openssl accept vs tweetnacl/node/pyca reject on small-order encodings) are **unchanged in direction**; what changed is the precise math property each row certifies and the ZERO-family shape.

Per-encoding rows: `rows.json` (machine-generated, SHA-256-locked in `manifest.sha256`). Every vector's verification equation `S·G == R + k·A` (k = H(R‖A‖M) mod ℓ) is independently verified true before testing — acceptance vs rejection is a **policy choice per implementation**, not a math disagreement.

**A trust decision that flips on library choice is not a verification result — it is an implementation artifact.** Any protocol that treats `verify() == true` as a trust anchor (receipts, DSSE, attestation, payment signing) inherits whichever verdict its dependency vendor chose. The fix is not "use a different library"; it is an evidence layer that pins the decision: pinned vectors, pinned semantics, independent replay. That is what this corpus is for.

## Attack construction (zero secret, attacker-side only)

```
S ← canonical scalar (attacker-chosen, fixed)
R ← S·G                      ← public point arithmetic, no secret
A ← small-order encoding     ← 8-torsion subgroup; ord(A) ∈ {1,2,4}
sig ← R ‖ S
enumerate message variant #n until k = H(R‖A‖Mₙ) mod l ≡ 0 (mod ord(A))   — ≤ 2³ hashes
then S·G == R + k·A holds exactly (cofactorless); cofactored: 8·(k·A) = 0 always
```

Every vector in `vectors.json` ships with its message variant and the equation check (`math_eq_verified: true` for all 8 encodings). The all-zero signature (`R=I, S=0`) additionally demonstrates degenerate-case acceptance.

## Files

| file | purpose | license |
|---|---|---|
| `vectors.json` | 8 canonical small-order encodings (orders 1/2/4/4/8/8/8/8, each proven `8P=I`) + 2 non-canonical sign-bit-on-zero-x encodings (v1.2), message variants, forged signatures | CC0 |
| `rows.json` | machine-run verdict matrix, 6 verifier configurations × 10 vectors × 2 signature shapes (openssl-cli/pyca pending on v1.1 rows — replay yours) | CC0 |
| `corpus-build.mjs` | deterministic generator: re-enumerates torsion encodings from curve math, rebuilds vectors, re-runs the matrix | MIT |
| `verify.mjs` | replay harness: asserts vectors.json/rows.json consistency and re-executes the verdicts on your stack | MIT |
| `manifest.sha256` | content lock | — |

## Reproduce (30-second PoC)

```bash
git clone https://github.com/DSHCorrectover/verifier-divergence-corpus.git
cd verifier-divergence-corpus
npm i @noble/curves@2.4.0 tweetnacl
node verify.mjs
```

Expected output: `ALL PASS — divergence reproduced on this stack.` (verified on a fresh public clone 2026-11-20; CI runs the same harness on Node 20/22/24 on every push.)

The harness checks, in order: ① SHA-256 manifest lock on vectors/rows ② every encoding is mathematically small-order (8P = I) ③ every forgery satisfies the verification equation S·G == R + k·A ④ re-runs noble (3 option sets), tweetnacl and node:crypto verdicts against the recorded rows on **your** stack — any mismatch tells you *your* verifier's policy differs.

Verdicts for `node:crypto`, OpenSSL CLI and pyca replay with system OpenSSL / Python (`openssl pkeyutl`, `cryptography`).

## Absorbed reviewer critiques (what external reviewers told us, and what changed)

This corpus is built in public and treated as a falsifiable object. Every substantive critique from an external reviewer is absorbed as a concrete change:

| date | reviewer | critique | absorption (this repo) |
|---|---|---|---|
| 2026-11-19 | paulmillr (noble-curves #261) | our initial zip215 semantics reading was wrong | public correction + scope note (`zip215:false` rejects all; not a bypass claim — note below) |
| 2026-11-20 | agentproto list reviewer (J.K.) | **property test > enumeration**: public denylists of small-order points are incomplete (caught 5/8) | v1.1 non-canonical class (above) proving enumeration is insufficient *within one library*; harness now asserts the **cofactored equation is vacuous** for small-order keys (`[8](R+k·A−s·B)==0` holds for any k, any message) — so acceptance is a policy choice, and only a subgroup property test closes it |
| 2026-11-20 | community repro (openai-agents-python #6094) | independent third-party reproduction of a related fail-open pattern | root-cause line absorbed into our agent-authz findings registry; design guidance fed upstream |
| 2026-12-04 | taheri-h (prokura-verify, PR #11) | full replay row @ corpus `201fd55c` + proactive self-correction (version-drift claim withdrawn → consistency data point) | TPV-004 receipt ingested (`RECEIPTS/prokura-taheri-pyca50-20261204.json`): raw pyca 50.0.2 accepts **17/24** forged edge vectors vs raw node:crypto **0/24**; environment-tag naming (`pyca-50.0.2`, `:ZERO`) adopted for external rows |
| (process) | hard-bounce telemetry | domain-level address verification misses dead mailboxes | mailbox-level verification added to our outbound workflow |

If you find a flaw in the corpus or the harness, open an issue — we will absorb it here, dated, the same way.

## Contributing vectors (donations welcome)

External verifiers are invited to donate rows: run `node verify.mjs` on your stack, and submit your environment + verdict matrix (per-vector accept/reject incl. the `-noncanon` vectors) via PR or issue. Requirements:

1. name the exact verifier + version + build environment (**Node version** for node:crypto — the small-order check is a Node-level change since v24.19.0, not an OpenSSL one; plus OpenSSL/Python versions for the other legs),
2. keep vector bytes untouched (`manifest.sha256` is the arbiter),
3. new *vectors* (not rows) need deterministic generation math in the PR description — small-order membership provable (8P = I).

CC0 on data means your rows become public domain on merge, credited by handle.

## Provenance

- First documented publicly in paulmillr/noble-curves#261 (2026-11-19) and corrected/clarified in issuecomment-7027062323 (2026-11-20).
- Related background: small-order rejection guidance per Wycheproof ed25519 `small_order` test vectors; ZIP-215 semantics (Ellumus/Zcash); Solana `is_small_order` pre-checks in @solana/kit. (Correction 2026-12-09: earlier builds cited "RFC 8032 §8.8" — that section actually covers cofactor multiplication in verification, not small-order rejection; RFC 8032 itself carries no small-order rejection recommendation. Pointed out by pyca maintainer alex on issue #16155.)
- Prior public disclosures of the same key-property flaw (credited — this corpus's contribution is the **cross-implementation divergence measurement + data lock**, not the attack class itself): Chainguard's Sigstore identity-point disclosure (chainguard.dev/unchained/no-not-rsa-2048); node-forge CVE-2026-125335 / GHSA-6889-vf6x-f3g5 (small-order keys accepted, fixed 1.4.3); sequoia-openpgp CVE-2026-115838; ecies/js #922 & ecies/rs #180; Mysten Labs, "Taming the many EdDSAs" (ePrint 2020/1244) + the ed25519-unsafe-libs list; Brendel–Cremers–Jackson–Zhao, "The Provable Security of Ed25519" (ePrint 2020/823).
- Maintained by Correctover (AI Reliability) — the deterministic audit-trail engine for agent ecosystems. Contact: wangguigui@correctover.com

## Conformance extension: node-forge (2026-12-05)

- **node-forge@1.4.0**: 4/10 small-order vectors ACCEPT (order1 ×2, order2 ×2; all-zero signature S=0,R=0) — should-reject-all. Independently reproduces GHSA-6889-vf6x-f3g5 state pre-fix (fix landed 1.4.3). Receipt: `RECEIPTS/nodeforge-140-conformance-20261205.json` (sha256 cc6c46632826c264…); idempotent replay: `node receipts-nodeforge-replay.cjs` (NODE_PATH to your node-forge@1.4.0 install) — replay asserts recorded accept-count as replay guard.

## Scope & honesty notes

- Environment: Linux 5.10 x86_64, Node 24.21.0, OpenSSL 3.5.7/3.5.8, pyca 44.0.3, tweetnacl latest (2026-11). Verdicts are environment-tagged, not universal claims.
- Go `crypto/ed25519` was characterized in earlier runs (accepts identity-key forgeries; enumerable) but is **not** in this v1 matrix — no Go toolchain in the build environment. v2 will add it, plus Rust ed25519-dalek.
- `zip215:false` on noble-curves rejects all small-order vectors — the strict path works and is documented upstream; the divergence is about **defaults and cross-library inconsistency**, not a bypass claim.


## Ten-vendor approval-semantic assertion matrix (2026-11-20)

Beyond the Ed25519 divergence vectors, this repo anchors a cross-framework study of agent tool-approval defaults:

- `ten-vendors-check.py` — 10-vendor assertion matrix: 6 offensive lines (fail-open patterns present) + 4 positive baselines (fail-closed implementations worth copying). Each PASS = the vendor's public evidence anchor still holds at the referenced code.
- Run: `GH_TOKEN=<pat> python3 ten-vendors-check.py` (GitHub API only; no vendor code execution; raw-CDN independent).
- Result snapshot: `ten-vendors-latest.json`.
- Disclosure lines: google-gemini/gemini-cli #30369 · openai/openai-agents-python #6094 · microsoft/autogen #8498 · bytedance/deer-flow #8431 · QwenLM qwen-code (vendor-confirmed P1) · AWS amazon-q. Positive baselines: microsoft/semantic-kernel, openai/codex, anthropics/claude-code `mods/sec-default`, meta-llama/llama-stack.
- Every claim passed our two-pass recheck (9 machine verifications + 9 reviewer verifications) before publication; line-number corrections are published as public comments on the issues themselves.

## payment-action receipt vectors (v1)

Derived from this matrix's locked vectors (`payment-vectors.json`, locked in `manifest.sha256`):

- **4 derived vectors** (PA-001..004): small-order encodings mapped to payment-receipt replay scenarios (payment-initiation / escrow-release / refund-initiation / non-canonical pubkey). Expected outcome: `verification-failed` under any conforming payment profile — the class is action-independent.
- **3 structural vectors** (PS-001..003): rule-pointer-missing → `rule-not-identified`; verifier-pin-missing → downgrade to `not-checked`; non-vocabulary outcome strings → `absent`. These enforce the pin schema and closed outcome vocabulary inline.
- **Replay:** `node verify-payment.mjs` (hard checks only; mutation-tested: removing the rule-pointer check turns PS-001 red).
- **Digest algorithm:** whole-file SHA-256 per `manifest.sha256` — not a manifest-style digest; state the algorithm when comparing across corpora.

## payment-action business-semantics vectors (v2, A-structural)

`payment-vectors-v2.json` — 8 scene vectors covering: idempotency-break, partial-success, unknown-state-pollution, amount-field-tamper, timeout-retry-double-pay, rule-pointer, verifier-pin, recovery-admission. Expected outcomes use the closed vocabulary (incl. `partial` for per-item batch outcomes; aggregation over non-verified items is a format violation).

Key semantic anchors: BV-004 encodes "valid signature ≠ legitimate authorization" (receipt-vs-settlement crosscheck); BV-003 encodes "HTTP 200 ≠ verification" (unknown state → not-checked); BV-008 encodes recovery-as-fund-moving-action (admission receipt required). BV-006/007 carry the Lars rule-pointer and Brennan verifier-pin pairings into the business layer.

Replay: `node verify-payment-v2.mjs` (mutation-tested). Grade: A-structural — these are record-format contract checks, not dynamic PoCs.


## v1.1（2026-12-03）

- 枚举扩展至 10 编码：新增 order1-signbit / order2-signbit（x=0 小阶点符号位置位非规范编码，Prokura 独立发现并修复于 prokura-network/prokura-verify#11）
- 五验证器矩阵重跑：signbit 变体零秘密伪造在 noble/tweetnacl/openssl-cli/pyca 全部 ACCEPT，仅 node:crypto reject（该行度量的是 Node ≥ 24.19.0 在 `verify()` 内新增的 small-order 检查，不是 OpenSSL、也不是 SPKI/解析差异——`createPublicKey` 在所有被测版本上均成功）
- manifest.sha256 全量重锁

## IETF normative citation

This corpus is cited as the post-quantum instantiation of the cross-implementation divergence methodology in:

> **draft-correctover-ccs-11** — *Correctover Conformance Shape (CCS): Runtime Verification for AI Agent Tool Calls* (individual submission; posted 2026-12-04), Section "Cross-Implementation Divergence Baselines": https://datatracker.ietf.org/doc/draft-correctover-ccs/

The Ed25519 companion corpus (DOI 10.5281/zenodo.24618874) is cited as the first algorithm-family instantiation in the same section.

## Referenced by

Third-party/official references to this corpus or its methodology (quoted verbatim from public records; no endorsement implied):

- **openai-agents-python** — fix #6179 (merged `7f6f5ea07564`, shipped 0.26.0/0.26.1) verified using the `tenant_id` example from our #6093 report: *"I checked [#6179] on 0.26.0 and 0.26.1 with a local MCP server. After `tools/list`, the server received the application's `tenant_id` on each `tools/call`"* — maintainer comment, 2026-11-30. https://github.com/openai/openai-agents-python/pull/6179
- **x402-foundation/x402 #4127** — our measurement adopted as the normative basis for the `verifier_absent` field in the replay-ledger schema (v3.3.4.3), corpus + DOI cited: *"Re: v3.3.4.3 — verifier_absent + fetch_coverage; thanks for both 11-28 findings"* — schema author, 2026-11-28. https://github.com/x402-foundation/x402/issues/4127
- **Cline** — defect confirmed and ticketed by official triage bot: CLINE-3823 (issue #15817, 2026-11-21). https://linear.app/cline-bot/issue/CLINE-3823
- **QwenLM/qwen-code #17854** — vendor triage: *"Type: bug (security design gap — server-level MCP trust fails open for tools added after the trust grant) … priority/P1"* (2026-11-19). https://github.com/QwenLM/qwen-code/issues/17854
- **AER-1 Conformance Listings row 1** — first implementer-submitted conformance row (paymnts/APAF-1) keyed to this corpus @ `cf47361`, citation lock independently recomputed: *"11/11 small-order encodings rejected at key load"*; LISTINGS.md, edge-verifier-matrix-20261128. https://github.com/DSHCorrectover/edge-verifier-matrix-20261128/blob/main/LISTINGS.md

- **holistis outside run** — independent third-party replay of this corpus at `2704e43004fc` (10/10 vectors checked; findings on our docs stale pins, now fixed): repo `holistis/divergence-corpus-outside-run` (2026-12-05) with results thread in aaif/working-group-proposals #6. Quoted characterization per the runner: a single outside check by one party, unpaid, not an independent review and not a certification, covering the files at that commit only.
Full evidence table (external links, verbatim quotes, replay commands): `reports/外部证据表-被应用案例-20261205.md` in the Correctover workspace; public summary mirrored in `EVIDENCE-INDEX.md` of this repository.

## Commercial verification

Correctover runs a commercial verification service for teams integrating agent tool calls: independent Spot Checks against the vectors in this corpus, with a replay harness and hash-locked report. To discuss an engagement, contact **wangguigui@correctover.com** (async email only). Conformance listings are per the listing mechanism in LISTINGS.md (paid by the verified party).

This repository and the vectors remain open and free under the repo license; nothing above changes the data license.

---

**[Trusted Data Shop](https://correctover.pages.dev/shop)** — verdicts feed / 229,827-vector corpus API / differential snapshots, buy-direct.

---

**Want an independent verdict on your agent's actions?** [Open an Audit Request](https://github.com/DSHCorrectover/agent-audit-hub/issues/new?template=audit-request.yml) or a [Data Request](https://github.com/DSHCorrectover/agent-audit-hub/issues/new?template=data-request.yml) — offline-replayable evidence packs, no opinions. First-time audit requests are free while the registry is in beta.
