// node-forge@1.4.0 conformance replay (2026-12-05) — reproduce with: npm i node-forge@1.4.0 && node receipts-nodeforge-replay.cjs
// Expect: accept=4 (order1 x2, order2 x2 — should-reject), reject=6. Fix landed upstream in 1.4.3 (GHSA-6889-vf6x-f3g5).
const forge = require('node-forge');
const fs = require('fs');
const V = JSON.parse(fs.readFileSync('vectors.json'));
const msg = Buffer.from(V.base_message_hex, 'hex');
const sig = Buffer.from(V.sig_zero_hex, 'hex');
let acc = 0;
for (const vec of V.vectors) {
  const ok = forge.ed25519.verify({ signature: sig, message: msg, publicKey: Buffer.from(vec.encoding_hex, 'hex') });
  if (ok) acc++;
  console.log(vec.cls, 'order' + vec.order, ok ? 'ACCEPT' : 'REJECT');
}
console.log('accept=' + acc + '/' + V.vectors.length, acc === 4 ? '== recorded 2026-12-05 state (matches)' : '!= recorded state — investigate');
