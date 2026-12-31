"""Gerçek el: MakeHuman (CC0) elinin parmakları her silaha değene kadar kapatılır -> el.json (duruşlar) + el.npz (ağ)
Sıra: coz.py (duruşlar) -> yaz.py çıktı_klasörü (el.bin, el.webp, el-k.webp). Aynı klasörde kay/ (bkz. ../kisi/kisi.py) ve kisi.py gerekir; bpy, numpy, scipy, Pillow ister."""
import sys,json,numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.optimize import least_squares
from scipy.ndimage import map_coordinates
from multiprocessing import Pool
exec(open('ortak.py').read()); from silahoku import oku,oku_model
V=yukle(YUZ['genc']); YW=json.load(open(K+'default_weights.mhw'))['weights']
Jn=lambda n:J(V,n+'.L')
KB=['el']+[f'm{i}' for i in(2,3,4,5)]+[f'f{i}{j}' for i in(1,2,3,4,5) for j in(1,2,3)]+['kol']
src=['wrist']+[f'metacarpal{i}' for i in(1,2,3,4)]+[f'finger{i}-{j}' for i in(1,2,3,4,5) for j in(1,2,3)]+['lowerarm01']
ATA=[-1]+[0]*4+sum([[(0 if i==1 else i-1),5+3*(i-1),6+3*(i-1)] for i in(1,2,3,4,5)],[])+[0]
W=np.zeros((len(V),len(KB)))
for b,l in YW.items():
    if not b.endswith('.L'): continue
    n=b[:-2]; k=src.index(n) if n in src else src.index('lowerarm01') if n.startswith('lowerarm') else None
    if k is None: continue
    for v,w in l: W[int(v),k]+=w
R0=np.array([Jn(s) for s in src]); bil=R0[0]; onk=(bil-R0[-1]);onk/=np.linalg.norm(onk)
ok=lambda a:(W[a].sum()>.9 and (V[a]-bil)@onk>-.062)
F=[f for f in G['body'] if all(ok(a) for a in f)]
ids=np.unique(np.concatenate(F));mp={a:i for i,a in enumerate(ids)};v=V[ids]-bil;w=W[ids];w/=w.sum(1,keepdims=True)
T4=np.array([[mp[a] for a in f] for f in F]);T=np.concatenate([T4[:,[0,1,2]],T4[:,[0,2,3]]])
# bilek: el ile kol arası yumuşak
t=v@onk; s=np.clip((t+.045)/.05,0,1); s=s*s*(3-2*s); m=w[:,-1]>0; 
top=w[:,0]+w[:,-1]; w[m,0]=(top*s)[m]; w[m,-1]=(top*(1-s))[m]
R0=R0-bil; uc=np.array([J(V,'x') if 0 else np.mean(V[np.array(sk['joints'][sk['bones'][f'finger{i}-3.L']['tail']])],0) for i in(1,2,3,4,5)])-bil
# yerel eksenler: F parmak yönü, Tt başparmak yanı, N avuç dışı
Fy=R0[[8,11,14,17]].mean(0);Fy/=np.linalg.norm(Fy);Tt=R0[8]-R0[17];Tt-=Tt@Fy*Fy;Tt/=np.linalg.norm(Tt);N=np.cross(Fy,Tt)
if N@(R0[7]-Fy*.05)<0 and N@(uc[2]-R0[14])<0: N=-N
if N@(uc[2]-R0[14]-((uc[2]-R0[14])@Fy)*Fy)<0: N=-N
def nor(v,T):
    n=np.zeros_like(v);c=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]])
    for k in range(3):np.add.at(n,T[:,k],c)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
n0=nor(v,T); v=v+n0*.0011   # eldiven kalınlığı
print('ag',len(v),len(T),'F',Fy.round(2),'T',Tt.round(2),'N',N.round(2),'boy',np.linalg.norm(uc[2]))
def rot(ax,a):
    x,y,z=ax;c,s=np.cos(a),np.sin(a);C=1-c;return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
u=lambda a:a/np.linalg.norm(a)
# bükülme eksenleri
EK={}
for i in(2,3,4,5):
    b=5+3*(i-1);d=u(uc[i-1]-R0[b]);EK[i]=(u(np.cross(d,N)),N)
