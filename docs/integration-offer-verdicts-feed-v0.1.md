# Integration proposal: verdicts feed × AAIF worked-case contributors — v0.2 (2026-12-29; v0.1 same day)

**Positioning** (unchanged, per public facts card): independent, verifiable verdict data on AI-agent actions. Two pillars only: (1) independent-third-party verdicts, (2) continuous verification (gate + verdicts feed). No one-off reviews. This document turns the AAIF worked-case table into an integration path — public, no prices on this page, commercial terms discussed privately per participant.

## What each contributor produces vs what we produce

| Contributor | Asset | Layer | Composition |
|---|---|---|---|
| TKCollective (Tanilo) | pre-action check + signed receipts (RFC 8785 replay) | action-PRE | their receipt → our feed re-checks the action that followed it |
| holistis (#2) | payment receipt vectors | dispute/post | their vectors → corpus third-party feeding, attribution to them |
| arian-gogani (#12) | one-time approval vectors | action-DURING | same feeding channel |
| Cheliot (#6) | mid-execution stdlib vectors | during | same |
| DSHCorrectover (#1/#13) | verdicts on post-action divergence + corpus | action-POST | the feed itself |

**The seam is #11's Row 4**: an external, non-participant verdict layer that none of the pre/during-action assets reach alone.

## Commercial structure (explicit, prices quoted privately per scope — no numbers on public pages, per our terms hygiene)

Every shape has a **free evaluation tier** (so a contributor can verify the mechanism before committing) and a **paid production tier**:

| Shape | Free evaluation tier | Paid production tier |
|---|---|---|
| 1. Corpus third-party feeding | always free, attribution stays with contributor | — (feeding stays free; value accrues to the shared corpus both sides sell against) |
| 2. Verdicts feed subscription | public sample rows, pinned | **paid**: per-scope subscription (claim classes × volume × delivery), quoted privately, invoice on agreement |
| 3. Conformance gate for receipt specs | free for public specs | **paid**: private-spec gates + per-release verdict reports for closed corpora |

**Purchasing path for production tiers**: private quote → invoice → feed/gate credentials. Evaluation tiers carry no signup wall; production tiers begin at a signed scope.

## Three integration shapes

1. **Corpus third-party feeding** (already our published process): contributor vectors enter `verifier-divergence-corpus` pinned + attributed to the contributor, CC0 on vector data. Raises the corpus every contributor's buyers see; attribution stays theirs.
2. **Verdicts feed subscription**: mapped verdict rows (our claim classes ↔ the contributor's vocabulary — e.g. crosswalk-APOP style) delivered as a pinned, offline-replayable feed. Free sample tier public in this repo; paid tiers quoted privately per integration scope.
3. **Conformance gate for receipt specs**: CI gate that re-runs a contributor's own replay suite against pinned vectors on every release of their spec (the same mechanism we run on ourselves). Free for public specs.

## Why composition beats either side selling alone

A buyer deploying an agent that spends money needs the whole chain: pre-action check (#11/#9), in-flight boundary (#6/#12), post-action verdict (#1/#13), dispute evidence (#2/#7). No single contributor covers it. The matrix (aaif-assurance-cross-case-matrix-v0.1.md) is the coverage map; this document is the commercial path.

## Terms hygiene (binding on us)

- No prices on this page (exploratory stage). No default-confirmation wording. Individual-researcher disclosure applies to all outreach: Guigui Wang, no registered corporate entity.
- Attribution discipline: contributor assets stay attributed to contributors; our corpus adds, never absorbs.
- This is an integration proposal, not an endorsement solicitation.

Guigui Wang | Correctover — individual submission.
