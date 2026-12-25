import numpy as np,json
K='kay/';_V=[];G={};_g=None
for l in open(K+'base.obj'):
    w=l.split()
    if not w: continue
    if w[0]=='v': _V.append(list(map(float,w[1:4])))
    elif w[0]=='g': _g=w[1]
    elif w[0]=='f': G.setdefault(_g,[]).append([int(x.split('/')[0])-1 for x in w[1:]])
_V=np.array(_V);yuzler=lambda g:G[g]
def tgt(V,n,k):
    for l in open(K+n+'.target'):
        w=l.split()
        if w and w[0]!='#' and len(w)==4: V[int(w[0])]+=k*np.array(list(map(float,w[1:])))
ERK=[('universal-male-young-maxmuscle-averageweight',.45),('universal-male-young-averagemuscle-averageweight',.55)]
YUZ={'genc':[('caucasian-male-young',1)]+ERK,'afrika':[('african-male-young',1)]+ERK,'kadin':[('caucasian-female-young',.75),('asian-male-young',.25)]+ERK,'yasli':[('caucasian-male-old',.6),('caucasian-male-young',.4)]+ERK}
_bv=np.unique(np.concatenate([np.array(f) for f in G['body']]))
def yukle(t):
    V=_V.copy()
    for n,k in t: tgt(V,n,k)
    lo=V[_bv].min(0);hi=V[_bv].max(0);s=1.80/(hi[1]-lo[1]);return (V-[0,lo[1],0])*s
sk=json.load(open(K+'default.mhskel'));J=lambda V,n:np.mean(V[np.array(sk['joints'][sk['bones'][n]['head']])],0)
