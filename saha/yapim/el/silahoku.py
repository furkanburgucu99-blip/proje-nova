import json,struct,numpy as np
def oku(y):
    b=open(y,'rb').read();n=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+n]);p=4+n;R=[]
    def al(t,c):
        nonlocal p
        a=np.frombuffer(b,t,c,p);p+=a.nbytes+(-a.nbytes&3);return a
    for g in H:
        L=[]
        for q in g['parca']:
            if not q: L.append(None);continue
            m,t=q;P=al('<i2',m*3).reshape(-1,3)/20000;N=al('i1',m*3);M=al('u1',m);I=al('<u2',t*3).reshape(-1,3);L.append((P,I.astype(int),np.array([g['renk'][x][0] for x in M])))
        R.append(L)
    return R
