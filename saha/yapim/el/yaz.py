"""el.bin: eldivenli el (ince ağ + uzak ağ), ön kol yeni, duruşlar.  el.webp: eldiven dokusu.  python yaz.py çıktı_klasörü"""
from coz import *;import pickle,struct
from PIL import Image,ImageFilter
from mathutils import Matrix
D=pickle.load(open('durus.pkl','rb'))
r=dict(D[(8,'sol')]);r['t']=r['t']+A([0,-.005,.010]);D[(0,'sol')]=r;pickle.dump(D,open('durus2.pkl','wb'))
# ---- UV ----
vt=[];fu=[];g=None
for l in open(K+'base.obj'):
    q=l.split()
    if not q:continue
    if q[0]=='vt':vt.append([float(q[1]),float(q[2])])
    elif q[0]=='g':g=q[1]
    elif q[0]=='f' and g=='body':fu.append([tuple(int(z)-1 for z in x.split('/')[:2]) for x in q[1:]])
vt=A(vt);S0={tuple(f) for f in F};FU=[f for f in fu if tuple(a for a,_ in f) in S0];ks=sorted({c for f in FU for c in f});ki={c:i for i,c in enumerate(ks)}
vi=A([mp[a] for a,_ in ks]);uv=A([vt[b] for _,b in ks]);lo,hi=uv.min(0),uv.max(0);uv=(uv-lo)/(hi-lo)
ust=uv[:,1]>.5
for m,(a,b) in((~ust,(.01,.86)),(ust,(.885,.985))):q=uv[m];l0,h0=q.min(0),q.max(0);uv[m]=(q-l0)/(h0-l0)*[.98 if a<.5 else .9,b-a]+[.01,a]
Tq=A([[ki[c] for c in f] for f in FU]);T2=np.concatenate([Tq[:,[0,1,2]],Tq[:,[0,2,3]]])
print('uv',(hi-lo).round(3),len(ks))
# ---- eldivenin kabartısı ----
v0=v.copy();n1=nor(v,T);S=np.zeros(len(v));EE=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0)
def yumu(a,k):
    for _ in range(k):
        q=a.copy();c=np.ones(len(a));np.add.at(q,EE[:,0],a[EE[:,1]]);np.add.at(q,EE[:,1],a[EE[:,0]]);np.add.at(c,EE[:,0],1);np.add.at(c,EE[:,1],1);a=q/c[:,None]
    return a/(np.linalg.norm(a,axis=1,keepdims=True)+1e-9)
ny=yumu(n1,9);tip=np.argmax(w,1)
def parmak(p,i):   # parmak boyunca 0..3 ve sırt yönü
    b=5+3*(i-1);J4=[R0[b],R0[b+1],R0[b+2],uc[i-1]];s=np.zeros(len(p));
    best=np.full(len(p),9.);
    for k in range(3):
        d=J4[k+1]-J4[k];l=d@d;t=((p-J4[k])@d)/l;t2=np.clip(t,-.6 if k==0 else 0,1 if k<2 else 1.2);e=np.linalg.norm(p-J4[k]-t2[:,None]*d,axis=1);m=e<best;s[m]=k+t2[m];best[m]=e[m]
    return s,best
Tb=u(N*.55-Tt*.85)
BP=w[:,5:8].sum(1)
for _ in range(5):
    q_=BP.copy();c_=np.ones(len(BP));np.add.at(q_,EE[:,0],BP[EE[:,1]]);np.add.at(q_,EE[:,1],BP[EE[:,0]]);np.add.at(c_,EE[:,0],1);np.add.at(c_,EE[:,1],1);BP=q_/c_
def koor(p,n,par,bp):
    s=np.full(len(p),-1.);ax=N*(1-bp[:,None])+Tb*bp[:,None];dz=(n*ax).sum(1)/np.linalg.norm(ax,axis=1)   # +avuç, -sırt
    for i in(1,2,3,4,5):
        m=par==i
        if m.any():
            s[m]=parmak(p[m],i)[0]
    return s,dz