d1=u(uc[0]-R0[5]);tn=u(N+Tt*.9) # başparmak içe bükülme ekseni: yönü avuca doğru
EK[1]=u(np.cross(d1,u(N*.55-Tt*.85))),u(np.cross(d1,np.cross(d1,u(N*.55-Tt*.85))))
# dinlenme duruşundaki açıklık: parmaklar orta parmağa yaklaştırılır
ACK=[]
for i in(2,3,4,5):
    b=5+3*(i-1);p=lambda q:np.arctan2(q@Tt,q@Fy);d=p(uc[i-1]-R0[b])-p(uc[2]-R0[11]);ACK.append(d)
YON=np.sign([p(rot(N,.1)@Fy)])[0];ACH=np.array([-YON*d*.75 for d in ACK]);print('açıklık°',np.degrees(ACK).round(1))
# x: [t3, r3, (mcp,pip,ac)x4, bas: cmc_f, cmc_a, mcp, ip]
def yerel(x):
    L=[np.eye(3)]*len(KB);L=list(L)
    for i in(2,3,4,5):
        b=5+3*(i-1);f,p,a=x[6+3*(i-2):9+3*(i-2)];ax,ab=EK[i];L[b]=rot(ax,f)@rot(ab,a);L[b+1]=rot(ax,p);L[b+2]=rot(ax,p*.62)
    ax,ab=EK[1];c,a,m,p=x[18:22];L[5]=rot(ax,c)@rot(ab,a);L[6]=rot(ax,m);L[7]=rot(ax,p);L[4]=rot(EK[5][0],.12+.0*x[15]);L[3]=rot(EK[4][0],.05);return L
def rv(r):
    a=np.linalg.norm(r);return np.eye(3) if a<1e-9 else rot(r/a,a)
def fk(L,Rk,tk,kol=None):
    M=[None]*len(KB);P=[None]*len(KB)
    for b in range(len(KB)):
        if b==0:M[0],P[0]=Rk@L[0],tk
        else:
            a=ATA[b];M[b]=M[a]@L[b];P[b]=P[a]+M[a]@(R0[b]-R0[a])
    if kol is not None:
        g=M[0]@onk;c=np.cross(g,kol);s=np.linalg.norm(c);M[-1]=(rot(c/s,np.arctan2(s,g@kol))@M[0] if s>1e-6 else M[0]);P[-1]=tk+M[-1]@R0[-1]
    return np.array(M),np.array(P)
def deri(M,P,ix=slice(None)):
    q=v[ix];o=np.zeros_like(q);wx=w[ix]
    for b in range(len(KB)):
        a=wx[:,b]>0
        if a.any():o[a]+=wx[a,b][:,None]*((q[a]-R0[b])@M[b].T+P[b])
    return o
# ---- silah uzaklık alanı ----
H=.003
class Alan:
    def __init__(s,V,T,lo,hi):
        s.lo=np.array(lo);n=np.ceil((np.array(hi)-lo)/H).astype(int)+1;B=BVHTree.FromPolygons([tuple(map(float,a)) for a in V],[tuple(map(int,f)) for f in T]);D=np.zeros(n);DR=[Vector(a).normalized() for a in((.31,.95,.07),(-.9,.2,.38),(.13,-.4,.9))]
        for i in range(n[0]):
            for j in range(n[1]):
                for k in range(n[2]):
                    p=Vector(s.lo+np.array([i,j,k])*H);r=B.find_nearest(p,.06);d=r[3] if r[0] is not None else .06
                    if d<.03:
                        c=0
                        for q in DR:
                            o=p.copy();m=0
                            for _ in range(40):
                                h=B.ray_cast(o,q,.6)
                                if h[0] is None:break
                                m+=1;o=h[0]+q*1e-5
                            c+=m&1
                        if c>=2:d=-d
                    D[i,j,k]=d
        s.D=D
    def __call__(s,p):return map_coordinates(s.D,((p-s.lo)/H).T,order=1,mode='nearest')
# yakalama noktaları: avuç içi yastığı ve parmak boğumlarının iç yüzü
bas=np.argmax(w,1);icN=lambda b,ax:None
def ped(b,yon,n=10):
    a=np.nonzero(bas==b)[0];return a[np.argsort(-(n0[a]@yon))[:n]]
PAD={}
for i in(2,3,4,5):
    b=5+3*(i-1)
    for j in range(3):PAD[(i,j)]=ped(b+j,N,8)
