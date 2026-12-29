# AAIF AE-WG assurance table: cross-case coverage matrix — v0.1 (2026-12-29)

**Purpose**: make the cross-case comparison mechanical (asked in wg-attestation-and-evidence#11). Two row-structures are in play and must not be conflated: (A) the WG assurance table rows — acting-side-only / observer-preserved / both-sides & timing boundaries (who holds the evidence); (B) TKCollective's #11 retention tiers — Row 1 signed result + key → Row 2 + inputs + pinned rule → Row 3 readable-not-replayable → Row 4 + independently authenticated agreement (how much a later reader can establish). This matrix maps every contributed worked case onto both.

| # | Case (contributor) | Domain | Check timing | (A) WG rows exercised | (B) retention tiers needed | Explicit unresolved states? |
|---|---|---|---|---|---|---|
| #1 | AMEP pinned vectors (DSHCorrectover) | agentic action verdicts | post | both-sides | Row 1–2 | yes (UNDETERMINED + unresolved_reason) |
| #2 | payment receipts (holistis) | commerce disputes | post/dispute | both-sides | Row 1–3 | partial |
| #4 | coding-agent outages (referenced by #5) | infra | during | observer | Row 1 | — |
| #5 | reply-loss retries (jw-ond) | business writes | during/post | observer | Row 1–2 | yes |
| #6 | mid-execution cases (Cheliot) | python stdlib vectors | during | both-sides | Row 1–3 | yes |
| #7 | shipment quantity audit (nahatav) | UN/CEFACT | post | observer | Row 1–2 | partial |
| #8 | missing decision (ogasurfproject) | record completeness | post | acting→observer (declared) | Row 1 | yes (declared gap) |
| #9 | tool-definition version (Paraphern) | approval replay | pre+post | both-sides | Row 2 (pinned tool def) | partial |
| #10 | clock/anchoring (giskard09) | sequencer time | post | observer | Row 1 (+time basis) | yes |
| #11 | pre-purchase price check (TKCollective) | agentic commerce | pre | both-sides | Row 1–4 (only case reaching Row 4) | yes (*_unresolved family) |
| #12 | one-time approvals (arian-gogani) | consumed/replayed/rebound | during | both-sides | Row 1–2 | yes |
| #13 | agentic-commerce half-page (DSHCorrectover) | verifier-side columns | post | both-sides | Row 1–2 | yes |

## Findings from the mechanical pass

1. **Row 4 is reached only by #11** — the independently-authenticated-agreement tier is the empty band across all other cases. That is the layer where an external verdict feed attaches (our #1/#13 position); it is also where Tanilo's check and post-action verdicts compose.
2. **Row 3 (readable-not-replayable) is exercised by #2 and #6 only.** Most designs keep-or-drop the replay silently; only these name the state.
3. **Pre-action coverage is thin**: #9 (approval) and #11 (price check) are the only pre-timed cases; everything else is during/post. The table's pre-action column currently rests on two contributors.
4. **Timing-basis is a single-point dependency**: #10 is the only case interrogating whose clock anchors "when". Every Row-2+ replay inherits that dependency.

Maintained by Guigui Wang | Correctover in verifier-divergence-corpus (this file is the working copy; the WG-facing comment links here). Corrections welcome with commit anchors.
