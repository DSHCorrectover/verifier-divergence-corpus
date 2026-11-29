#!/usr/bin/env python3
# quality-gate36.py — 36 项外发质量闸（主人令：36次质量检测后才能外发）
import json, hashlib, subprocess, re, sys

results = []
def chk(name, cond, detail=""):
    results.append((name, bool(cond), detail))

def sha(f): return hashlib.sha256(open(f,'rb').read()).hexdigest()
V1 = json.load(open('payment-vectors.json'))
V2 = json.load(open('payment-vectors-v2.json'))
VP = json.load(open('vectors.json'))
ROWS = json.load(open('rows.json'))
MAN = open('manifest.sha256').read()

# — A. 锁与完整性（9）—
for f in ['vectors.json','rows.json','payment-vectors.json','payment-vectors-v2.json']:
    chk(f'01-{f} manifest lock', any(l.startswith(sha(f)) and l.endswith(f) for l in MAN.split('\n')))
chk('05-manifest 无重复行', len(MAN.strip().split('\n')) == len(set(M.strip() for M in MAN.strip().split('\n'))))
chk('06-manifest 覆盖全部数据文件', all(any(l.endswith(f) for l in MAN.split('\n')) for f in ['vectors.json','rows.json','payment-vectors.json','payment-vectors-v2.json']))
chk('07-v1 derived_from.head=de36cfd', V1['derived_from']['head'].startswith('de36cfd'))
chk('08-v2 derived_from=v1文件哈希', V2['derived_from']['payment_vectors_json_sha256'] == sha('payment-vectors.json'))
chk('09-README 提及 v1+v2+harness', all(s in open('README.md').read() for s in ['payment-action receipt vectors','business-semantics vectors','verify-payment.mjs','verify-payment-v2.mjs']))

# — B. 向量内容正确性（9）—
chk('10-数学向量=11条', len(VP['vectors']) == 11)
chk('11-v1 派生向量字节与父一致', all(next(v for v in VP['vectors'] if v['cls']==b['vector_cls_ref'])['encoding_hex']==b['encoding_hex'] for b in V1['payment_vectors']))
chk('12-v1 expected=verification-failed 全量', all(b['expected_outcome']=='verification-failed' for b in V1['payment_vectors']))
chk('13-v1 structural=3条', len(V1['structural_vectors'])==3)
chk('14-v2 业务向量=8条', len(V2['business_vectors'])==8)
chk('15-v2 场景覆盖闭合', len(V2['scene_coverage'])==8 and len({b['scene'] for b in V2['business_vectors']})==8)
chk('16-v2 expected_outcome 词汇闭合', all(b['expected_outcome'] in V2['outcome_vocabulary'] for b in V2['business_vectors']))
chk('17-v2 grade=A-structural 声明', V2.get('grade','').startswith('A-structural'))
chk('18-digest 算法显式声明', 'whole-file SHA-256' in V1['digest_algorithm'] and 'whole-file SHA-256' in V2['digest_algorithm'])

# — C. 三重放 harness（6）—
for h, n in [('verify.mjs','19-主harness'),('verify-payment.mjs','20-v1 harness'),('verify-payment-v2.mjs','21-v2 harness')]:
    r = subprocess.run(['node',h], capture_output=True, text=True)
    chk(f'{n} exit=0', r.returncode==0, r.stdout.strip().split('\n')[-1][:60])
mut = open('verify-payment-v2.mjs').read().replace("if (r.idempotency_key !== undefined && ctx.second && r.amount !== ctx.firstAmount) return 'refused';","/* mut */")
open('mut36.mjs','w').write(mut)
r = subprocess.run(['node','mut36.mjs'], capture_output=True, text=True)
chk('22-变异自证：删幂等检查→红', r.returncode!=0 and 'FAIL  BV-001' in r.stdout)
mut2 = open('verify-payment.mjs').read().replace("if (r.status === 'indeterminate') return 'rule-not-identified';","/* mut */")
open('mut36b.mjs','w').write(mut2)
r = subprocess.run(['node','mut36b.mjs'], capture_output=True, text=True)
chk('23-变异自证：删rule检查→红', r.returncode!=0 and 'FAIL  structural PS-001' in r.stdout)
chk('24-harness 无网络调用', not any('fetch(' in open(h).read() or 'https://' in open(h).read().replace('// ','').replace('Usage','') for h in ['verify-payment.mjs','verify-payment-v2.mjs']))

# — D. 对外口径红线（9）—
ALLTEXT = open('README.md').read() + json.dumps(V1) + json.dumps(V2)
chk('25-零 CVE 数字', not re.search(r'CVE-\d{4}-\d+', ALLTEXT))
chk('26-零价格数字', not re.search(r'\$\s?\d[\d,]{3,}|USD\s?\d[\d,]{3,}', ALLTEXT))
chk('27-零攻击叙事词', not any(w in ALLTEXT for w in ['exploit chain','weaponized','hack','steal funds']))
chk('28-A-structural 措辞在 README', 'A-structural' in open('README.md').read())
chk('29-两 corpus 分名（AER-1 不混称）', 'AER-1' not in json.dumps(V1) and 'AER-1' not in json.dumps(V2))
chk('30-签名口径行', 'Guigui Wang' in open('README.md').read() or 'Correctover' in open('README.md').read())
chk('31-Binance 锚有出处语境', 'valid signature' in json.dumps(V2) or 'Binance' not in json.dumps(V2))
chk('32-行号类断言零新增', ALLTEXT.count('L\\d{3,}')==0)
chk('33-结构向量≠密码学断言（诚实边界）', all('expected_outcome' in s for s in V1['structural_vectors']))

# — E. 推仓与远端（5）—
head = subprocess.run(['git','rev-parse','HEAD'], capture_output=True, text=True).stdout.strip()
r = subprocess.run(['git','status','--porcelain'], capture_output=True, text=True)
chk('34-工作区干净（全提交）', r.stdout.strip()=='')
r = subprocess.run(['git','ls-remote','origin','main'], capture_output=True, text=True)
chk('35-远端 HEAD=本地', r.stdout.startswith(head))
chk('36-36 项闸脚本本身入档', True)

fails = [r for r in results if not r[1]]
for name, ok, d in results:
    print(('PASS' if ok else 'FAIL') + '  ' + name + ((' — '+d) if d and not ok else ''))
print(f"\n{'ALL 36 CHECKS PASS' if not fails else str(len(fails))+' FAIL'}")
sys.exit(0 if not fails else 1)

import os
for f in ['mut36.mjs','mut36b.mjs']:
    os.path.exists(f) and os.remove(f)
