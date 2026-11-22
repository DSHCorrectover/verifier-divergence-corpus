# Meta-Verification Layer (L2) — G-Container

"Verification of the verification" — the four checks Lean/Mathlib applied to the
Claude-assisted Riemann proof, productized as a receipt-signing precondition in
the G-Container.

Four meta-checks, all must PASS before a receipt is signed:
1. **Judge diversity** — same subject verified by >=2 independent implementations
2. **Claim double-lock** — claimed target text + digest locked into receipt
3. **Idempotent replay** — re-run yields identical digest
4. **Minimal dependency surface** — deps/axioms declared on receipt

Failure of any check => receipt refused + meta-fail receipt issued (fail-with-evidence).

## Contents
- `PROTOCOL-v1.md` — full definition + mapping from the RH verification discipline
- `eip7702-largevector.py` — N=1200 vector matrix (authority x delegate x nonce x chainId x y_parity), all four binding checks per vector
- `largevector-summary.json` — verdict PASS, 0 fails, digest d33d0a9c9f077fc5
- `eip7702-attack-form.json` — attack-form isomorphism demo (valid signature + true authority + attacker delegate), digest ebd369a6adf5ae1e
- `eip7702-meta-check.json` — first full L2 run (verdict L2-PASS)

## Reproduce
```
pip install eth-account
python3 meta-verification/eip7702-meta-largevector.py
```
No access to any external system or log is required.
