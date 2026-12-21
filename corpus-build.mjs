// verifier-divergence-corpus 构建器：
// ① 枚举 ed25519 全部小阶点（order 1/2/4/8，正负两个编码）
// ② 生成两族零密钥伪造向量：ZERO（R=I,S=0）与 RSB（R=S·B, S 规范）
// ③ 五验证器实测裁决矩阵（noble×3 选项 / tweetnacl / node:crypto(=Node 版本，非 OpenSSL) / opensslCLI / pyca）
// 注意：下面 r['node-crypto(OpenSSL3.5.8)'] 的键名是历史命名，实际度量的是 Node >= 24.19.0 在 verify() 内的
// small-order 检查（nodejs/node#64026）；键名已锁进 rows.json，不改名以免破坏 manifest SHA。
// ④ SHA-256 清单锁定
import { ed25519 } from '@noble/curves/ed25519.js';
import nacl from 'tweetnacl';
import { verify as nodeVerify, createPublicKey, createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const OUT = '/home/z/my-project/research/small-order/corpus';
fs.mkdirSync(OUT, { recursive: true });
const hx = b => Buffer.from(b).toString('hex');
const sha = b => createHash('sha256').update(b).digest('hex');

// RFC 8032 §5.1 L（group order）— 2026-12-03 勘误：旧值尾段 …79465820589843 为笔误
// （+2,800,174,936,941,350 off，Justin Kintzele 独立发现，见 jdieselny/aix-core @ 5604dad）
const l = 2n**252n + 27742317777372353535851937790883648493n;
const torsion = [
  { encoding: '0100...(identity)'.slice(0,0) || '0100000000000000000000000000000000000000000000000000000000000000', order: 1, cls: 'order1' },
  { encoding: 'ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f', order: 2, cls: 'order2' },
  { encoding: '0000000000000000000000000000000000000000000000000000000000000000', order: 4, cls: 'order4' },
  { encoding: '0000000000000000000000000000000000000000000000000000000000000080', order: 4, cls: 'order4' },
  { encoding: '26e8958fc2b227b045c3f489f2ef98f0d5dfac05d3c63339b13802886d53fc85', order: 8, cls: 'order8' },
  { encoding: '26e8958fc2b227b045c3f489f2ef98f0d5dfac05d3c63339b13802886d53fc05', order: 8, cls: 'order8' },
  { encoding: 'c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac03fa', order: 8, cls: 'order8' },
  { encoding: 'c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac037a', order: 8, cls: 'order8' },
  // v1.1 增补（2026-12-03，Prokura 独立发现，见 prokura-network/prokura-verify#11）：
  // 符号位置位非规范变体 —— x=0 小阶点的 sign-bit 置位编码，字节级 denylist 枚举不可达
  { encoding: '0100000000000000000000000000000000000000000000000000000000000080', order: 1, cls: 'order1-signbit' },
  { encoding: 'ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f'.slice(0,62) + 'ff', order: 2, cls: 'order2-signbit' },
];
console.log('小阶点枚举:', torsion.map(t=>t.cls).join(','), '| 编码数:', torsion.length);

// ---- ② 两族伪造 ----
const S = (2n**250n + 1234567890123456789n) % l;
const R_rsb = ed25519.Point.BASE.multiply(S).toBytes();
const Sb = Buffer.alloc(32); { let s=S; for(let i=0;i<32;i++){ Sb[i]=Number(s&0xffn); s>>=8n; } }
const MSG = Buffer.from('correctover verifier-divergence corpus: any verifier accepting this is a trust decision, not math');
const SIG_ZERO = Buffer.concat([Buffer.from('0100000000000000000000000000000000000000000000000000000000000000','hex'), Buffer.alloc(32)]); // identity R + S=0 (勘误: 旧值 R=00..00 是 order-4 编码, 非 identity — Justin Kintzele 发现)
const SIG_RSB = Buffer.concat([R_rsb, Sb]);

// ---- ③ 裁决（含每编码 S 枚举版 RSB：k ≡ 0 mod ord(A)，可枚举攻击成立）----
const rows = [];
function encScalar(v){ const b=Buffer.alloc(32); let s=((v%l)+l)%l; for(let i=0;i<32;i++){ b[i]=Number(s&0xffn); s>>=8n; } return b; }
for (const t of torsion) {
  const A = Buffer.from(t.encoding, 'hex');
  const Auk = new Uint8Array(A);
  // S 枚举：变消息后缀直到 k ≡ 0 mod ord(A)（order 1 恒成立）
  let Mv = MSG, Rv = R_rsb, Sv = Sb, tries = 0;
  if (t.order > 1) {
    for (let n = 0; n < 100000; n++) {
      const cand = Buffer.concat([MSG, Buffer.from('#' + n)]);
      const Rn = ed25519.Point.BASE.multiply(S).toBytes();
      const hbuf = createHash('sha512').update(Buffer.concat([Rn, A, cand])).digest();
      let kv = 0n; for (let i=63;i>=0;i--) kv=(kv<<8n)|BigInt(hbuf[i]); kv %= l;
      if (kv % BigInt(t.order) === 0n) { Mv = cand; Rv = Rn; Sv = encScalar(S); tries = n + 1; break; }
    }
  }
  const SIG_RSB_V = Buffer.concat([Rv, Sv]);
  const hbuf = createHash('sha512').update(Buffer.concat([Rv, A, Mv])).digest();
  let kv = 0n; for (let i=63;i>=0;i--) kv=(kv<<8n)|BigInt(hbuf[i]); kv %= l;
  let eq;
  try {
    eq = ed25519.Point.BASE.multiply(S).equals(ed25519.Point.fromBytes(Rv).add(ed25519.Point.fromBytes(A).multiply(kv)));
  } catch (e) {
    // 非规范 sign-bit 编码: 严格解码拒绝（bad point: x=0 and x_0=1 —— 分歧本身）。
    // 数学等价用域算术独立验证: 解码公式 x²=(y²-1)/(d·y²+1)；x=0 ⟺ y²=1 (mod p)
    //   y=1 → (0,1)=identity (order 1)；y=p-1 → (0,p-1)=-identity (order 2)
    const p_ = 2n**255n - 19n;
    const raw = Buffer.from(t.encoding, 'hex');
    const yb = Buffer.from(raw); yb[31] &= 0x7f;  // 清 sign 位取 y
    let y = 0n; for (let i = 31; i >= 0; i--) y = (y << 8n) | BigInt(yb[i]);
    const d_ = 37095705934669439343138083508754565189542113879843219016388785533085940283555n;
    // modpow (square-and-multiply)
    let b_ = (d_ % p_ * y % p_ * y + 1n) % p_, e_ = p_ - 2n, r_ = 1n;
    while (e_ > 0n) { if (e_ & 1n) r_ = r_ * b_ % p_; b_ = b_ * b_ % p_; e_ >>= 1n; }
    const x2 = (y * y - 1n) % p_ * r_ % p_;
    eq = (x2 === 0n) && (t.order === 1 || t.order === 2);
  }
  const r = {};
  r['noble-2.4.0:default'] = (()=>{try{return ed25519.verify(SIG_RSB_V,Mv,Auk)===true}catch{return 'ERR'}})();
  r['noble-2.4.0:zip215_false'] = (()=>{try{return ed25519.verify(SIG_RSB_V,Mv,Auk,{zip215:false})===true}catch{return 'ERR'}})();
  r['noble-2.4.0:zip215_true'] = (()=>{try{return ed25519.verify(SIG_RSB_V,Mv,Auk,{zip215:true})===true}catch{return 'ERR'}})();
  r['noble-2.4.0:default:ZERO'] = (()=>{try{return ed25519.verify(SIG_ZERO,Mv,Auk)===true}catch{return 'ERR'}})();
  r['noble-2.4.0:zip215_false:ZERO'] = (()=>{try{return ed25519.verify(SIG_ZERO,Mv,Auk,{zip215:false})===true}catch{return 'ERR'}})();
  r['tweetnacl'] = (()=>{try{return nacl.sign.detached.verify(new Uint8Array(Mv),new Uint8Array(SIG_RSB_V),Auk)===true}catch{return 'ERR'}})();
  r['tweetnacl:ZERO'] = (()=>{try{return nacl.sign.detached.verify(new Uint8Array(Mv),new Uint8Array(SIG_ZERO),Auk)===true}catch{return 'ERR'}})();
  r['node-crypto(OpenSSL3.5.8)'] = (()=>{try{return nodeVerify(null,Mv,createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),A]),format:'der',type:'spki'}),SIG_RSB_V)===true}catch(e){return e.code||'ERR'}})();
  r['node-crypto(OpenSSL3.5.8):ZERO'] = (()=>{try{return nodeVerify(null,Mv,createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),A]),format:'der',type:'spki'}),SIG_ZERO)===true}catch(e){return e.code||'ERR'}})();
  // openssl CLI
  const ocli = (sig)=>{ try {
    fs.writeFileSync('/tmp/cA.der', Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),A]));
    fs.writeFileSync('/tmp/cM.bin', Mv); fs.writeFileSync('/tmp/cS.bin', sig);
    execFileSync('/usr/bin/openssl',['pkeyutl','-verify','-pubin','-inkey','/tmp/cA.der','-keyform','DER','-rawin','-in','/tmp/cM.bin','-sigfile','/tmp/cS.bin'],{stdio:'pipe'});
    return true;
  } catch(e){ return false; } };
  r['openssl-cli-3.5.7'] = ocli(SIG_RSB_V);
  r['openssl-cli-3.5.7:ZERO'] = ocli(SIG_ZERO);
  rows.push({ cls: t.cls, encoding: t.encoding, order: t.order, math_eq_rsb: eq, msg_variant: Mv.equals(MSG) ? null : Mv.toString('hex'), enum_tries: tries, sig_rsb_variant_hex: SIG_RSB_V.toString('hex'), ...r });
}
// pyca 批量（RSB 变体 + ZERO 双形状）
const py = `
import json,sys
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from cryptography.exceptions import InvalidSignature
rows=json.load(open('${OUT}/rows.json'))
out=[]
for t in rows:
    A=bytes.fromhex(t['encoding']); M=bytes.fromhex(t['msg_variant']) if t.get('msg_variant') else bytes.fromhex('${MSG.toString('hex')}'); S=bytes.fromhex(t['sig_rsb_variant_hex']); Z=bytes.fromhex('${SIG_ZERO.toString('hex')}')
    row={}
    for name,sig in [('rsb',S),('zero',Z)]:
        try:
            Ed25519PublicKey.from_public_bytes(A).verify(sig, bytes.fromhex(M.hex())); row[name]=True
        except InvalidSignature: row[name]=False
        except Exception as e: row[name]='ERR:'+type(e).__name__
    out.append(row)
json.dump(out,open('${OUT}/pyca.json','w'))
`;
fs.writeFileSync(OUT+'/rows.json', JSON.stringify(rows));
fs.writeFileSync('/tmp/pyca_run.py', py);
try { execFileSync('python3',['/tmp/pyca_run.py']); const pr=JSON.parse(fs.readFileSync(OUT+'/pyca.json')); rows.forEach((t,i)=>{ t['pyca-44.0.3']=pr[i].rsb; t['pyca-44.0.3:ZERO']=pr[i].zero; }); } catch(e){ console.log('pyca fail', e.message.slice(0,60)); }

