# Contributing a Verification Run — Join the Verifier Network

**Correctover's verdict corpus is verified by the community, for the community.** Every third-party verification run — an independent replay of our published vectors on your own infrastructure — becomes a permanent, credited entry in this repository's public ledgers.

We run a **contribution-for-credit** model: you contribute a reproducible verification record, you get named public credit. No payment is requested or offered in either direction. Credit is the entire compensation.

## What you can contribute

| Contribution | What it is | Where it lands |
|---|---|---|
| **Independent replay** | You replay any published vector set (command + commit + environment + result line) on your own infrastructure | `THIRD-PARTY-VERIFICATIONS.md` — a dated, attributed entry with a link to your artifact |
| **Conformance row** | You run the checker against your own implementation and report per-case results honestly (pass / fail / inconclusive) | Ledger entry + optional listing in `docs/` pilot records |
| **Divergence finding** | Your verifier disagrees with our published matrix on any vector | Highest-value contribution: we re-check, the corpus gets updated, and you are credited as the discovering party |
| **Companion vector** | A new test vector (with fixture + replay command) that extends coverage | Reviewed, then folded into the next corpus release with your attribution |

## What a valid record looks like

Every contribution must carry the same four anchors we hold ourselves to:

1. **Command** — the exact command(s) you ran, copy-pasteable.
2. **Commit** — the corpus (and your tool, if applicable) pinned by commit SHA.
3. **Environment** — OS, runtime version, hardware class.
4. **Result** — the raw result line(s), unedited. A failure or disagreement is as valuable as a pass — **honest negative results are first-class contributions**.

Anything without all four anchors cannot be ledgered. This is the same bar our own published vectors meet (fixed vectors + idempotent replay), so the record is checkable by anyone without trusting either of us.

## How to submit

1. Open a GitHub issue on this repository with the record, **or** email the record to the contact on the SECURITY.md page (off-list is fine; ask us to open the tracking issue publicly).
2. We re-check every submitted record before ledgering (we replay it or verify the artifact exists and matches). Expect a response within a few days.
3. On acceptance: the entry lands in `THIRD-PARTY-VERIFICATIONS.md` with your name/handle, date, and artifact link. You may request a wording change to your own entry at any time.

## Attribution and boundaries

- **Attribution is explicit and permanent**: your name or handle stays on the entry. We do not re-publish your record under our name.
- **What credit is not**: it is not endorsement of us by you, and not endorsement of you by us — each entry speaks for the record it carries (independent-party semantics, see "Verification semantics" in the ledger).
- **No financial terms**: contribution is volunteer; no payment is promised, requested, or implied. If a future paid program exists, it will be announced separately and will never be retroactive to credit entries.
- **Privacy**: submit under the identity you want public. We will not publish contact emails without consent.

## Why this matters

Independent verification is the only thing that turns a published claim into a shared fact. Every replay in the ledger makes the corpus harder to dispute and the ecosystem easier to trust — and puts your name on that outcome. The current ledger already carries independent entries from multiple external verifiers; yours can be the next.

---

*License note: corpus data is CC0-licensed (see DATA-LICENSE); the checker is MIT. Your contributed record is published under the same terms, with attribution preserved.*

*Maintained by Guigui Wang | Correctover — independent verification data. Vectors replayable without us.*
