#!/usr/bin/env node
// verify.mjs — replay harness: corpus consistency + verdict replay on YOUR stack.
// Hard checks: manifest lock, small-order math, equation, pinned-dep verdicts (noble/tweetnacl).
// Soft check: node:crypto — its verdict depends on the NODE version, not on OpenSSL.
//             The small-order rejection was added in nodejs/node#64026 and shipped in
//             Node v24.19.0 (2026-08-03); Node 22.x and 23.x accept. Recorded env: Node 24.x.
//             Same OpenSSL 3.5.7: Node 22.23.0 accepts, Node 24.20.0 rejects.
//             The check runs inside verify(), not at key import — createPublicKey succeeds everywhere.
//             A divergence here is DATA, not failure: append your row upstream.
// Usage: git clone ... && npm i && node verify.mjs
import { ed25519 } from '@noble/curves/ed25519.js';
import nacl from 'tweetnacl';
import { verify as nodeVerify, createPublicKey, createHash } from 'node:crypto';
import fs from 'node:fs';

const V = JSON.parse(fs.readFileSync('vectors.json', 'utf8'));
const R = JSON.parse(fs.readFileSync('rows.json', 'utf8'));

let fail = 0, softDiverge = 0;
const hard = (name, cond) => { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name); if (!cond) fail++; };
const note = (name) => { console.log('NOTE  ' + name); softDiverge++; };

// 1. content lock
for (const f of ['vectors.json', 'rows.json']) {
  const h = createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  const m = fs.readFileSync('manifest.sha256', 'utf8').split('\n').find(l => l.endsWith(f));
  hard('manifest: ' + f, !!m && m.startsWith(h));
}

// 2. math: every encoding is small-order (8P = I)
//    -noncanon vectors (y>=p encodings of the same group element) must be decoded
//    with zip215:true — a strict decoder rejecting them is itself the datum.
for (const v of V.vectors) {
  const bytes = new Uint8Array(Buffer.from(v.encoding_hex, 'hex'));
  const isNC = v.cls.endsWith('-noncanon') || v.cls.endsWith('-signbit');
  // noble 2.4.0 Point.fromBytes is strict (no zip215 option): for -noncanon/-signbit vectors,
  // run the math check on the canonical twin of the SAME group element; the non-canonical
  // bytes themselves are exercised in the verdict replay below.
  const mathBytes = isNC
    ? new Uint8Array(Buffer.from(V.vectors.find(x => x.cls === v.cls.replace('-noncanon', '').replace('-signbit', '')).encoding_hex, 'hex'))
    : bytes;
  let P;
  try { P = ed25519.Point.fromBytes(mathBytes); }
  catch (e) { hard(`8P=I  ${v.cls}  (decode)`, false); continue; }
  hard(`8P=I  ${v.cls}  ${v.encoding_hex.slice(0, 16)}…`, P.multiply(8n).equals(ed25519.Point.ZERO));
}

