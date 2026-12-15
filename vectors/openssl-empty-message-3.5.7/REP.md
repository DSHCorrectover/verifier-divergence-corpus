# Vector V-OSCLI-001 — OpenSSL pkeyutl CLI: empty-message fail-closed flip across branches

**Grade: A-dynamic** (reproduced live in sandbox, 2026-12-15)

## Assertion

`openssl pkeyutl` (oneshot `-rawin` path) rejects 0-byte messages at the **CLI app layer** on openssl-3.5 (exit=1, "Could not allocate 0 bytes for oneshot sign/verify buffer") while the algorithm layer (FIPS 204: μ computed over arbitrary-length M, including empty) and the library EVP layer accept them. Fixed on master by commit aa4802204; **not backported to openssl-3.5 as of 3.5.7** — the same library version family exhibits a fail-closed→accept behavior flip depending on branch. This makes it a cross-branch verifier-divergence vector, not merely a CLI bug.

## Cross-implementation control

| Implementation | layer | empty-msg sign | empty-msg verify |
|---|---|---|---|
| OpenSSL 3.5.7 CLI (`pkeyutl -rawin`) | app | **fatal exit=1** | **fatal exit=1** |
| OpenSSL 3.5.7 EVP (library) | lib | accept (per master fix context, aa4802204) | accept |
| @noble/post-quantum 0.8.0 (node 24) | lib | accept (2420 B sig) | true |
| 1-byte control, OpenSSL 3.5.7 CLI | app | exit=0 (2420 B sig) | Verified OK |
| dgst / cms / smime, 0-byte input | app | unaffected (streaming paths) | unaffected |

## Replay (OpenSSL 3.5.7, Linux x86_64)

```console
$ openssl genpkey -algorithm ML-DSA-44 -out ml44.pem
$ : > empty.msg
$ openssl pkeyutl -sign -inkey ml44.pem -rawin -in empty.msg -out empty.sig; echo exit=$?
pkeyutl: Could not allocate 0 bytes for oneshot sign/verify buffer
exit=1
$ printf "x" > one.msg
$ openssl pkeyutl -sign -inkey ml44.pem -rawin -in one.msg -out one.sig; echo exit=$?
exit=0
$ openssl pkeyutl -verify -rawin -in empty.msg -inkey ml44.pem -sigfile one.sig; echo exit=$?
pkeyutl: Could not allocate 0 bytes for oneshot sign/verify buffer
exit=1
```

noble control:

```console
$ node --input-type=module -e "import {ml_dsa44} from '@noble/post-quantum/ml-dsa.js'; const {publicKey, secretKey} = ml_dsa44.keygen(new Uint8Array(32).fill(7)); const sig = ml_dsa44.sign(new Uint8Array(0), secretKey); console.log(sig.length, ml_dsa44.verify(sig, new Uint8Array(0), publicKey));"
2420 true
```

## Upstream state

- openssl/openssl#34182 (open, 2026-12-03): backport request for aa4802204, root cause `apps/pkeyutl.c` L875 `OPENSSL_malloc(0) == NULL` on the openssl-3.5 branch.
- Correctover independent reproduction posted 2026-12-15: issuecomment-7728499593 (+ erratum issuecomment-7728505423 fixing a 1-byte exit-code mislabel: exit=0, not exit=1).

## Agent-supply-chain impact

Automated agent systems that shell out to `openssl pkeyutl` for receipt/authorization signing will fail on empty payloads (exit=1) while FIPS-204-conformant implementations succeed — and systems pinned to openssl-3.5.x vs master disagree on the same input. Receipt generation paths must not assume CLI-level parity with the library layer.

## Scope note

Fail-closed behavior (not a security vulnerability). App-layer only. Reported upstream; vector retained for the cross-branch divergence matrix.

— Guigui Wang | Correctover
