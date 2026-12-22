import os
i=open(os.environ['FI']); o=open(os.environ['FO'],'w',buffering=1)
ci=gnubg.cubeinfo(1,-1,0,0,(0,0),0); ci['gammonprice']=((1.0,1.0),(0.0,0.0)); ci['jacoby']=0; ec=gnubg.evalcontext(0,int(os.environ['PLY']),1,1,0.0)
for line in i:
    p,a,b=line.split(); p=list(map(int,p.split(',')))
    me=[max(0,p[r]) for r in range(1,25)]+[p[25]]; op=[max(0,-p[25-r]) for r in range(1,25)]+[-p[0]]
    m=gnubg.findbestmove((tuple(op),tuple(me)),ci,ec,(int(a),int(b)))
    for k in range(0,len(m),2):
        f,t=m[k],m[k+1]
        if f==0 and t==0: break
        p[f]-=1
        if t>0:
            if p[t]==-1: p[t]=1; p[0]-=1
            else: p[t]+=1
    o.write(','.join(map(str,p))+'\n')
