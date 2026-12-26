"""beden.npz + CMU hareket kayıtları -> oyuncu.bin.  Kullanım (kaynak/cmu/*.bvh olan klasörde): python paket.py beden.npz oyuncu.bin"""
import numpy as np,json,struct,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bvh import load
Z=np.load(sys.argv[1]);P=Z['P'];K=list(Z['K']);i=K.index
UST=[-1,0,1,2,3,4]+sum([[3,i('omuz'+d),i('kol'+d),i('on'+d),0,i('but'+d),i('kaval'+d),i('ayak'+d)] for d in 'LR'],[])
# ---- doku yerleri (512x512, sol üst köşe) ---- ten, eldiven, beyaz (baş): düz kutu; forma: ön ve arka; şort, çorap, ayakkabı: kendi alanı
KUTU={'ten':(32,32),'el':(32,32),'eldiven':(96,32)}
CIFT=('forma','sort','bas')
def parca(ad):
    v,n,t,c,w=[Z[f'{ad}_{q}'] for q in 'vntcw'];tur=ad[:-1]
    if tur.startswith('bas'):tur='bas'
    if tur in KUTU: uv=np.tile(KUTU[tur],(len(v),1)).astype(float)
    else:
        nn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);x,y,z=v.T
        if tur in CIFT:   # yüzey önde mi arkada mı: köşe iki yanda da kullanılıyorsa ikiye ayrılır
            on=nn[:,2]>=0 if tur!='bas' else (nn[:,2]>0)&(z[t].min(1)>P[i('bas')][2]+.03);mp={};al=[];T2=[]
            for f,o in zip(t,on):
                q=[]
                for a in f:
                    k=(int(a),bool(o))
                    if k not in mp:mp[k]=len(al);al.append(k)
                    q.append(mp[k])
                T2.append(q)
            j=np.array([a for a,_ in al]);o=np.array([b for _,b in al]);v,n,c,w=v[j],n[j],c[j],w[j];t=np.array(T2);x,y,z=v.T;sx=np.where(o,x,-x)
            if tur=='forma': uv=np.column_stack([np.where(o,0,256)+np.clip(sx/.80+.5,.01,.99)*256,256+(1-np.clip((y-.80)/.76,.01,.99))*256])
            elif tur=='bas': uv=np.where(o[:,None],np.column_stack([384+np.clip(x/.16+.5,.01,.99)*128,64+(1-np.clip((y-1.56)/.2,.01,.99))*128]),[[160,32]])   # yüz: kaş, dudak ve sakal ayrıntısı
            else: uv=np.column_stack([np.where(o,0,96)+np.clip(sx/.56+.5,.01,.99)*96,96+(1-np.clip((y-.60)/.46,.02,.98))*128])
        elif tur=='kolluk':
            uv=np.zeros((len(v),2))
            for d,sg in(('L',1),('R',-1)):
                A,B=P[i('kol'+d)],P[i('on'+d)];s=x*sg>0;q=v[s]-A;tk=q@(B-A)/((B-A)@(B-A));e=q-tk[:,None]*(B-A);fi=np.arctan2(abs(e[:,2]),e[:,1]);uv[s]=np.column_stack([274+92*np.clip(tk/.72,0,1),168+56*np.clip(fi/np.pi,0,1)])
        elif tur=='corap': uv=np.column_stack([200+28+26*np.clip(z/.09,-1,1),96+(1-np.clip(y/.52,.02,.98))*128])
        else: uv=np.column_stack([272+4+88*np.clip((z+.13)/.32,0,1),96+4+56*(1-np.clip(y/.12,0,1))])
    ag=np.argsort(-w,1)[:,:4];wt=np.take_along_axis(w,ag,1);wt/=wt.sum(1)[:,None];wq=np.round(wt*255).astype(int);wq[:,0]+=255-wq.sum(1)
    b=[np.round(v/2.2*32767).astype('<i2'),np.round(n*127).astype('i1'),np.round(np.clip(uv/512,0,1)*65535).astype('<u2'),ag.astype('u1'),wq.astype('u1'),np.round(np.clip(c,0,1)*255).astype('u1'),t.astype('<u2')];return [ad,len(v),len(t)],[q.tobytes() for q in b]
adlar=[k[:-2] for k in Z.files if k.endswith('_v')];pl=[parca(a) for a in adlar]
# --- hareketler ---
S={'kalca':'Hips','bel':'LowerBack','sirt':'Spine','gogus':'Spine1','boyun':'Neck','bas':'Head'}
for d,D in(('L','Left'),('R','Right')): S.update({'omuz'+d:D+'Shoulder','kol'+d:D+'Arm','on'+d:D+'ForeArm','el'+d:D+'Hand','but'+d:D+'UpLeg','kaval'+d:D+'Leg','ayak'+d:D+'Foot','parmak'+d:D+'ToeBase'})
COC={'kol':'on','on':'el','but':'kaval','kaval':'ayak','ayak':'parmak'}
def arasi(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);x=np.cross(a,b);c=a@b;k=np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]]);return np.eye(3)+k+k@k/(1+c)
def quat(R):
    q=np.empty(R.shape[:-2]+(4,));m=R;t=np.trace(m,axis1=-2,axis2=-1)
    for ix in np.ndindex(t.shape):
        M=m[ix];K4=np.array([[M[0,0]-M[1,1]-M[2,2],0,0,0],[M[0,1]+M[1,0],M[1,1]-M[0,0]-M[2,2],0,0],[M[0,2]+M[2,0],M[1,2]+M[2,1],M[2,2]-M[0,0]-M[1,1],0],[M[2,1]-M[1,2],M[0,2]-M[2,0],M[1,0]-M[0,1],t[ix]]])/3
        e,x=np.linalg.eigh(K4,UPLO='L');q[ix]=x[:,-1]
    return q
