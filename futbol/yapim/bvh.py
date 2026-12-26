import numpy as np
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);o=np.zeros_like(a);i=np.ones_like(a)
    m={'X':[[i,o,o],[o,c,-s],[o,s,c]],'Y':[[c,o,s],[o,i,o],[-s,o,c]],'Z':[[c,-s,o],[s,c,o],[o,o,i]]}[ax]
    return np.moveaxis(np.array(m),2,0)
def load(p):
    L=open(p).read().split('\n');J=[];st=[];i=0
    while not L[i].startswith('MOTION'):
        w=L[i].split()
        if w and w[0] in('ROOT','JOINT'): J.append(dict(n=w[1],p=st[-1] if st else -1,o=None,c=[]));cur=len(J)-1
        elif w and w[0]=='End': cur=-1
        elif w and w[0]=='{': st.append(cur)
        elif w and w[0]=='}': st.pop()
        elif w and w[0]=='OFFSET' and st[-1]>=0: J[st[-1]]['o']=np.array(list(map(float,w[1:])))
        elif w and w[0]=='OFFSET': J[[s for s in st if s>=0][-1]]['e']=np.array(list(map(float,w[1:])))
        elif w and w[0]=='CHANNELS': J[st[-1]]['c']=w[2:]
        i+=1
    D=np.array([list(map(float,l.split())) for l in L[i+3:] if l.strip()]);n=len(D);k=0;R={};P={}
    for q,j in enumerate(J):
        t=np.tile(j['o'],(n,1)).astype(float);r=np.tile(np.eye(3),(n,1,1))
        for c in j['c']:
            v=D[:,k];k+=1
            if 'pos' in c: t[:,'XYZ'.index(c[0])]=v if j['p']<0 else t[:,'XYZ'.index(c[0])]
            else: r=r@rot(c[0],np.radians(v))
        if j['p']<0: R[j['n']]=r;P[j['n']]=t
        else:
            a=J[j['p']]['n'];R[j['n']]=R[a]@r;P[j['n']]=P[a]+np.einsum('nij,nj->ni',R[a],t)
    return [j['n'] for j in J],R,P
