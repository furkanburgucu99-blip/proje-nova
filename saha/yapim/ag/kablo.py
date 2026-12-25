# iki TUN arasında gecikme/kayıp/kopma. Ayar: ayar.json {d,j,k,sp,kes}; her yön ayrı
import os,fcntl,struct,select,time,random,heapq,json,sys,subprocess as s
NS='agb'
def tun(n):
    f=os.open('/dev/net/tun',os.O_RDWR|os.O_NONBLOCK);fcntl.ioctl(f,0x400454ca,struct.pack('16sH',n.encode(),0x1001));return f
def r(c):s.run(c,shell=True,check=True)
s.run(f'ip netns del {NS}',shell=True,stderr=s.DEVNULL);r(f'ip netns add {NS}');a=tun('kabA');b=tun('kabB')
r('ip addr add 10.9.0.1/24 dev kabA && ip link set kabA mtu 1400 up');r(f'ip link set kabB netns {NS} && ip netns exec {NS} ip addr add 10.9.0.2/24 dev kabB && ip netns exec {NS} ip link set kabB mtu 1400 up && ip netns exec {NS} ip link set lo up')
print('hazir',flush=True);cfg={};mt=0;q=[];n=0;gor=set();olu=set();tok=0;st=[0,0];last=[0,0];nx=0;by=[0,0];pk=[0,0]
while 1:
    t=time.monotonic()
    if t>nx:
        nx=t+.05
        try:
            m=os.stat('ayar.json').st_mtime_ns
            if m!=mt:
                cfg=json.load(open('ayar.json'));mt=m
                if cfg.get('oldur',0)!=tok:tok=cfg.get('oldur',0);olu|=gor;gor=set()
        except Exception:pass
        open('sayac.tmp','w').write(json.dumps([by,pk]));os.replace('sayac.tmp','sayac.json')
    w=max(0,min(.02,q[0][0]-t)) if q else .02
    for f in select.select([a,b],[],[],w)[0]:
        y=0 if f==a else 1
        while 1:
            try:p=os.read(f,2000)
            except BlockingIOError:break
            by[y]+=len(p);pk[y]+=1
            if p[9]==17:
                ak=frozenset((p[12:16]+p[20:22],p[16:20]+p[22:24]))
                if ak in olu:continue
                gor.add(ak)
                if cfg.get('kes') or random.random()<cfg.get('k',0):continue
            t=time.monotonic()
            if random.random()<cfg.get('sp',0):st[y]=t+.08+random.random()*.17
            at=max(t+(cfg.get('d',0)+abs(random.gauss(0,1))*cfg.get('j',0))/1000,st[y]);n+=1;heapq.heappush(q,(at,n,b if y==0 else a,p))
    t=time.monotonic()
    while q and q[0][0]<=t:
        _,_,f,p=heapq.heappop(q)
        try:os.write(f,p)
        except OSError:pass
