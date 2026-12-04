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

## Prokura replay row ingested — 2026-12-04（TPV-004）

taheri-h（prokura-verify 维护方，PR #11 作者）提交全量重放 row，本节收录并取代上节末行「版本漂移」判定：

- **复核对象**: 本仓 @ `201fd55c` × prokura-verify main @ `69b9a686`（含已 merged 的 PR #11，无额外补丁）
- **环境**: Python 3.13.5 + cryptography 50.0.2（OpenSSL 4.0.3），另跑 pyca 51.0.0（OpenSSL 4.1.1）结果逐格一致；Node v24.22.1，node:crypto on OpenSSL 3.5.9
- **harness**: 本仓 verify.mjs @ 201fd55c → exit 0, HARD CHECKS ALL PASS, **62 PASS / 0 FAIL**（覆盖 noble/tweetnacl/node:crypto）
- **wrapper**: 24 case（10 编码 × forged + all-zero 签名 + PA-001..004）全预期 reject，Python ed25519_ok 与 TS ed25519Ok 均 **24/24 reject**，无语言间分歧；裸 pyca 50.0.2 单独跑 **accept 17/24**，裸 node:crypto **reject 24/24**（原生库层分歧实锤：仅调 Ed25519PublicKey.verify() 即放行 17 个小阶/零秘密伪造——wrapper 层必要性的第三方量化）
- **PA-004 注**: 仍使用 v1.1 已移除的 `edff…` 编码；wrapper 对其 reject
- **漂移判定更正（Prokura 主动纠错）**: 此前「pyca 50.0.2 与 44.0.3 存在版本漂移」的说法**撤回**——早先观察对象是 v1.1 已移除的 `eeff…/edff…` 非规范向量；现行 10 编码上 pyca 50.0.2 判定与 rows.json 所记 pyca-44.0.3 行（及 51.0.0）**完全一致**，属**一致性数据点而非漂移**。数据作者方独立交叉核对：8/8 现行编码判定逐格吻合（2026-12-04，本仓本地 rows.json 比对）
- **环境标签约定**: 复现方提议 verifier 键名钉实现+版本（`pyca-50.0.2`，`:ZERO` 后缀标零秘密载荷判定）——**采纳**为后续外部 row 命名规范
- **收据**: `RECEIPTS/prokura-taheri-pyca50-20261204.json`（10 行判定数组逐字收录，SHA-256 `e3f97cb33e19b1ab804a943a5062cb80ffca259d3371cd0efe8ee713016ff2dd`）；来源=google-agentic-commerce/AP2#118 评论 `7382524303`（2026-12-03T15:04:43Z，作者 taheri-h，归因 API 实证；评论体 SHA-256 `652a9a3ed64ec8c44d441eb165f38bccf639ff465f1f714f19a4aa0fea09e7f9` 实算）

## Andrii Akhtanin (Radiolaria) RA-domain independent replay — 2026-12-04（TPV-005）

radiolaria.dev 独立实现方 Andrii Akhtanin 在 agent2agent 线程对 RA 跨核验套件完成**首个非作者方独立执行**，关闭 Brennan Zambo 记录的「无独立执行者」限制：

- **复核对象**: correctover-recovery-admission @ `edae114` × jdieselny/aix-core @ `1bfd668` / `a1372caf` / `5604dad`（四 commit 均经 GitHub API 逐锚实证）
- **结果**: ①`1bfd668` 修复关闭——原 28 测试全过，真签名 retry_safe=true 的 EXECUTED_ONCE 收据修复前过/修复后拒，JSON 与 MB1 均从已识别签名状态派生结果；②`a1372caf` after-effect 崩溃控制复现——30 测试过（含 fsync 后提前 exit 子进程：重启后效果数=1、新 handler 不叫、OUTCOME_UNKNOWN/retry_safe=false 保留）；③`5604dad` 34 测试全过，edae114 输入再生成发布收据**逐字节对上** SHA-256 `eca8a3a6414e2b39689227dcb95e42154c479599e70eaf583178baaf2e34515f`，14/17 与 ECR-8/DISP-1/DISP-5 分歧复现，直呼本数据方 binding() 三记录返回 IN_SCOPE
- **开放项**（复现方原述）: authoritative absence / reconciled 语义=reference-model 边界问题（非观察到的重复银行效果）；两条 cross-check 观察（CLI UPSTREAM_PINS 常量直拷不校验 --ra-dir 实读字节；单改 DISP-5 reconciliation_outcome 得 15/17 exit 0 而新收据仍报原 fixture hash）
- **出处**: 企业邮箱直收两信（IMAP UID 1782375786/1782375797，From andrii@radiolaria.dev，Message-ID 在收据 JSON 内），同帖发 agent2agent 公开列表；线程存档锚已钉（runner 侧快照，hash→内容双证）：Brennan 12-04 复现确认帖 mailarchive.ietf.org/arch/msg/agent2agent/B-P5evjxn5EK1NBfaEqZn60E46E/、本数据方 corpus revision 帖 arch/msg/agent2agent/ETqZX23bUABO-XUf_iXUuafUygY/；Andrii 两帖自身 hash 待 from-address browse 钉（mailarchive 页不渲染原始 Message-ID 头，禁止猜测性补锚）
- **收据**: `RECEIPTS/andrii-radiolaria-ra-replay-20261204.json`
