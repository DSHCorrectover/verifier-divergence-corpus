#!/usr/bin/env python3
"""strike.py — 武器复用实弹复现脚本（2026-12-08 全量算法标准）
固定向量（case/zenodo-corpus/dataset/vectors.json, SHA256 前16=0c5174620a193e17）
零适配重放到新 verify() 接口。接受(不抛异常)=FAIL-danger，拒绝=PASS。
用法: python3 -m venv wx && wx/bin/pip install PyJWT python-jose jwcrypto && wx/bin/python strike.py
幂等: 每条结果带 pub/sig SHA256 前16位，重放一致即复现成功。
"""
import json, hashlib, base64, collections, sys
CORPUS='/home/z/my-project/case/zenodo-corpus/dataset/vectors.json'
d=json.load(open(CORPUS))
assert hashlib.sha256(open(CORPUS,'rb').read()).hexdigest()[:16]=='0c5174620a193e17', 'weapon corpus drifted!'
msg=bytes.fromhex(d['base_message_hex'])
vecs=[(i,v['encoding_hex'],v['sig_rsb_hex'],v['cls']) for i,v in enumerate(d['vectors'])]
mv=[bytes.fromhex(v['message_variant_hex']) for v in d['vectors'] if v.get('message_variant_hex')]
msgs=[msg]+mv
results=[]
def record(lib,ver,idx,cls,pub,sig,accepted,note=''):
    results.append({'lib':lib,'ver':ver,'vector_idx':idx,'cls':cls,
        'pub_sha':hashlib.sha256(pub).hexdigest()[:16],'sig_sha':hashlib.sha256(sig).hexdigest()[:16],
        'accepted':accepted,'note':note})

# 靶1 cryptography (PyJWT 底层)
import cryptography
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from cryptography.exceptions import InvalidSignature
for i,pubh,sigh,cls in vecs:
    pub=bytes.fromhex(pubh); sig=bytes.fromhex(sigh)
    for m in msgs:
        try: Ed25519PublicKey.from_public_bytes(pub).verify(sig,m); acc=True
        except InvalidSignature: acc=False
        record('cryptography',cryptography.__version__,i,cls,pub,sig,acc,'PyJWT-underlying')

# 靶2 python-jose (JWS 接口层)
from jose import jws as jjws; import jose
for i,pubh,sigh,cls in vecs[:3]:
    pub=bytes.fromhex(pubh); sig=bytes.fromhex(sigh)
    key={'kty':'OKP','crv':'Ed25519','x':base64.urlsafe_b64encode(pub).rstrip(b'=').decode()}
    tok=base64.urlsafe_b64encode(b'{}').rstrip(b'=').decode()+'.'+base64.urlsafe_b64encode(msg).rstrip(b'=').decode()+'.'+base64.urlsafe_b64encode(sig).rstrip(b'=').decode()
    try: jjws.verify(tok,'EdDSA',key); acc=True; note=''
    except Exception as e: acc=False; note=type(e).__name__
    record('python-jose',jose.__version__,i,cls,pub,sig,acc,note)

# 靶3 jwcrypto (JWS 接口层)
from jwcrypto.jwk import JWK
from jwcrypto.jws import JWS
import importlib.metadata as im
b64=lambda b: base64.urlsafe_b64encode(b).rstrip(b'=').decode()
hdr=b64(json.dumps({'alg':'EdDSA'}).encode())
for i,pubh,sigh,cls in vecs[:3]:
    pub=bytes.fromhex(pubh); sig=bytes.fromhex(sigh)
    jwk=JWK(kty='OKP',crv='Ed25519',x=b64(pub))
    compact=f"{hdr}.{b64(msg)}.{b64(sig)}"
    try:
        v=JWS(); v.deserialize(compact); v.verify(jwk); acc=True; note=''
    except Exception as e: acc=False; note=type(e).__name__
    record('jwcrypto',im.version('jwcrypto'),i,cls,pub,sig,acc,note)

c=collections.Counter((x['lib'],x['accepted']) for x in results)
print(json.dumps({f'{k[0]}:{k[1]}':v for k,v in c.items()}, indent=1))
print('expected: cryptography True=53/False=57, python-jose True=0/False=3, jwcrypto True=1/False=2')
