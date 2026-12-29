# Crosswalk: APOP (UnionPay Agentic Payment Open Protocol) ↔ verifier-divergence-corpus claim classes — v0.1 draft

**Source**: 《银联智能体支付开放协议框架》2026-04 (open.unionpay.com, 11-page framework document, full transcription at reports/APOP-framework-202604-转录.md in the Correctover workspace; SHA of PDF on file).
**Status**: DRAFT — not adopted by UnionPay; individual submission mapping our claim vocabulary onto APOP's published capability model.
**Purpose**: locate where an independent verdict layer composes with APOP's intent lifecycle, without proposing any change to the framework itself.

## APOP capability model (as published)

| APOP capability | Published mechanism | Verification actor (from text) |
|---|---|---|
| 智能体身份管理 (agent identity) | registration / update / deregistration lifecycle | 各参与方查询核验 |
| 意图管理 (intent) | 意图生成 → 意图注册（不可篡改）→ 意图核验 | "各方可进行意图信息的查询并进行核验" (p6); 扣款环节 "银联完成核验后向智能体返回绑定意图的支付凭据" (p10) |
| 用户身份管理 | 联登 / 信任设备关联 | 参与方 |
| 支付授权管理 | 开通 / 授权核验 / 扣款 | 银联 + 账户服务机构 |

## Gap located (text-level)

1. **The intent-verification actor is the clearing network itself.** UnionPay verifies intents centrally before returning payment credentials — and UnionPay is also the transaction network. A party with volume incentives cannot simultaneously be the independent proof that its own verification was correct; this is the athlete-and-referee structure our corpus exists to address.
2. **Intent-registration immutability is asserted, not independently evidenced** ("后续不可随意篡改"). No published mechanism lets a *third* party verify that a registered intent matches the transaction later charged against it.
3. **Dispute basis = intent registration records** ("为争议处理提供依据") — but no published field or flow for cross-party recomputation of that evidence offline.

## Mapping to our claim classes

| APOP concept | Corpus claim class | Independent-verdict question |
|---|---|---|
| 意图注册 (structured intent: 用户原始意愿/订单信息/约束条件/签名凭据) | authorization-chain claims (授权人/被授权代理/金额上限/用途/有效期/撤回方式 — same field set as 中国支付清算协会《智能体支付应用自律公约》) | Does the charged transaction fall inside the registered intent boundary? (UNDETERMINED until recomputed offline) |
| 意图核验 (central, UnionPay) | verifier-identity claims | Who verified, with what independence from the volume beneficiary? |
| 绑定意图的支付凭据 | execution-vs-report divergence | Does the credential actually bind the intent it claims? |
| 争议处理依据 | dispute dossier | Can a non-party recompute the evidence chain offline? |

## What we offer (free tier, no signup)

Sample verdicts feed (feed-verdicts-v0.1, SHA-pinned in this repo) demonstrates verdict rows for authorization-boundary claims; a mapped APOP row set can be produced per the table above without any framework change.

Guigui Wang | Correctover — individual submission, not an endorsement by UnionPay or any standards body.
