# GNU Backgammon hakemliği: önerilen ve oynanan hamlenin gerçek kaybı
import os,time
F=os.environ['POS'];LIM=float(os.environ['LIM']);PLY=int(os.environ.get('PLY','2'));T=time.time()
ci=gnubg.cubeinfo(1,-1,0,0,(0,0),0); ec=gnubg.evalcontext(0,PLY,1,1,0.0)
def val(q):
    p=[-q[25-i] for i in range(26)]
    if sum(v for v in q if v>0)==0: return 1.0 if sum(-v for v in q if v<0)<15 else 2.0
    me=[max(0,p[r]) for r in range(1,25)]+[p[25]]; op=[max(0,-p[25-r]) for r in range(1,25)]+[-p[0]]
    w,wg,wb,lg,lb=gnubg.evaluate((tuple(op),tuple(me)),ci,ec)[:5]; return -(2*w-1+wg-lg)
P=lambda s:tuple(map(int,s.split(',')))
ci2=dict(ci); ci2['gammonprice']=((1.0,1.0),(0.0,0.0)); ci2['jacoby']=0
for line in open(F):
    if time.time()-T>LIM: break
    a,b=line.split(' | '); f=a.split(); s=list(P(f[0])); q=P(f[3]); c=[P(x.split(':')[0]) for x in b.split()]
    # GNU'nun kendi seçimi de adaylara katılır
    me=[max(0,s[r]) for r in range(1,25)]+[s[25]]; op=[max(0,-s[25-r]) for r in range(1,25)]+[-s[0]]
    m=gnubg.findbestmove((tuple(op),tuple(me)),ci2,ec,(int(f[1]),int(f[2])))
    for k in range(0,len(m),2):
        x,t=m[k],m[k+1]
        if x==0 and t==0: break
        s[x]-=1
        if t>0:
            if s[t]==-1: s[t]=1; s[0]-=1
            else: s[t]+=1
    v={k:val(k) for k in set([q,tuple(s)]+c)}; top=max(v.values())
    print('R',f[4],f[5],f[6],round(top-v[q],4),round(top-v[c[0]],4),f[0],f[1]+f[2],f[3],','.join(map(str,c[0])))
