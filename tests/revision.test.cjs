const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('../engine.js');
const Pursuit=require('../pursuit.js');
function step(s,id,payload){
  const r=E.apply(s,id,payload);
  assert.ok(r.ok,id+' '+r.reason);
  assert.deepEqual(E.hydrate(r.state),r.state);
  return r.state;
}
const play=(s,...ids)=>ids.reduce((a,id)=>step(a,id),s);
const outside=(weapon='pipe',character='engineer')=>play(E.create({weapon,character}),'equip','depart');

for(const weapon of Object.keys(E.WEAPONS))test(weapon+' 的战技在旧战斗和追击中使用相同结算',()=>{
  const s=step(outside(weapon),'switchRoom');
  const turn=step(s,'fight');turn.combat.distance=1;turn.combat.turn=2;
  const old=step(turn,'technique');
  const live=step(step(s,'technique'),'firstStrike',52);
  assert.equal(live.duel.hp,old.combat.hp);
  for(const key of ['durability','noise','energy'])assert.equal(live[key],old[key]);
  const w=E.WEAPONS[weapon];
  assert.equal(live.lastClash.damage,w.techDamage-(weapon==='knife'?0:4));
  assert.equal(live.lastClash.stun,w.stun);
  assert.equal(live.lastClash.knockback,w.knockback);
  assert.equal(E.apply(live,'technique').ok,false);
  assert.equal(E.apply(live,'firstStrike',30).ok,false);
  assert.ok(E.apply(step(live,'impact'),'technique').ok);
});
test('长柄在 80 像素触发先手，重复触发不会增加伤害',()=>{
  const s=step(outside('spear'),'engage'),z=new Pursuit(s);
  const a={x:z.x-81,y:z.y},range=E.liveMove(s).range;
  assert.equal(E.apply(s,'firstStrike',81).ok,false);
  assert.equal(z.step(0,a,()=>true,()=>[],true,range),undefined);
  a.x++;
  assert.equal(z.step(0,a,()=>true,()=>[],true,range),'firstStrike');
  const hit=step(s,'firstStrike',80);
  assert.equal(hit.hp,100);assert.equal(hit.duel.hp,42);assert.equal(E.liveMove(hit),null);
});
test('校队生推开消耗 4 体力、造成 6 点伤害并中断扑击',()=>{
  const s=outside('pipe','athlete'),z=new Pursuit(s);
  const a={x:z.x-40,y:z.y};
  z.phaseFor('rush',230);
  const armed=step(s,'push');
  assert.equal(z.step(10,a,()=>true,()=>[],true,E.liveMove(armed).range),'firstStrike');
  const result=step(armed,'firstStrike',40);
  assert.equal(result.duel.hp,56);assert.equal(result.energy,s.energy-4);
  z.recoilFrom(a,()=>true,result.lastClash);
  assert.ok(z.recoil>80 && z.duration>1240);
  assert.equal(E.apply(outside(),'push').ok,false);
});
test('护理生追击急救优先用随身绷带，同一轮不能连用',()=>{
  const s=outside('pipe','medic');s.hp=35;s.bag.medicine=1;
  const first=step(s,'fieldHeal');assert.equal(first.hp,59);
  assert.equal(first.bag.medicine,0);assert.equal(first.medicine,1);
  assert.equal(E.apply(first,'fieldHeal').ok,false);
  const second=play(first,'impact','fieldHeal');
  assert.equal(second.medicine,0);assert.equal(second.hp,67);
  assert.equal(E.apply(outside(),'fieldHeal').ok,false);
});
test('外出破门损失零件，随身和宿舍食水原样保留',()=>{
  for(const [food,water] of [[1,3],[2,0],[0,0]]){
    const s=outside();Object.assign(s,{support:2,door:1,hour:23.5,food,water});
    Object.assign(s.bag,{water:2,food:2});
    const loss=E.forecast(s).loss,after=step(s,'wait');
    assert.equal(after.hp,100);assert.equal(after.support,1);assert.equal(after.door,5);
    assert.deepEqual([after.food,after.water],[food,water]);assert.equal(loss,'scrap');
    if(loss)assert.equal(after[loss],s[loss]-1);
    assert.equal(after.bag.food+after.bag.water,4);
    assert.ok(after.log.some(l=>l.kind==='danger'&&l.text.includes('林默负伤')));
  }
});
test('背包进食和包扎不推进时间，追击中禁用，休息后才结算午夜',()=>{
  const s=outside();s.bag.food=2;s.bag.medicine=1;s.hp=30;s.energy=20;s.hour=23.5;s.door=90;
  for(const id of ['snack','bandage'])assert.equal(E.apply(s,id).ok,false);
  const d=step(s,'dodge');for(let i=0;i<42;i++)E.H.tick(d,50,6,true);
  const a=play(d,'lostContact','snack','bandage');
  assert.deepEqual([a.day,a.hour,a.hp,a.door],[1,23.5,62,90]);
  assert.equal(a.bag.food+a.bag.medicine,1);
  const next=step(a,'breathe');assert.deepEqual([next.day,next.hour,next.hp,next.door],[2,0,67,58]);
});
test('战技击退目标的奖励只发一次',()=>{
  const s=step(outside(),'technique');s.duel.hp=1;
  const end=step(s,'firstStrike',20);
  assert.equal(end.kills,1);assert.equal(end.bag.scrap,0);assert.equal(end.search.bodies.length,1);
  assert.equal(E.apply(end,'firstStrike',20).ok,false);
});
