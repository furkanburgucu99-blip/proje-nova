// Bot bombalarının sonucu: node saha/yapim/bomba.mjs <harita 0-3> <saniye>
const [,,H=0,S=25,F='../oyun.js?v=21']=process.argv;const G=await import(F);G.pickMap(+H);const T=Date.now();let mac=0,at=0,ol=0,bk=0,kendi=0,dost=0;
while(Date.now()-T<S*1000){mac++;const B=[],by=i=>B.find(b=>b.id===i);let N=[];const M=new G.Match(3,e=>{const b=by(e.id);if(e.e==='dogus'){b.s=G.fresh(...e.at);b.a=G.arm();b.alive=true;b.hp=100;b.ai.reset()}if(e.e==='yara')b.hp=e.hp;if(e.e==='olum'){b.alive=false;ol++;if(e.w===G.PATLAMA){e.by===e.id?kendi++:bk++}}},'takim');
for(let i=0;i<6;i++){const b={id:'b'+i,team:i%2,ai:new G.Bot(1),alive:false};B.push(b);M.join(b.id,b.id,b.team,true)}let now=0;
while(!M.over&&now<300){now+=1/60;M.tick(1/60);for(const b of B){if(!b.alive)continue;b.s.w=b.a.w;const f=B.filter(x=>x.alive&&x.team!==b.team),q=b.ai.drive(b.s,b.a,f,1/60,b.hp);if(q.bomb){at++;N.push({id:b.id,t:2.2,...G.toss({...b.s,yaw:q.bomb.yaw,pitch:q.bomb.pitch})})}G.move(b.s,q,1/60);const r=M.men.get(b.id);r.p=b.s.p;r.low=b.s.low;const sh=G.trigger(b.a,b.s,q,1/60);if(sh&&M.fired(b.id,sh.w,now))for(const h of G.shoot(sh,f).hits)M.hit(b.id,h.id,sh.w,h.part,h.dmg);if(M.over)break}
for(const b of N){G.fly(b);b.t-=1/60;if(b.t<=0&&!M.over)M.boom(b.id,b.p)}N=N.filter(b=>b.t>0)}}
console.log(F.split('/').pop(),G.MAPS[+H].ad,'maç',mac,'atılan',at,'ölüm',ol,'bombayla rakip',bk,'kendi',kendi)
