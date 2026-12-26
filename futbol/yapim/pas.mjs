// Pas isabeti: yön tuşu nasıl tutulursa tutulsun alıcı topu alıyor mu. node pas.mjs [deneme] [pas,ara,orta] [acik]
const O=await import('../oyun.js');const N=+process.argv[2]||250;const U=(x,z)=>{const l=Math.hypot(x,z)||1;return[x/l,z/l]};
for(const tur of (process.argv[3]||'pas,ara,orta').split(',')){for(const tut of ['birak','ayni','ileri','geri','yan']){let R={n:0,gec:0,al:0,rak:0,bas:0,dis:0,sek:0},T=[];
for(let k=0;k<N;k++){const m=new O.Match({level:1,half:600});const h=m.join('a',0,'A');m.kickoff(0);let n=0;const bas=120+Math.random()*900|0;/* maçı botlarla akıt, insan topa sahipken pas at */
let dir=null,st=0,hedef=-1,t0=0;while(n++<60*60&&st<3){const w=h.who,p=m.p[w],b=m.ball;let r={x:0,z:0,run:false,q:[]};
if(st===0){if(m.own===w){const u=U(22-p.x,-p.z);r={x:u[0],z:u[1],run:false,q:[]};if(n>bas&&m.phase==='oyun'&&!m.dead&&!p.a&&Math.abs(p.x)<14){const ar=m.p.filter(q=>q.t===0&&!q.gk&&q!==p&&Math.hypot(q.x-p.x,q.z-p.z)>4&&Math.hypot(q.x-p.x,q.z-p.z)<18&&(process.argv[4]!=='acik'||m.lane(b,q,0)>1.1));if(ar.length){const q=ar[Math.random()*ar.length|0];const a=Math.atan2(q.z-p.z,q.x-p.x)+(Math.random()-.5)*.35;dir=[Math.cos(a),Math.sin(a)];r={x:dir[0],z:dir[1],run:false,q:[[tur,dir[0],dir[1],.35]]};st=1;t0=n;}}}else{const u=U(b.x-p.x,b.z-p.z);r={x:u[0],z:u[1],run:true,q:[]}}}
else{const d=tut==='birak'?[0,0]:tut==='ayni'?dir:tut==='ileri'?[1,0]:tut==='geri'?[-dir[0],-dir[1]]:[-dir[1],dir[0]];r={x:d[0],z:d[1],run:false,q:[]};}
const kt=m.kickT;m.input('a',r);m.step(1/60);
if(st===1){if(m.kickT!==kt&&m.own<0){st=2;hedef=m.recv;t0=n;R.n++;if(hedef>=0&&h.who===hedef)R.gec++}else if(n-t0>60)break}
else if(st===2){if(m.own>=0){st=3;if(m.own===hedef){R.al++;T.push((n-t0)/60)}else if(m.p[m.own].t===1)R.rak++;else R.bas++}else if(n-t0>240){R.dis++;st=3}if(m.phase!=='oyun'){R.dis++;st=3}}}}
const y=x=>(100*x/(R.n||1)).toFixed(0).padStart(3);console.log(tur.padEnd(5),tut.padEnd(6),'n',R.n,'kontrol hedefe %',y(R.gec),' hedef aldı %',y(R.al),' rakip %',y(R.rak),' başka arkadaş %',y(R.bas),' boşta %',y(R.dis),' süre',(T.reduce((a,b)=>a+b,0)/(T.length||1)).toFixed(2))}}
