from el import *
import os;SAHA=os.environ.get('SAHA','../..')
S=oku(SAHA+'/silah2.bin');GEO=lambda w:w+2 if w>6 else w
for sno,sad in((0,'karabina'),(2,'keskin'),(4,'tabanca')):   # modern modeller: tetik ve kurma kolu gövdeye eklenir (parçalar: gövde, şarjör, sürgü, tetik, kol, cam)
    L=oku_model(SAHA+'/model/'+sad+'.bin.gz');g_=[q for q in (L[0],L[3],L[4]) if q];o=np.cumsum([0]+[len(q[0]) for q in g_]);S[sno]=[(np.concatenate([q[0] for q in g_]),np.concatenate([q[1]+k for q,k in zip(g_,o)])),L[1],L[2]]
def ag(w,par=(0,1,2)):
    o=0;Vs=[];Ts=[]
    for k in par:
        q=S[GEO(w)][k] if k<len(S[GEO(w)]) else None
        if q:Vs.append(q[0]);Ts.append(q[1]+o);o+=len(q[0])
    V1=np.concatenate(Vs)
    if w==5:V1[V1[:,2]>-.066,:2]*=.52
    return V1,np.concatenate(Ts)
A=np.array
# sağ el: F parmak yönü, T başparmak yanı (kabza boyunca yukarı), avuç merkezi, tetik noktası. Sol elle aynı ağ, x aynalı
SAG={0:dict(F=(.12,.1,-1),T=(0,1,.25),c=(.018,.0,.004),te=(.006,.030,-.055)),
 1:dict(F=(.10,-.42,-1),T=(-.15,1,-.35),c=(.02,.018,.012),te=(.006,-.014,-.060)),
 2:dict(F=(.12,-.25,-1),T=(-.1,1,.0),c=(.02,.0,.02),te=(.006,.001,-.047)),
 3:dict(F=(.12,.1,-1),T=(0,1,.25),c=(.018,-.005,-.010),te=(.006,.022,-.082)),
 4:dict(F=(.12,.08,-1),T=(0,1,.2),c=(.018,.010,.008),te=(.005,.044,-.055)),
 5:dict(F=(.16,-.42,-1),T=(-.1,1,-.75),c=(.013,.006,.012),te=None),
 7:dict(F=(.12,-.1,-1),T=(0,1,.1),c=(.02,.004,-.006),te=(.006,.018,-.074)),
 8:dict(F=(.12,.1,-1),T=(0,1,.25),c=(.018,.0,.004),te=(.006,.028,-.060)),
 9:dict(F=(.12,.08,-1),T=(0,1,.2),c=(.018,-.024,.010),te=(.005,.006,-.047),ust=-.018)}
SOLZ={0:-.292,1:-.31,2:-.28,3:-.228,7:-.315,8:-.30}
# bilek: el, kabzayı bırakmadan ön kolun geldiği yöne çevrilir. (yunuslama, sapma, yuvarlanma) derece, silah eksenlerinde.
# Açılar tarandı: tetik ve parmak teması bozulmadan, gerçek dirsek yönüyle aradaki açı en küçük olan seçildi.
BILEK={(0,'sag'):(22, 0, 0), (0,'sol'):(35, 0, 55), (1,'sag'):(12, 26, -57), (1,'sol'):(15, 0, 30), (2,'sag'):(45, 24, 0), (2,'sol'):(45, 0, 30), (3,'sag'):(32, 24, 0), (4,'sol'):(35, 0, 40), (7,'sag'):(32, 24, 0), (7,'sol'):(30, 15, 20), (8,'sag'):(22, 24, 0), (8,'sol'):(25, 0, 20), (9,'sag'):(45, 24, 0), (9,'sol'):(25, -15, 35)}
# pompalının dipçik boynunda avuç yeri de arandı (silah eksenlerinde kayma, m): bilek için avuçta 9 mm boşluk kabul edildi
KAY={(1,'sag'):(-.004,.018,.015)}
def cevir(p,y,z):
    (a,b,c),(x,w_,t)=np.cos(np.radians([p,y,z])),np.sin(np.radians([p,y,z]))
    return A([[c,-t,0],[t,c,0],[0,0,1]])@A([[b,0,w_],[0,1,0],[-w_,0,b]])@A([[1,0,0],[0,a,-x],[0,x,a]])
