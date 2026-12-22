# egit.py KAYIT KIND(c|r) H1,H2,H3 ACT(relu|hs) DAKIKA CIKTI [--init ag.npz|g0.bin] veri...   Adam, yumuşak etiketlerle çapraz entropi
import sys,time,numpy as np
DT=np.dtype([('p','i1',26),('_','i1',2),('y','<f4',6)])
def feats(p,kind):
    p=p.astype(np.int16); N=len(p); x=np.where(p>0,p,0); o=np.where(p<0,-p,0)
    def td(c): return np.stack([c==1,c==2,c>2,np.where(c>2,c-3,0)],-1).astype('f4')
    head=np.stack([15-x.sum(1),15-o.sum(1)],1).astype('f4')
    if kind=='c': return np.concatenate([head,td(x[:,25]).reshape(N,-1),td(x[:,1:25]).reshape(N,-1),td(o[:,0:25]).reshape(N,-1)],1)
    return np.concatenate([head,td(x[:,1:24]).reshape(N,-1),td(o[:,2:25]).reshape(N,-1)],1)
def split(p):
    mine=25-np.argmax(p[:,::-1]>0,1); his=np.argmax(p<0,1); return mine>his
def loadnet(f,k):
    raw=open(f,'rb').read(); at=0
    for w in range(2):
        d=[int(v) for v in np.frombuffer(raw,'<u4',5,at)]; at+=20; dims=[*d[:4],6]; P=[]
        for i in range(4):
            for n in (dims[i]*dims[i+1],dims[i+1]):
                s=np.frombuffer(raw,'<f4',1,at)[0]; at+=4; P.append(np.frombuffer(raw,'<i2',n,at).astype('f4')*s); at+=(2*n+3)&~3
            P[-2]=P[-2].reshape(int(dims[i]),int(dims[i+1]))
        if w==k: return P,int(d[4])
W=np.array([1,2,2,-1,-2,-2],'f4')
def fwd(P,X,relu):
    h=[X]
    for i in range(3):
        z=h[-1]@P[2*i]; z+=P[2*i+1]
        h.append(np.maximum(z,0,out=z) if relu else np.clip(z/6+.5,0,1,out=z))
    z=h[-1]@P[6]+P[7]; z-=z.max(1,keepdims=True); np.exp(z,out=z); z/=z.sum(1,keepdims=True); return h,z
def evalset(P,X,Y,relu):
    q=np.concatenate([fwd(P,X[i:i+4096],relu)[1] for i in range(0,len(X),4096)]); 
    return float(np.abs((q-Y)@W).mean()),float((((q-Y)@W)**2).mean()**.5)
def save(P,relu,f): np.savez(f,relu=relu,**{f'p{i}':a for i,a in enumerate(P)})
if __name__=='__main__':
    kind,hs,act,mins,out,init=sys.argv[1:7]; files=sys.argv[7:]; H=[int(v) for v in hs.split(',')]; mins=float(mins); T0=time.time()
    D=np.concatenate([np.fromfile(f,DT) for f in files]); m=split(D['p']); D=D[m if kind=='c' else ~m]
    rng=np.random.default_rng(1); 
    nv=min(20000,len(D)//10); V=D[-nv:]; D=D[:-nv]; XV=feats(V['p'],kind); YV=V['y']
    relu=act=='relu'; nin=XV.shape[1]; dims=[nin]+H+[6]
    if init!='-':
        if init.endswith('.npz'): z=np.load(init); P=[z[f'p{i}'].copy() for i in range(8)]; relu=bool(z['relu'])
        else: P,r=loadnet(init,0 if kind=='c' else 1); relu=bool(r)
        print('init',evalset(P,XV,YV,relu),flush=True)
    else:
        P=[]
        for i in range(4): s=(2/dims[i])**.5*(1 if relu else 3); P+=[(rng.standard_normal((dims[i],dims[i+1]))*s*(1 if i<3 else .1)).astype('f4'),np.zeros(dims[i+1],'f4')]
        if nin: P[0]*=2
    M=[np.zeros_like(p) for p in P]; S=[np.zeros_like(p) for p in P]; t=0; B=512; lr0=1e-3 if init=='-' else 4e-4; best=9; nxt=.1; E=[p.copy() for p in P]
    while True:
        perm=rng.permutation(len(D))
        for a in range(0,len(D)-B+1,B):
            fr=(time.time()-T0)/60/mins
            if fr>=1: break
            lr=lr0*min(1,(t+1)/500)*(.5*(1+np.cos(np.pi*fr))+.005); b=D[np.sort(perm[a:a+B])]; X=feats(b['p'],kind); Y=b['y']
            h,q=fwd(P,X,relu); g=(q-Y); g=g/B
            e=(q-Y)@W; G=[None]*8; ge=(W-(q@W)[:,None])*q*(e/B)[:,None]*1.0; g+=ge  # puan hatası da öğrenilir
            for i in range(3,-1,-1):
                G[2*i]=h[i].T@g; G[2*i+1]=g.sum(0)
                if i: g=g@P[2*i].T; g*= (h[i]>0) if relu else ((h[i]>0)&(h[i]<1))/6
            t+=1; c1=1-.9**t; c2=1-.999**t
            for p,m,s,gr,ee in zip(P,M,S,G,E): m*=.9; m+=.1*gr; s*=.999; s+=.001*gr*gr; p-=lr*(m/c1)/(np.sqrt(s/c2)+1e-7); ee+=(p-ee)*.002
            if fr>nxt: nxt+=.1; print(f'{fr:.1f} step {t} epoch {t*B/len(D):.1f}',evalset(P,XV,YV,relu),'avg',evalset(E,XV,YV,relu),flush=True)
        if fr>=1: break
    a,b=evalset(P,XV,YV,relu),evalset(E,XV,YV,relu); print('son',kind,hs,act,len(D),a,b,flush=True); save(E if b[1]<a[1] else P,relu,out)