def klip(dosya,a,b,adim,dongu):
    _,R,Q=load('kaynak/cmu/'+dosya+'.bvh');fr=np.linspace(a,b,adim,endpoint=not dongu)+0.0;ix=np.clip(np.round(fr).astype(int),1,len(Q['Hips'])-1);W={}
    for k in K:
        s=S[k];C=np.eye(3);b0=k[:-1]
        if b0 in COC: C=arasi(P[i(COC[b0]+k[-1])]-P[i(k)],Q[S[COC[b0]+k[-1]]][0]-Q[s][0])
        elif b0=='el': C=arasi(P[i(k)]-P[i('on'+k[-1])],Q[s][0]-Q[S['on'+k[-1]]][0])
        elif b0=='parmak': C=arasi(P[i(k)]-P[i('ayak'+k[-1])],Q[s][0]-Q[S['ayak'+k[-1]]][0])
        W[k]=np.einsum('nij,jk->nik',R[s][ix]@np.linalg.inv(R[s][0])[None],C)
        if dongu:  # son kare ilk kareye kapanir
            ee=R[s][min(int(b),len(R[s])-1)]@np.linalg.inv(R[s][0])@C
            E=W[k][0]@ee.T; from_=quat(E[None])[0]; from_*=np.sign(from_[3]) or 1
            for m in range(adim):
                t=m/adim;q=np.array([0,0,0,1.])*(1-t)+from_*t;q/=np.linalg.norm(q);x,y,z,c=q
                W[k][m]=np.array([[1-2*(y*y+z*z),2*(x*y-z*c),2*(x*z+y*c)],[2*(x*y+z*c),1-2*(x*x+z*z),2*(y*z-x*c)],[2*(x*z-y*c),2*(y*z+x*c),1-2*(x*x+y*y)]])@W[k][m]
    L=np.stack([W[k] if UST[j]<0 else np.swapaxes(W[K[UST[j]]],1,2)@W[k] for j,k in enumerate(K)],1);q=quat(L);
    for m in range(1,len(q)): q[m]*=np.where((q[m]*q[m-1]).sum(-1,keepdims=True)<0,-1,1)
    # yukseklik: basan ayagin tabani yere degecek bicimde
    pos=np.zeros((len(ix),len(K),3))
    for j,k in enumerate(K):
        p=UST[j];pos[:,j]=0 if p<0 else pos[:,p]+np.einsum('nij,j->ni',W[K[p]],P[j]-P[p])
    taban=np.min([ (pos[:,i('ayak'+d)]+np.einsum('nij,j->ni',W['ayak'+d],np.array([0,-.075,-.05])))[:,1] for d in 'LR']+[(pos[:,i('parmak'+d)]+np.einsum('nij,j->ni',W['parmak'+d],np.array([0,-.03,.0])))[:,1] for d in 'LR'],0)
    hy=Q['Hips'][ix,1];oran=P[0][1]/ (Q['Hips'][0,1]-min(Q['LeftToeBase'][0,1],Q['RightToeBase'][0,1])+.5);h=hy*oran;h=h-np.max(-taban*-1-h*-1) if 0 else h; sap=np.min(h+taban);h=h-sap
    sure=(b-a)/120;yol=np.linalg.norm((Q['Hips'][int(b)-1]-Q['Hips'][int(a)])[[0,2]])*oran
    return q,h,dict(sure=round(sure,3),yol=round(float(yol),3))
KL={'dur':('10_01',5,245,24,0),'yuru':('35_01',120,254,24,1),'kos':('16_35',70,160,24,1),'hizli':('09_01',55,145,24,1),'sut':('11_01',360,460,26,0),'pas':('10_01',558,640,22,0),'orta':('10_05',258,358,26,0),'plase':('10_02',305,405,26,0)}
kl={};bl=[]
for ad,(d,a,b,m,l) in KL.items():
    q,h,o=klip(d,a,b,m,l);print(ad,o,'h',np.round([h.min(),h.max()],3));kl[ad]=dict(n=m,dongu=l,**o);bl+=[np.round(q*32767).astype('<i2').tobytes(),np.round(h*10000).astype('<i2').tobytes()]
H=dict(kemik=K,ust=UST,yer=np.round(P,4).tolist(),parca=[p[0] for p in pl],klip=kl,olcek=2.2,yuz=json.loads(str(Z['OLCU'])))
b=sum([p[1] for p in pl],[])+bl;h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);pad=lambda x:x+b'\0'*(-len(x)%4)
open(sys.argv[2],'wb').write(struct.pack('<I',len(h))+h+b''.join(map(pad,b)));print(os.path.getsize(sys.argv[2]),sum(p[0][1] for p in pl))