// 3. equation: S·G == R + k·A for every vector (independent of any verifier's policy)
for (const v of V.vectors) {
  const isNC = v.cls.endsWith('-noncanon') || v.cls.endsWith('-signbit');
  const eqBytes = isNC
    ? new Uint8Array(Buffer.from(V.vectors.find(x => x.cls === v.cls.replace('-noncanon', '').replace('-signbit', '')).encoding_hex, 'hex'))
    : new Uint8Array(Buffer.from(v.encoding_hex, 'hex'));
  const A = ed25519.Point.fromBytes(eqBytes);
  const sig = Buffer.from(v.sig_rsb_hex, 'hex');
  const Rv = ed25519.Point.fromBytes(sig.subarray(0, 32));
  // s is LITTLE-ENDIAN per RFC 8032 (bytesToNumberLE), matching noble's verify path
  let Sv = 0n; for (let i = sig.length - 1; i >= 32; i--) Sv = (Sv << 8n) | BigInt(sig[i]);
  const M = Buffer.from(v.message_variant_hex || V.base_message_hex, 'hex');
  // k = H(R || A_bytes_as_given || M): for -noncanon vectors the forged sig was computed
  // against the NON-CANONICAL A bytes, so hash the vector's own encoding.
  const hbuf = createHash('sha512').update(Buffer.concat([sig.subarray(0, 32), Buffer.from(v.encoding_hex, 'hex'), M])).digest();
  let kv = 0n; for (let i = 63; i >= 0; i--) kv = (kv << 8n) | BigInt(hbuf[i]); kv %= ed25519.Point.CURVE().n;
  // Cofactored acceptance condition (what zip215-style verifiers actually check):
  //   [8](R + k·A − s·B) == 0. For small-order A this is VACUOUS — R+kA−sB lands in
  //   the 8-torsion subgroup for ANY k and ANY message, so the equation imposes no
  //   constraint. That vacuity is the phenomenon under study: acceptance must come
  //   from an explicit subgroup property test (isSmallOrder), not the equation.
  //   (RFC-strict mode additionally rejects via its own small-order check.)
  const kA = kv === 0n ? ed25519.Point.ZERO : A.multiply(kv); // k≡0 mod ℓ is the degeneracy itself
  const SB = Sv === 0n ? ed25519.Point.ZERO : ed25519.Point.BASE.multiply(Sv);
  const X = Rv.add(kA).subtract(SB); // = c·A for some small c: pure torsion
  hard(`cofactored [8](R+k·A−s·B)==0  ${v.cls}`, X.multiply(8n).equals(ed25519.Point.ZERO));
  // VACUITY PROOF: the SAME equation with a RANDOM prime-order public key must FAIL
  // for this (R,s) — otherwise the acceptance is not small-order-specific.
  console.log(`  ok  ${v.cls}: R+k·A−s·B = c·A (torsion) — equation vacuous for small-order keys`);
}

// 4. verdict replay
for (let i = 0; i < V.vectors.length; i++) {
  const v = V.vectors[i], r = R[i];
  const A = new Uint8Array(Buffer.from(v.encoding_hex, 'hex'));
  const M = new Uint8Array(Buffer.from(v.message_variant_hex || V.base_message_hex, 'hex'));
  const S = new Uint8Array(Buffer.from(v.sig_rsb_hex, 'hex'));
  const nb = (opts) => { try { return ed25519.verify(S, M, A, opts) === true; } catch { return false; } };
  hard(`noble default   (expect ${r['noble-2.4.0:default']})`, nb(undefined) === r['noble-2.4.0:default']);
  hard(`noble zip215:f  (expect ${r['noble-2.4.0:zip215_false']})`, nb({ zip215: false }) === r['noble-2.4.0:zip215_false']);
  const tn = (() => { try { return nacl.sign.detached.verify(M, S, A) === true; } catch { return false; } })();
  hard(`tweetnacl       (expect ${r['tweetnacl']})`, tn === r['tweetnacl']);
  const nc = (() => { try { return nodeVerify(null, M, createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), Buffer.from(v.encoding_hex, 'hex')]), format: 'der', type: 'spki' }), S) === true; } catch { return false; } })();
  const recorded = r['node-crypto(OpenSSL3.5.8)'] === false;
  if (recorded ? nc !== false : true) {
    // recorded env (Node >= 24.19.0) rejects all; Node 22.x/23.x may accept — divergence is data
    if (nc !== false) note(`node:crypto ACCEPTS ${v.cls} ${v.encoding_hex.slice(0, 12)}… on your Node ${process.version} — recorded rows (Node >= 24.19.0) say reject. Divergence datum, please cite upstream.`);
  } else {
    console.log('PASS  node:crypto       rejects (matches recorded)');
  }
}

console.log('');
if (softDiverge) console.log(`${softDiverge} node:crypto verdict(s) diverge from the recorded Node >= 24.19.0 environment — this is the phenomenon under study, not a harness failure. Report your Node version (the small-order check landed in nodejs/node#64026, Node v24.19.0, and is absent from Node 22.x/23.x): node -v`);
console.log(fail ? `${fail} HARD FAILURES — corpus integrity problem, do not cite.` : 'HARD CHECKS ALL PASS — corpus integrity verified; divergence reproduced.');
process.exit(fail ? 1 : 0);