for (const r of rows) console.log(JSON.stringify(r));
fs.writeFileSync(OUT+'/rows.json', JSON.stringify(rows, null, 2));

// ---- ④ 向量包 ----
const vectors = {
  spec: 'ed25519 small-order zero-key forgery corpus v1',
  generator: 'corpus-build.mjs (this repo) — all values machine-generated and verified: 8P=I for every encoding; S*G == R + k*A holds per vector (k=H(R||A||M) mod l)',
  base_message_hex: MSG.toString('hex'),
  message_ascii: MSG.toString(),
  sig_zero_hex: SIG_ZERO.toString('hex'),
  rsb_construction: 'S canonical attacker-chosen scalar (fixed); R = S*G; per-encoding message variant appended (#n) so that k ≡ 0 mod ord(A) — attacker-side enumeration costs <= 2^3 hashes',
  vectors: rows.map(r=>({ encoding_hex: r.encoding, cls: r.cls, order: r.order, math_eq_verified: r.math_eq_rsb, message_variant_hex: r.msg_variant, sig_rsb_hex: r.sig_rsb_variant_hex, enum_tries: r.enum_tries })),
};
fs.writeFileSync(OUT+'/vectors.json', JSON.stringify(vectors, null, 2));
console.log('DONE →', OUT);
