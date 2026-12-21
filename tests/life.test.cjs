const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine'),{D,L,S,H,F}=E,G=D.G;
const load=s=>E.hydrate(JSON.stringify(s));
function step(s,id,p){
  const r=E.apply(s,id,p);
  assert.ok(r.ok,id+' '+r.reason);
  assert.deepEqual(load(r.state),r.state,'reload '+id);
  return r.state;
}
const gate=z=>step(E.create({power:'gate'}),'power',z);
function pickup(s,box,part){
  for(const id of ['unseal','uncover','pick'])s=step(s,id,{box,part,zone:s.zone});
  return s;
}
function fight(rank='boss'){
  const s=step(E.create(),'depart');
  s.threat=rank;H.begin(s,E.ENEMIES);return s;
}
test('五档概率按每一类独立计算，含未掉落',()=>{
  const counts=Array(6).fill(0);
  for(let i=0;i<10000;i++)counts[G.roll(i/10000)??5]++;
  assert.deepEqual(counts,[2000,1500,1000,500,200,4800]);
  assert.deepEqual(G.tiers.map(t=>t.name),['普通','精良','优秀','史诗','传说']);
});
test('随机容器三类奖励均按设定分布，首开不反复抽取',t=>{
  let seed=3811;
  t.mock.method(Math,'random',()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
  const s=E.create(),p={zone:'dorm',box:0,part:0},hist=Array.from({length:3},()=>Array(6).fill(0));
  const found=new Set();
  for(let i=0;i<50000;i++){
    s.search.boxes={};S.handle(s,'inspectBox',p,D);
    const b=S.box(s,'dorm',0);
    hist[0][b.book?.q??5]++;
    if(b.steps.length>2){
      hist[1][b.quality??5]++;hist[2][b.armorRank??5]++;
      b.contents.forEach(k=>found.add(k));
    }
  }
  for(const row of hist){
    const n=row.reduce((a,b)=>a+b);
    [20,15,10,5,2,48].forEach((rate,i)=>assert.ok(Math.abs(row[i]*100/n-rate)<.8,row.join(',')));
  }
  for(const k of [...G.slots,...D.weapons])assert.ok(found.has(k),k);
  assert.deepEqual(step(s,'inspectBox',p).search.boxes,s.search.boxes);
});
test('先开另一暗格不吞书，书桌首本穿心箭只学一次',()=>{
  let s=step(E.create(),'inspectBox',{zone:'dorm',box:2,part:0});
  S.box(s,'dorm',2).pocket={part:1,item:'cloth',exposed:false};
  s=pickup(s,2,1);
  assert.equal(s.life.bar[0],null);
  s=pickup(s,2,0);
  assert.deepEqual(s.life.books.bolt,[1,0,0,0,0]);assert.equal(s.life.bar[0],'bolt');
  assert.equal(E.apply(s,'pick',{zone:'dorm',box:2,part:0}).ok,false);
});
test('16 绿合成 1 红，四槽互换、替换和卸下',()=>{
  let s=E.create();
  for(let n=0;n<16;n++)L.learn(s,{id:'bolt',q:0});
  for(let i=0;i<4;i++)for(let n=0;n<8>>i;n++)s=step(s,'fuse',{id:'bolt',i});
  assert.deepEqual(s.life.books.bolt,[0,0,0,0,1]);
  assert.ok(!E.apply(s,'fuse',{id:'bolt',i:4}).ok);
  for(const id of Object.keys(L.skills))L.learn(s,{id,q:0});
  assert.deepEqual(s.life.bar,['bolt','wave','frost','blood']);
  for(const id of ['blood','rage','rage'])s=step(s,'bindSkill',{id,i:0});
  assert.deepEqual(s.life.bar,[null,'wave','frost','bolt']);
});
for(const id of Object.keys(L.skills))test('技能冷却期间不可重复施放并存档 / '+id,()=>{
  let s=fight();s.hp=50;s.energy=52;
  L.learn(s,{id,q:4});
  const m=L.move(s,id);
  assert.ok(!E.apply(s,'bindSkill',{id,i:1}).ok);
  s=step(s,'cast',{slot:0});
  assert.equal(s.life.cooldowns[id],m.cd);
  assert.ok(!E.apply(s,'cast',{slot:0}).ok);
  if(id==='wind')assert.equal(step(s,'dodge').hunt.immune,6000);
  else if(id==='aid')assert.equal(s.hp,100);
  else if(id==='breath')assert.equal(s.energy,98);
  else assert.equal(s.duel.hp,E.ENEMIES.boss.hp-m.value);
  if(id==='rage')assert.equal(s.hp,42);
  if(id==='blood')assert.equal(s.hp,70);
  if(id==='frost')assert.equal(s.lastClash.stun,1);
});
for(const rank of ['elite','boss'])test('击杀、逐格搜身、穿戴 / '+rank,t=>{
  let s=fight(rank);s.duel={turn:0,hp:10,ready:true};
  t.mock.method(Math,'random',()=>.01);
  L.learn(s,{id:'bolt',q:0});s=step(s,'cast',{slot:0});
  assert.equal(s.kills,1);assert.equal(s.threat,null);
  const b=s.search.bodies[0],q=rank==='boss'?4:2;
  assert.equal(b.rank,rank);assert.equal(b.steps.length,rank==='boss'?6:4);
  assert.deepEqual([b.book.q,b.quality,b.armorRank],[q,q,q]);
  for(let i=0;i<b.steps.length;i++)s=pickup(s,b.id,i);
  assert.equal(L.level(s,b.book.id),q);
  const [weapon,item]=b.contents;
  assert.equal(D.nextGear(s,'bag',weapon).durability,G.tiers[q].max);
  s=step(s,'armor',{item,job:'wear',store:'bag'});
  assert.equal(s.armorQuality[item],q);
  assert.equal(G.absorb(s,20,true),20-G.armor[item].bite-Math.floor(q/2));
  s=step(s,'armor',{item,job:'remove',store:'bag'});
  assert.deepEqual(D.nextGear(s,'bag',item),{quality:q,durability:90+q});
});
test('林默委托、炖汤、交付及防重复领奖',()=>{
  let s=step(E.create(),'acceptJob');
  assert.ok(!E.apply(s,'deliverJob').ok);
  s.fish=1;s=step(s,'cook_broth');assert.equal(s.bag.soup,2);
  s=step(s,'deliverJob');assert.equal(s.bag.soup,1);assert.equal(s.seed,3);
  assert.ok(!E.apply(s,'deliverJob').ok);
});
test('天台三床独立成熟，阿岚留下增产，离开分支持久化',()=>{
  let s=gate('roof');s.bag.seed=3;s.bag.water=3;
  const gone=step(s,'sendAway');
  assert.equal(L.person(gone),null);assert.ok(!E.apply(gone,'acceptJob').ok);
  s=step(s,'acceptJob');
  for(let i=0;i<3;i++)s=step(s,'sow'+i);
  assert.ok(!E.apply(s,'reap0').ok);
  s.hour+=8;
  s=step(s,'reap0');s=step(s,'deliverJob');s=step(s,'reap1');
  assert.equal(s.bag.greens,5);assert.equal(s.life.stories.roof,'done');
  assert.ok(!E.apply(s,'reap1').ok);
});
test('可多次抛竿，命中多获 2 条，体力不足则拒绝',()=>{
  let s=gate('pier');s.energy=12;
  assert.ok(!E.apply(s,'site').ok);
  s=step(s,'site',{float:.5});assert.equal(s.bag.fish,4);
  s=step(s,'site',{float:0});assert.equal(s.bag.fish,6);
  assert.equal(s.energy,0);assert.ok(!E.apply(s,'site',{float:.5}).ok);
});
test('第 2 天宿舍以外所有主场景和内室均可刷新首领',t=>{
  t.mock.method(Math,'random',()=>.01);
  const s=E.create({power:'gate'});s.day=2;s.trips=3;assert.equal(s.threat,null);
  for(const z of D.layout.slice(1)){
    const v=step(s,'power',z);assert.equal(v.threat,'boss',z);
    for(const [id,r] of Object.entries(F.rooms))if(r.parent===z){
      const u=step(v,'enterRoom',id);
      assert.equal(u.threat,'boss',id);assert.equal(u.life.rolls[id],'boss');
    }
  }
});
test('外观、旧档默认值及损坏数据',()=>{
  const s=E.create({appearance:{skin:2,hair:4,coat:1,shoes:2}});
  assert.deepEqual(load(s),s);s.appearance.hair=99;assert.equal(load(s),null);
  delete s.appearance;delete s.life;assert.deepEqual(load(s).life,L.fresh());
});
test('58 个场景的家具、门和人物都在可走地面附近，四边等距判断',()=>{
  const fs=require('node:fs'),vm=require('node:vm'),window={DormEngine:E};
  for(const file of ['art','campus'])vm.runInNewContext(fs.readFileSync(require.resolve('../'+file),'utf8'),{window});
  const {spots,distance}=window.Campus;
  let count=0;
  for(const z of Object.keys(S.catalog)){
    const s=E.create(),room=F.rooms[z];
    s.zone=room?.parent||z;s.location=s.zone==='dorm'?'dorm':'corridor';s.room='403';
    if(room)s.search.inside=z;
    const scene={scene:s.zone,interior:room?z:'',passable:window.DormArt.Scene.prototype.passable};
    const cells=[];
    for(let x=40;x<600;x+=8)for(let y=136;y<340;y+=8)if(scene.passable(x,y))cells.push([x,y]);
    for(const p of spots(s)){
      assert.ok(cells.some(([x,y])=>distance(p.rect,x,y)<=53),z+' '+p.name);
      if(!p.id.startsWith('cache'))continue;
      count++;
      const [x,y,w,h]=p.rect;
      for(const d of [40,54])for(const [a,b] of [[x-d,y],[x+w+d,y],[x,y-d],[x,y+h+d]])assert.equal(distance(p.rect,a,b),d);
    }
  }
  assert.equal(count,174);
});