for j in(1,2):PAD[(1,j)]=ped(5+j,u(N*.55-Tt*.85),8)
av=np.nonzero((bas<=4)&(n0@N>.55)&(v@Fy>.045))[0];top_=np.nonzero(((bas==0)|(bas==5))&(n0@N>.4)&(v@Fy>.015)&(v@Fy<.06)&(v@Tt>0))[0]
KN=v@N
def dik(F,T):  # hedef F ve T yönlerinden dönüş
    F=u(np.array(F,float));T=np.array(T,float);T=u(T-T@F*F);A=np.array([Fy,Tt,np.cross(Fy,Tt)]);B=np.array([F,T,np.cross(F,T)]);return B.T@A
SOL=np.array([.35,.6,0]+[.3,.6,0]*0)
def coz(al,Rh,t0,tetik=None,serbest=0,bas1=1,w_av=1.,ayna=False,don=.35,kalk=0,kol=None,yan=None,ust=None):
    """Rh: başlangıç dönüşü, t0: avuç merkezinin hedefi. al: uzaklık alanı (aynalı uzayda çağırır)"""
    alan=(lambda p:al(p*[-1,1,1])) if ayna else al
    ic=np.nonzero(bas<20)[0][::2]
    avm=v[av].mean(0);tk0=t0-Rh@avm
    def ac(x):
        Rk=rv(x[3:6])@Rh;return fk(yerel(x),Rk,tk0+x[:3])
    def f(x):
        M,P=ac(x);r=[]
        q=deri(M,P,ic);s=alan(q);izin=np.where(bas[ic]<=5,.0035,.0015);r.append(np.minimum(0,s+izin)*260)
        def tem(ix,k,hedef=-.0005):r.append(np.array([np.clip(alan(deri(M,P,ix)),-1,.03).min()-hedef])*k)
        r.append(np.clip(alan(deri(M,P,av[::4]))+.001,-.004,.03)*45*w_av);r.append(np.clip(alan(deri(M,P,top_[::4]))+.001,-.004,.03)*22*w_av)
        for i in(2,3,4,5):
            if i==2 and tetik is not None:
                e=deri(M,P,PAD[(2,2)]).mean(0)-tetik;r.append(e*150)
                if yan is not None:r.append(np.array([0]))
                continue
            for j in range(3):tem(PAD[(i,j)],70 if j else 40)
        if ust is not None:r.append(np.maximum(0,deri(M,P,np.concatenate([PAD[(3,j)] for j in(0,1,2)]))[:,1]+.006-ust)*120)
        if bas1:tem(PAD[(1,2)],130*bas1);tem(PAD[(1,1)],60*bas1)
        r.append(x[:3]*9);r.append(x[3:6]*don*3)
        fl=x[6:18].reshape(4,3);r.append((fl[:,2]-ACH)*3.2);r.append((fl[1:,0]-fl[:-1,0])[1:]*.7);r.append((fl[1:,1]-fl[:-1,1])[1:]*.7);r.append((fl[:,0]-.7)*.12);r.append((fl[:,1]-.9)*.12);r.append((x[18:22]-[.15,0,.25,.3])*.35)
        return np.concatenate(r)
    lo=np.array([-.05]*3+[-.9]*3+[-.35,-.05,-.3]*4+[-.6,-.8,-.2,-.15]);hi=np.array([.05]*3+[.9]*3+[1.45,1.6,.3]*2+[1.3,1.5,.3]*2+[.9,.9,1.0,.95])
    en=None
    for g,bs in((.3,0),(.8,.3),(.8,-.3)):
        x0=np.array([0,0,0,0,0,0]+[g*.8,g,0]*4+[.15,bs,.2,.3]);r=least_squares(f,x0,bounds=(lo,hi),max_nfev=70,diff_step=1e-3)
        if en is None or r.cost<en.cost:en=r
    x=en.x;M,P=ac(x);s=alan(deri(M,P));tn=[round(float(alan(deri(M,P,PAD[(i,2)])).min()*1000),1) for i in(1,2,3,4,5)]
    return dict(L=yerel(x),R=rv(x[3:6])@Rh,t=tk0+x[:3],x=x,cost=en.cost,gom=float(s.min()*1000),uc=tn,avuc=float(np.median(alan(deri(M,P,av)))*1000),don=float(np.degrees(np.linalg.norm(x[3:6]))))
