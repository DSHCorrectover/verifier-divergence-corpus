# Methodology walkthrough: ing-bank/envoy-mcp-openapi-processor dual-era negotiation (2026-12-29)

**Verdict: NO FINDINGS.** Code-level walkthrough of `resolveEra` (mcp.go L199-211), `validateModernHeaders` (header_validation.go L73-118), era surfaces and error-status mapping, against the MCP 2026-07-28 era boundaries. Correctover claim-classes checked: protocol-negotiation divergence, header-vs-body identity divergence, unsupported-version handling.

Vectors walked (all correctly handled):
- declared `_meta` legacy + mirrored header modern → era=modern → header/meta mismatch → 400 (-32020) ✓
- declared modern, no header → missing required header → 400 ✓
- future version "2027-01-01" → modern-era path → isSupportedVersion=false → refused with supported list ✓
- trailing-whitespace version ("2026-07-28 ") → lexicographic modern → unsupported → refused ✓
- non-string `_meta.protocolVersion` → parse "" → mirrored fallback or explicit mismatch ✓
- `server/discover` on legacy era → method not found (not unimplemented) ✓
- initialize always legacy → negotiateLegacyVersion caps at v20251125 ✓
- repeated headers → first-value capture with empty-inclusive semantics ✓

The repo ships fuzz tests (mcp_handler_fuzz_test.go) and per-era conformance surfaces; the implementation is tighter than the spec requires in several refusal paths.

**Why publish a negative result:** an unverifiable claim that a bank's MCP gateway "has gaps" would be exactly the weak assertion our registry exists to prevent. The honest record: this gateway survived our walkthrough; we look forward to replaying this vector set against future revisions.

Guigui Wang | Correctover — individual submission, walkthrough only (no runtime execution in this pass; go/docker unavailable in the review environment, so claims are source-level, cited by file:line).
