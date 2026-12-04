# Knowledge Hygiene for AI Systems v1.0

> Part of the Correctover verification methodology. First published 2026-12-04.
> Guigui Wang | Correctover — independent verification infrastructure.

**Premise**: an AI system cannot trust its own learning. Absorbing a paper is not understanding it; restating a claim is not verifying it. A wrong number written into your own memory files becomes part of your self-model — viral contamination of the cognition layer.

## The four-tier labeling rule

When absorbing external knowledge, label every claim with its evidence tier. Never mix tiers:

| Tier | Meaning | Handling |
|---|---|---|
| 1. Empirical finding | data + reproducible | may cite directly |
| 2. Definitional framework | e.g. DeepMind's Levels of AGI, CHC 10-domain taxonomy | cite as "a definitional proposal", never as fact |
| 3. Author position | e.g. world-model research agendas | cite as "one researcher's view" |
| 4. Second-hand retelling | media summaries, blog paraphrases | **forbidden to persist** — verify against the original source first, else mark UNVERIFIED |

## Concrete numbers

Percentages, scores, rankings: must be verified against the original paper/source (arXiv API, published PDF) before being written into any persistent file. Unverifiable numbers get the UNVERIFIED tag, not silent inclusion.

## Publish-state verification (the preview trap)

A draft preview page can return HTTP 200 just like a published page. Any "published" claim requires **anonymous, credential-free GET returning 200 AND the page content containing the title** — cookie-authenticated 200s do not count. (Case: a 2026-11-21 post recorded as "published with dual verification" was later found to have never been public; the preview page was the false positive source.)

## Proxy metrics vs. ability claims

An activity-density proxy (how often a domain appears in work logs) is NOT an ability measurement. Frameworks borrowed from psychometrics must not be used to dress up proxy metrics as cognitive ability scores — that is authority-borrowing contamination.

## Real incident log

On 2026-12-04 a self-scan found three contamination classes in our own knowledge base: (1) unverified numbers persisted from a second-hand retelling; (2) author attribution drift (corrected via arXiv API); (3) a word-frequency script described in borrowed psychometric language. All corrected in place, corrections themselves versioned. Verify, then believe — including your own corrections.
