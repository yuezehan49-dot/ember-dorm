const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('../engine.js'),{D}=E;
function step(s,id,p){
  const r=E.apply(s,id,p);
  assert.ok(r.ok,id+' '+r.reason);
  const loaded=E.hydrate(JSON.stringify(r.state));
  assert.deepEqual(loaded,r.state,'读档 '+id);
  return loaded;
}
function deny(s,id,p){
  const before=structuredClone(s),r=E.apply(s,id,p);
  assert.ok(!r.ok);
  assert.deepEqual(r.state,before);
  assert.deepEqual(s,before);
}
const work=(s,job,target='hand')=>step(s,'service',{job,target});
test('10 份存 6 留 4，取出 4，数量、位置、时间与体力正确',()=>{
  let s=E.create();s.bag.food=10;s.food=0;
  s=step(s,'unpack',{item:'food',amount:6});
  assert.deepEqual([s.bag.food,s.food],[4,6]);
  const home=D.slots(s,'home').indexOf('food'),bag=D.slots(s,'bag').indexOf('food');
  for(const amount of [0,-1,1.5,7,NaN,'3',null,Infinity])deny(s,'pack',{item:'food',amount});
  deny(s,'unpack',{item:'food',amount:5});
  s=step(s,'pack',{item:'food',amount:4});
  assert.deepEqual([s.bag.food,s.food,s.hour,s.energy],[8,2,8,85]);
  assert.equal(D.slots(s,'home')[home],'food');assert.equal(D.slots(s,'bag')[bag],'food');
  s=step(s,'depositAll');assert.deepEqual([s.bag.food,s.food],[0,10]);
});
test('从一叠备用武器中只维修选中那把，换装保留两项改造和原武器状态',()=>{
  let s=step(E.create(),'equip');s.durability=42;s.bag.bat=3;s.tape=2;s.cloth=2;
  s.base.gear={bag:{bat:[{durability:60,upgraded:false},{durability:0,upgraded:true}]},home:{}};
  const target='bag-bat-1';
  s=work(s,'repair',target);
  assert.deepEqual(s.base.gear.bag.bat,[{durability:60,upgraded:false},{durability:100,upgraded:true}]);
  assert.equal(s.weapon,'pipe');assert.equal(s.durability,42);
  s=work(s,'grip',target);
  for(const job of ['upgrade','grip','repair'])deny(s,'service',{target,job});
  assert.deepEqual([s.scrap,s.cloth,s.tape,s.hour,s.energy],[2,1,1,10.5,76]);
  deny(s,'equipLoot',{store:'bag',item:'bat',target:'home-bat-1'});
  s=step(s,'equipLoot',{store:'bag',item:'bat',target});
  assert.deepEqual([s.weapon,s.durability,s.upgraded,s.grip,s.bag.bat],['bat',100,true,true,2]);
  assert.equal(s.base.gear.bag.pipe[0].durability,42);
  s=step(s,'equipLoot',{store:'bag',item:'pipe'});
  assert.equal(s.durability,42);assert.ok(!s.grip);
  s=step(s,'depositAll');
  assert.equal(s.bat,3);assert.ok(s.base.gear.home.bat.some(v=>v.grip&&v.upgraded));
});
test('柜中同类新武器逐把改造，分批取出不复制强化或修复耐久',()=>{
  let s=E.create();s.knife=4;s.tape=2;s.cloth=2;
  s=work(s,'grip','home-knife-0');
  s=work(s,'upgrade','home-knife-1');
  assert.equal(s.knife,4);
  assert.equal(D.workshop(s).find(r=>r.target==='home-knife-2').count,2);
  s=step(s,'pack',{item:'knife',amount:3});
  assert.equal(s.knife,1);assert.equal(s.bag.knife,3);
  assert.deepEqual(s.base.gear.bag.knife,[{grip:true,upgraded:false,durability:100}]);
  assert.deepEqual(s.base.gear.home.knife,[{upgraded:true,durability:100}]);
  s=step(s,'equipLoot',{item:'knife',store:'bag',target:'bag-knife-0'});
  assert.ok(s.grip);assert.ok(!s.upgraded);
  s.scrap=2;s=step(s,'craft_bat');assert.ok(!s.grip);assert.ok(!s.upgraded);
});
test('缺少材料、错误目标、宿舍外、追击中都不能加工',()=>{
  const s=step(E.create(),'equip');s.scrap=0;s.cloth=0;s.tape=0;s.durability=0;
  for(const job of ['upgrade','grip','repair','free'])deny(s,'service',{target:'hand',job});
  s.scrap=5;
  deny(s,'service',{target:'home-pipe-0',job:'repair'});
  const hall=step(s,'depart');
  for(const away of [hall,step(hall,'stairs')])deny(away,'service',{job:'repair',target:'hand'});
  assert.equal(E.hydrate({...s,grip:'yes'}),null);
  s.bag.knife=1;s.base.gear={bag:{knife:[{durability:12,upgraded:false,grip:1}]},home:{}};
  assert.equal(E.hydrate(s),null);
});
for(const weapon of D.weapons)test(weapon+' 的加固和握柄作用于普攻、战技及旧战斗，修理保留改造',()=>{
  let s=step(E.create({weapon,character:'medic'}),'equip');
  s.tape=1;s.cloth=1;s.durability=33;
  s=work(work(work(s,'upgrade'),'grip'),'repair');
  assert.deepEqual([s.durability,s.upgraded,s.grip,s.scrap,s.energy],[100,true,true,0,69]);
  const w=E.WEAPONS[weapon],out=step(s,'depart');
  const hit=step(step(out,'engage'),'impact');
  assert.equal(hit.lastClash.damage,w.damage+4);
  assert.equal(out.energy-hit.energy,w.energy-2);
  const live=step(step(out,'technique'),'firstStrike',50);
  assert.equal(live.lastClash.damage,w.techDamage+4);
  assert.equal(out.energy-live.energy,w.techEnergy-2);
  const turn=step(out,'fight');turn.combat.distance=1;turn.combat.turn=2;
  const old=step(turn,'technique');
  assert.equal(old.energy,live.energy);
  assert.equal(old.combat.hp,live.duel.hp);
});
