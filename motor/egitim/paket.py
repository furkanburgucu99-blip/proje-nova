# paket.py contact race cikti.bin [quick] : iki ağı motorun okuduğu 16 bit biçime yazar ('g0.bin' verilirse oradaki ağ aynen alınır)
import sys,numpy as np
from egit import loadnet
out=b''
for k,f in enumerate(sys.argv[1:3]+sys.argv[4:5]):
    if f.endswith('.npz'): z=np.load(f); P=[z[f'p{i}'] for i in range(8)]; relu=bool(z['relu'])
    else: P,r=loadnet(f,k); relu=bool(r)
    out+=np.array([P[0].shape[0],P[0].shape[1],P[2].shape[1],P[4].shape[1],relu],'<u4').tobytes()
    for a in P:
        s=max(np.abs(a).max(),1e-9)/32767; out+=np.float32(s).tobytes()+np.round(a.ravel()/s).astype('<i2').tobytes()
        if len(out)%4: out+=b'\0\0'
open(sys.argv[3],'wb').write(out); print(len(out))