def is_(a):
    w,el=a;DN=cevir(*BILEK.get((w,el),(0,0,0)))
    try:
        if el=='kav':   # sol el: şarjör (0) ya da bomba (6,7,8) tutar
            if w==0:
                V1,T1=ag(0,(1,));m=V1[V1[:,1]<-.02];al=Alan(V1,T1,(-.09,-.18,-.30),(.09,.06,-.05));r=coz(al,dik((.30,.0,-1),(.1,1,.2)),A((-.022,-.045,-.165)),don=.3)
            else:
                q=S[w][0];V1,T1=q[0],q[1];al=Alan(V1,T1,(-.1,-.1,-.1),(.1,.1,.1));c=(V1.min(0)+V1.max(0))/2;r=coz(al,dik((.25,.2,-1),(.05,1,.15)),A((V1[:,0].min()-.004,c[1]-.012,c[2]+.01)),don=.4)
            return a,r
        if el=='sag':
            d=dict(SAG[w]);d['F']=DN@d['F'];d['T']=DN@d['T']
            if d['te'] is not None:d['c']=A(d['te'])+DN@(A(d['c'])-d['te'])+A(KAY.get((w,el),(0,0,0)))   # tetik parmağı yerinde kalsın: el tetiğin çevresinde döner
            V1,T1=ag(w);al=Alan(V1,T1,(-.07,-.12,-.13),(.09,.13,.10));m=lambda p:A(p,float)*[-1,1,1]
            r=coz(al,dik(m(d['F']),m(d['T'])),m(d['c']),tetik=None if d['te'] is None else m(d['te']),ayna=True,ust=d.get('ust'))
        else:
            don_=lambda F,T:dik(DN@A(F,float),DN@A(T,float))
            V1,T1=ag(w)
            if w in SOLZ:
                z=SOLZ[w]
                if w in(0,8):   # kundağın iki yarısı arasındaki boşluk dolu sayılır
                    k=(V1[:,2]>-.44)&(V1[:,2]<-.24)&(V1[:,1]>.03);mn,mx=V1[k].min(0),V1[k].max(0);X,Y=min(abs(mn[0]),mx[0],.024),(mn[1]+.012,mx[1]-.008);q=A([[i,j,l] for i in(-X,X) for j in Y for l in(-.42,-.25)]);f=[(0,1,3),(0,3,2),(4,6,7),(4,7,5),(0,4,5),(0,5,1),(2,3,7),(2,7,6),(0,2,6),(0,6,4),(1,5,7),(1,7,3)];T1=np.concatenate([T1,A(f)+len(V1)]);V1=np.concatenate([V1,q])
                al=Alan(V1,T1,(-.09,-.09,z-.12),(.09,.14,z+.12));B=BVHTree.FromPolygons([tuple(map(float,a)) for a in V1],[tuple(map(int,f)) for f in T1]);y=min(h[0].y for h in (B.ray_cast(Vector((.0,-.3,z+q)),Vector((0,1,0))) for q in(-.03,-.015,0,.015,.03)) if h[0])
                if w==0: r=coz(al,don_((.8,-.45,-.25),(.1,.2,-1)),A((-.028,.048,z)),don=.3)   # C tutuşu: avuç yanda, başparmak üstten ileri
                else: r=coz(al,don_((.75,.25,-.72),(-.55,.35,-1)),A((-.004,y-.002,z)),don=.3)
            else:
                g=SAGR[w];M,P=fk(g['L'],g['R'],g['t']);q=deri(M,P)*[-1,1,1];V2=np.concatenate([V1,q]);T2=np.concatenate([T1,T[:,::-1]+len(V1)]);al=Alan(V2,T2,(-.10,-.13,-.12),(.07,.12,.09));d=SAG[w]
                r=coz(al,don_((.4,-.5,-.8),(.08,.5,-1)) if w==4 else don_((.35,-.35,-1),(.1,1,-.25)),A((-.022,d['c'][1]-.012,-.012)),don=.3,w_av=.6)
        return a,r
    except Exception as e:
        import traceback;traceback.print_exc();return a,None
SAGR={}
if __name__=='__main__':
    import pickle,time;t0=time.time();sec=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else [0,1,2,3,4,5,7,8,9]
    try:D=pickle.load(open('durus.pkl','rb'))
    except Exception:D={}
    with Pool(4) as p:
        for a,r in p.imap_unordered(is_,[(w,'sag') for w in sec]+[(w,'sol') for w in sec if w in SOLZ]+([(w,'kav') for w in(0,6,7,8)] if len(sec)>8 else []),chunksize=1):D[a]=r
    SAGR.update({w:D[(w,'sag')] for w in(4,9) if (w,'sag') in D})
    with Pool(2) as p:
        for a,r in p.imap_unordered(is_,[(w,'sol') for w in sec if w in(4,9)]):D[a]=r
    pickle.dump(D,open('durus.pkl','wb'))
    for a,r in sorted(D.items()):
        if r:print(a,'mal',round(r['cost'],2),'gömülme mm',round(r['gom'],1),'uç mm',r['uc'],'avuç',round(r['avuc'],1),'dön°',round(r['don']))
    print(round(time.time()-t0),'sn')
