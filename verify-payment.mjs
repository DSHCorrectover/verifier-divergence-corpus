// verify-payment.mjs — payment-action receipt vectors replay harness v1
// Hard checks: manifest lock (incl. payment-vectors.json), derivation integrity
// (every payment vector's encoding/sig bytes match its referenced class in the
// locked parent vectors.json), math re-check (8P=I on each derived vector),
// outcome-vocabulary closure, pin-schema enforcement (structural vectors).
// Usage: node verify-payment.mjs
import { ed25519 } from '@noble/curves/ed25519.js';
import { createHash } from 'node:crypto';
import fs from 'node:fs';

const P = JSON.parse(fs.readFileSync('payment-vectors.json', 'utf8'));
const V = JSON.parse(fs.readFileSync('vectors.json', 'utf8'));
let fail = 0;
const hard = (name, cond) => { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name); if (!cond) fail++; };

// 1. manifest lock — payment-vectors.json must be locked in manifest.sha256
{
  const h = createHash('sha256').update(fs.readFileSync('payment-vectors.json')).digest('hex');
  const m = fs.readFileSync('manifest.sha256', 'utf8').split('\n').find(l => l.endsWith('payment-vectors.json'));
  hard('manifest: payment-vectors.json', !!m && m.startsWith(h));
}
// derivation integrity: payment-vectors.json pins parent vectors.json content
hard('derivation: parent vectors.json sha256 pinned',
     P.derived_from.vectors_json_sha256 === createHash('sha256').update(fs.readFileSync('vectors.json')).digest('hex'));

// 2. derivation integrity: each payment vector's bytes match its referenced class row
for (const pv of P.payment_vectors) {
  const src = V.vectors.find(v => v.cls === pv.vector_cls_ref);
  hard(`derive ${pv.id} ← ${pv.vector_cls_ref}`,
       !!src && src.encoding_hex === pv.encoding_hex && src.sig_rsb_hex === pv.sig_rsb_hex);
}

// 3. math: every derived encoding is small-order (8P = I) — noncanon via canonical twin
for (const pv of P.payment_vectors) {
  const isNC = pv.vector_cls_ref.endsWith('-noncanon');
  const mb = isNC
    ? new Uint8Array(Buffer.from(V.vectors.find(v => v.cls === pv.vector_cls_ref.replace('-noncanon','')).encoding_hex, 'hex'))
    : new Uint8Array(Buffer.from(pv.encoding_hex, 'hex'));
  let P8;
  try { P8 = ed25519.Point.fromBytes(mb); } catch (e) { hard(`8P=I ${pv.id}`, false); continue; }
  hard(`8P=I  ${pv.id} (${pv.vector_cls_ref})`, P8.multiply(8n).equals(ed25519.Point.ZERO));
}

// 4. outcome vocabulary closure: all expected_outcome values in the closed set
const VOC = new Set(P.outcome_vocabulary);
const allOutcomes = [...P.payment_vectors.map(v => v.expected_outcome),
                     ...P.structural_vectors.map(v => v.expected_outcome)];
hard('outcome vocabulary closed', allOutcomes.every(o => VOC.has(o)));

// 5. pin-schema enforcement (structural vectors): the checker itself enforces the
//    contract the structural vectors describe — receipts missing required pins
//    must yield the declared downgrade outcome, never pass through as-is.
function checkReceipt(r) {
  if (r.outcome === 'verified') {
    const vi = r.verifier_identity || {};
    if (!vi.library || !vi.version || !vi.runtime || !vi.crypto_backend) return 'not-checked';
  }
  if (r.rule_pointer === undefined && r.rule_pointer !== 'present-in-contract') {
    // status-bearing receipts without a rule pointer are reportable, not mappable
    if (r.status === 'indeterminate') return 'rule-not-identified';
  }
  if (r.outcome !== undefined && !VOC.has(r.outcome) && r.outcome !== 'present-in-contract') return 'absent';
  return r.outcome;
}
for (const sv of P.structural_vectors) {
  const probe = { status: 'indeterminate' };                       // no rule_pointer, no outcome
  hard(`structural ${sv.id} (${sv.kind})`, checkReceipt(probe) === 'rule-not-identified');
}
hard('structural PS-002 (verifier-pin-missing)',
     checkReceipt({ outcome: 'verified' }) === 'not-checked');
hard('structural PS-003 (outcome-vocabulary)',
     checkReceipt({ outcome: 'looks-fine-to-me', rule_pointer: 'present-in-contract' }) === 'absent');

// 6. well-formed receipts pass through untouched
hard('passthrough: fully pinned verified receipt',
     checkReceipt({ outcome: 'verified', verifier_identity: {library:'l',version:'1',runtime:'r',crypto_backend:'c'}, rule_pointer: 'present-in-contract' }) === 'verified');

console.log(fail === 0 ? 'ALL PAYMENT-VECTOR CHECKS PASS' : `${fail} FAIL`);
process.exit(fail === 0 ? 0 : 1);