par=np.where(tip>=5,(tip-5)//3+1,0);par[tip==20]=0
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
kn=[R0[5+3*(i-1)] for i in(2,3,4,5)]
def alanlar(p,n,par,bp):
    s,dz=koor(p,n,par,bp);bo=p@Fy;kb=p@Tt;sirt=ss(.25,.6,-dz)
    ek=np.stack([np.hypot(np.hypot((p-k)@Fy*.85,(p-k)@Tt*1.0),0) for k in kn]);kor=ss(.0145,.0105,ek.min(0))*sirt*(par!=1)          # eklem koruması: dört yastık
    pad=np.zeros(len(p))
    for a,b in((.28,.78),(1.25,1.8)):pad=np.maximum(pad,ss(a-.05,a+.05,s)*ss(b+.05,b-.05,s))
    pad=pad*ss(.62,.85,-dz)*(par>1)
    t=p@onk;kay=ss(-.031,-.028,t)*ss(-.006,-.009,t);man=ss(-.036,-.040,t);avc=ss(.15,.4,dz)*(1-kay)*(1-man)*ss(-.004,.004,t);uclar=ss(2.25,2.35,s)*(s>0)
    return s,dz,kor,pad,kay,man,avc,uclar
s_,dz,kor,pad,kay,man,avc,ucl=alanlar(v,ny,par,BP);t=v@onk
v=v+n1*(.0035*kor+.0011*pad+.0018*kay+.0012*man+.0022*ss(-.045,-.062,t))[:,None]
# ---- doku ----
Z=1024;im=np.tile(A([.2,.19,.16]),(Z,Z,1));bp=np.full((Z,Z),.5);dolu=np.zeros((Z,Z),bool)
h=lambda c:A([c>>16,c>>8&255,c&255])/255
KUM,DER,KOR,KAY,IPL=h(0x77705d),h(0x3b3832),h(0x24272a),h(0x2a2c2d),h(0xa79f88);rs=np.random.RandomState(4)
# kapanma: açık elde ışın
B=BVHTree.FromPolygons([tuple(map(float,a)) for a in v],[tuple(map(int,f)) for f in T]);yo=rs.normal(size=(40,3));yo/=np.linalg.norm(yo,axis=1,keepdims=True);ao=np.zeros(len(v));nv=nor(v,T)
for i in range(len(v)):
    b=Vector(v[i]+nv[i]*.0008)
    for q in yo:
        d=q+nv[i]*1.05;x=B.ray_cast(b,Vector(d).normalized(),.05)[3];ao[i]+=0 if x is None else 1-x/.05*.5
ao=1-ao/40
gur=rs.rand(64,64,64)
def gurultu(p,f):return map_coordinates(gur,(p*f).T%63,order=1,mode='wrap')
for t3 in T2:
    q=uv[t3]*[Z,-Z]+[0,Z];a=np.floor(q.min(0)).astype(int)-1;b=np.ceil(q.max(0)).astype(int)+2;X,Y=np.meshgrid(np.arange(a[0],b[0]),np.arange(a[1],b[1]));m=np.array([q[1]-q[0],q[2]-q[0]]).T;dt=np.linalg.det(m)
    if abs(dt)<1e-9:continue
    c=np.linalg.solve(m,np.stack([X.ravel()+.5-q[0,0],Y.ravel()+.5-q[0,1]]));l1,l2=c;l0=1-l1-l2;e=1.2/np.sqrt(abs(dt));k=(l0>-e)&(l1>-e)&(l2>-e)&(X.ravel()>=0)&(X.ravel()<Z)&(Y.ravel()>=0)&(Y.ravel()<Z)
    if not k.any():continue
    L=np.stack([l0[k],l1[k],l2[k]],1);ic=(L.min(1)>=0);x,y=X.ravel()[k],Y.ravel()[k];gi=vi[t3];p=L@v0[gi];n=L@ny[gi];n/=np.linalg.norm(n,axis=1,keepdims=True);pr=np.full(len(p),np.bincount(par[gi]).argmax());s,dz,kor,pad,kay,man,avc,ucl=alanlar(p,n,pr,L@BP[gi]);o=L@ao[gi]
    dok=.5+.25*np.sin((p@Fy)*5200)+.25*np.sin((p@Tt)*5200+np.pi*(np.sin(p@Fy*2600)>0));g1=gurultu(p,260);g2=gurultu(p,1400)
    c=KUM*(.80+.14*dok+.16*g1)[:,None];hh=.45+.12*dok
    der=DER*(.78+.35*g2+.15*g1)[:,None];av_=np.maximum(avc,ucl*(dz>-.45))[:,None];c=c*(1-av_)+der*av_;hh=hh*(1-av_[:,0])+(.42+.16*g2)*av_[:,0]
    # dikiş: deri ile kumaşın sınırı, parmak yanları, el sırtında iki dikiş
    sn=np.exp(-((av_[:,0]-.5)/.16)**2)*(1-kay)*(1-man);ip=(np.sin((s*30+p@Fy*900))>.0);c=c*(1-.55*sn[:,None])+IPL*(.0+.38*(sn*ip))[:,None];hh=hh-.22*sn+.25*sn*ip
    for a0 in(-.012,.013):
        z=np.exp(-(((p-R0[11]*.5)@Tt-a0-(p@Fy-.05)*.1)/.0008)**2)*(dz<-.4)*(pr==0)*ss(.012,.02,p@Fy)*ss(.078,.07,p@Fy);c*=(1-.45*z)[:,None];hh-=.2*z
    for q0 in(1,2):
        z=np.exp(-((s-q0)/.03)**2)*(dz<.2)*(pr>0)+.7*np.exp(-((s-q0-.1)/.025)**2)*(dz<.2)*(pr>0);c*=(1-.28*z)[:,None];hh-=.12*z   # eklem kırışığı
    kk=np.maximum(kor,pad)[:,None];oluk=(np.sin((p@Fy)*2600)>.75)*kor;c=c*(1-kk)+KOR*(.95+.25*g2)[:,None]*(1-.35*oluk)[:,None]*kk;hh=hh*(1-kk[:,0])+(.62-.2*oluk)*kk[:,0];z=np.exp(-((kk[:,0]-.35)/.2)**2);c*=(1-.35*z)[:,None]
    kk=kay[:,None];c=c*(1-kk)+KAY*(.85+.3*g2)[:,None]*kk;z=np.exp(-((kay-.5)/.25)**2);c*=(1-.4*z)[:,None];kk=man[:,None];rib=.5+.5*np.sin((p@onk)*3200);c=c*(1-kk)+KUM*.62*(.75+.35*rib)[:,None]*kk;hh=hh*(1-kk[:,0])+(.35+.35*rib)*kk[:,0]
    c=c*(.42+.58*np.clip(o*1.25,0,1))[:,None]*(.93+.14*gurultu(p,60))[:,None]
    yz=ic|~dolu[y,x];im[y[yz],x[yz]]=c[yz];bp[y[yz],x[yz]]=hh[yz];dolu[y[ic],x[ic]]=True
im[:24,-24:]=1;bp[:24,-24:]=.5
Im=Image.fromarray((np.clip(im,0,1)*255).astype('u1'));Bm=Image.fromarray((np.clip(bp,0,1)*255).astype('u1'))
import os;C=sys.argv[1];Im.save(C+'/el.webp',quality=86,method=6);Bm.resize((512,512),3).save(C+'/el-k.webp',quality=70,method=6);Im.save('el_doku.png')
# ---- yaz ----
Bf=b'';H=dict(kemik=KB,ata=ATA,yer=R0.round(5).tolist(),eksen=onk.round(4).tolist(),olcek=.35)
def yz(a):
    global Bf;a=a.tobytes();Bf+=a+b'\0'*(-len(a)%4)
def parca(p,n,t,uv=None,w=None,c=None):
    yz(np.round(np.clip(p/.35,-1,1)*32767).astype('<i2'));yz(np.round(n*127).astype('i1'))
    if uv is not None:yz(np.round(np.clip(uv,0,1)*65535).astype('<u2'))
    if c is not None:yz(np.round(np.clip(np.column_stack([c,np.ones(len(c))]),0,1)*255).astype('u1'))
    if w is not None:
        a=np.argsort(-w,1)[:,:4];q=np.take_along_axis(w,a,1);q/=q.sum(1,keepdims=True);q=np.round(q*255).astype(int);q[:,0]+=255-q.sum(1);yz(a.astype('u1'));yz(q.astype('u1'))
    yz(t.astype('<u2'));return [len(p),len(t)]
H['el']=parca(v[vi],nv[vi],T2,uv,w[vi])
# uzak el: az üçgen, köşe rengi
from mathutils.kdtree import KDTree
me=bpy.data.meshes.new('k');me.from_pydata([tuple(x) for x in v],[],[tuple(map(int,f)) for f in T]);o=bpy.data.objects.new('k',me);bpy.context.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=1000/len(T);x=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();x.calc_loop_triangles();a=A([q.co[:] for q in x.vertices]);tt=A([q.vertices[:] for q in x.loop_triangles])
kd=KDTree(len(v));[kd.insert(q,i) for i,q in enumerate(v)];kd.balance();j=A([kd.find(q)[1] for q in a]);kos={};[kos.setdefault(q,i) for i,q in enumerate(vi)];bl=np.asarray(Im.filter(ImageFilter.GaussianBlur(5)))/255;q=uv[[kos[i] for i in j]];cc=bl[np.clip(((1-q[:,1])*Z).astype(int),0,Z-1),np.clip((q[:,0]*Z).astype(int),0,Z-1)]
H['el2']=parca(a,nor(a,tt),tt,None,w[j],np.clip(cc*1.1,0,1))
# yen: üniformanın ön kolu, bilek başlangıçta
kk=open('kisi.py').read().split("def azalt(")[0];ns={'__file__':os.path.abspath('kisi.py'),'__name__':'x'};exec(kk,ns);U,un,uT,ur,_,uw=ns['uniforma']();ix=ns['ix'];U=U-V0b if 0 else U-ns['P'][ix('elL')];L=U@onk;kl=uw[:,[ix('onL'),ix('elL'),ix('kolL')]].sum(1)>.9
k=kl[uT].all(1)&(L[uT].min(1)>-.30);ut=uT[k];i=np.unique(ut);mm=-np.ones(len(U),int);mm[i]=np.arange(len(i));p=U[i];n=un[i];ut=mm[ut];tt_=p@onk;x_=np.maximum(0,tt_+.042);p=p-x_[:,None]*onk;ek=(p@onk)[:,None]*onk;rr=p-ek;ra=np.linalg.norm(rr,axis=1,keepdims=True);hk=ss(-.062,-.050,p@onk)[:,None];p=ek+rr*(1+hk*(.0425/np.maximum(ra,.02)-1)*.8+.02*ss(-.056,-.054,p@onk)[:,None]);e1=u(np.cross(onk,A([0,1,0])));e2=np.cross(onk,e1);an=np.arctan2(p@e2,p@e1)/(2*np.pi)+.5
# açı dikişinde üçgenleri ayır
P_,N_,U_,TT=list(p),list(n),[[x,-(q@onk)/.62] for x,q in zip(an,p)],[]
for f in ut:
    f=list(f)
    if np.ptp(an[f])>.5:
        for z in range(3):
            if an[f[z]]<.5:P_.append(p[f[z]]);N_.append(n[f[z]]);U_.append([an[f[z]]+1,U_[f[z]][1]]);f[z]=len(P_)-1
    TT.append(f)
H['yen']=parca(A(P_),A(N_),A(TT),A(U_)/2);print('yen',H['yen'],'uzunluk',(p@onk).min().round(3),(p@onk).max().round(3))
def qt(M):q=Matrix(np.asarray(M).tolist()).to_quaternion();return [round(z,4) for z in(q.x,q.y,q.z,q.w)]
def dur(r):return dict(p=[round(float(z),4) for z in r['t']],q=qt(r['R']),b=[qt(m) for m in r['L'][1:-1]])
O={f'{w}{el}':dur(r) for (w,el),r in D.items() if not(el=='kav' and w==0)}
x=np.zeros(22);x[6:18]=[.45,.55,ACH[0],.5,.6,ACH[1],.55,.65,ACH[2],.6,.7,ACH[3]];x[18:]=[.15,.1,.2,.25];O['bos']=dur(dict(t=np.zeros(3),R=np.eye(3),L=yerel(x)));x[6:18]=[.1,.15,ACH[0]*0,.12,.18,0,.15,.2,0,.2,.25,0];x[18:]=[-.2,-.2,.05,.05];rk=D[(7,'kav')];O['ac']=dur(dict(t=rk['t'],R=rk['R'],L=yerel(x)));H['durus']=O
hj=json.dumps(H,separators=(',',':')).encode();hj+=b' '*(-len(hj)%4);open(C+'/el.bin','wb').write(struct.pack('<I',len(hj))+hj+Bf);print({k:H[k] for k in('el','el2','yen')},len(hj)+len(Bf),os.path.getsize(C+'/el.webp'),os.path.getsize(C+'/el-k.webp'))
for (w_,el),r in sorted(D.items()):
    if el!='kav':q=r['t']*([-1,1,1] if el=='sag' else [1,1,1]);print(w_,el,'bilek r,up,aim',[round(float(z),3) for z in(q[0],q[1],-q[2])])
