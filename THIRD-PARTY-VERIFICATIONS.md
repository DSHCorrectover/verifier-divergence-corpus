# Third-Party Verifications of This Dataset (as of 2026-11-28)

Every entry below was performed by a party independent of the dataset authors, on their own infrastructure, and is verifiable via the linked artifact IDs.

## 1. AER-1 (Brennan Zambo, zambo.dev) — bench pass + independent divergence spot-check (2026-11-28)
- The harness of this dataset passed clean on AER-1's own bench.
- Independent divergence spot-check: `pyca/cryptography` **accepts** the small-order forgery under the identity key and one order-4 key; `libsodium` **rejects** every vector — matching the published matrix.
- Source: email from brennanzambo@zambo.dev, 2026-11-28 12:38 (+08), quoting "your harness passes clean on our bench, and we spot-checked the divergence independently… Same result you published. The claim holds." Original retained by the dataset author; AP2#402 thread records the same party's independent re-verification of the companion family bundle.

## 2. AP2 crosswalk family re-verification (2026-11-28)
- Two independent parties re-fetched the companion pinned bundle (DSHCorrectover/ccs-ap2-pinned-family @ `4271ac0`) and recomputed its SHA-256 to the manifest lock `a9f491074e369e01f1cb66bfd9d7a13e27082773814d2b7743e24a10b35f09f8`, then replayed the checker with all vectors achieved.
- Recorded on google-agentic-commerce/AP2#402: comment IDs `7233834835` (dataset author confirmation) and `7233934258` (independent re-verification by AER-1, 5 minutes after confirmation).

## 3. Joint interop note (four verifiers, one fixture set)
- A Zenodo-DOI technical note (in progress, stafordtituss/amep PR #61) carries this dataset's maintainer as one of four author parties; the fourth column is pinned at DSHCorrectover/ccs-ap2-column @ `9307b07` (38 rows, 13 self-checks).

## Verification semantics note
Small-order Ed25519 points (identity, order-4 subgroups) are accepted by some mainstream verifier implementations and rejected by others under the same input. The fixed vectors in `vectors.json` reproduce this divergence deterministically; `rows.json` records per-implementation results; `manifest.sha256` locks all files. Signature validity is not authorization validity: an accepted signature under these vectors demonstrates verifier-policy divergence, not authorization.

## 4. x402 protocol-side receipt (2026-11-28)
- x402-foundation contributor `llm-9-to-5` provided a pinned Ed25519 public key (JWKS, `kid nightshift-measure-1`), an ecosystem record, and a detached signature over RFC 8785 JCS bytes, explicitly for independent verification from this dataset's side ("thanks, yes please").
- Pinned verbatim at `RECEIPTS/x402-4127-comment-7237482370.md` (SHA-256 of comment body: 0672807f1b359260d05935b2d584b33e8c88c449c67f0a5d057f78a0f8a617ee; comment id 7237482370).
- Status: receipt integrated into the maintainer's registered data-IP dossier — data-product IP registration filed with the Shanghai Municipal Intellectual Property Administration (under review; docket 202611280000001 / 202611280000003). This is a filing, not a grant.

## TPV-003 — payment vectors v1+v2 replayed by AER-1 author (2026-11-29)

zambodotdev (AER-1 author; production payment-gateway operator, 153 tools) replayed both payment harnesses at `ef96844454a0` from a clean clone: **30/30 checks PASS, 0 FAIL**, full verifier pin (noble 2.4.0 / Node v24.22.1 linux x64 / noble ed25519 backend), declared digests independently recomputed by Correctover via API fetch — byte-identical match on both files. Source: codespar/mcp-dev-latam#240 comment 7257927416 (attribution API-verified). Row: `RECEIPTS/latam-240-brennan-payment-run-20261129.json`.


## Prokura (prokura-verify) — 2026-12-03

- **实施方**: Prokura（co-founder 独立复核；与 AP2 协同工作，非 AP2 实现）
- **复核对象**: 本仓 @ 5a67313 × prokura-verify @ 3806eb3
- **双路径**: Python（pyca/cryptography 50.0.2，`ed25519_ok`）与 TypeScript（node:crypto / OpenSSL 3.5.9，`ed25519Ok`）——22/22 vectors.json cases + PA-001..004 全部 reject；裸 pyca 单独跑 6/22 accept（fail-open 被其增强检查拦截）
- **枚举盲区发现（反向贡献）**: Prokura 发现本仓 v1 小阶点枚举未覆盖 **符号位置位非规范编码**（x=0 小阶点 sign-bit 置位：`0100…0080`、`ecff…ffff`）——零秘密伪造在该类编码下被裸验证器接受。已在 Prokura 网络侧以 y 小阶点+符号位清除修复（prokura-network/prokura-verify#11，含 harness `examples/correctover-corpus/run.sh`）
- **吸收**: 本仓 v1.1 增补上述两条编码（cls=order1-signbit/order2-signbit，math_eq 域算术验证），五验证器实测矩阵：noble/tweetnacl/openssl-cli/pyca 全 ACCEPT（4/5 fail-open 实锤），仅 node:crypto SPKI 路径 reject
- **版本漂移数据点（Prokura 提供）**: 裸 pyca 50.0.2 接受部分 v1.1 非规范向量（rows.json 记 pyca 44.0.3 = reject）——验证器版本漂移实锤，row 待 Prokura 提交后收录
