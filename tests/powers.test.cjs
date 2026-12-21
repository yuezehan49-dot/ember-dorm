const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('../engine.js');
const create=power=>E.create({power});
function apply(s,id,payload){
  const r=require('./search-steps.cjs')(s,id,payload);
  assert.ok(r.ok,id+' '+r.reason);
  assert.deepEqual(E.hydrate(JSON.stringify(r.state)),r.state);
  return r.state;
}
const cast=(s,payload)=>apply(s,'power',payload);
const play=(s,...ids)=>ids.reduce((a,id)=>apply(a,id),s);
const refuse=(s,value)=>assert.equal(E.apply(s,'power',value).ok,false);
test('两批各三张且不重复，每批都可选择囤货',()=>{
  const draws=new Set();
  let seed=17;
  for(let n=0;n<100;n++){
    const hands=E.draft(()=>((seed=seed*16807%2147483647)/2147483647));
    assert.deepEqual(hands.flat().sort(),Object.keys(E.POWERS).sort());
    for(const h of hands){
      assert.equal(h.length,3);
      assert.ok(h.some(id=>['clone','farm','vault'].includes(id)));
      draws.add(h.join());
    }
  }
  assert.ok(draws.size>20);
});
for(const power of Object.keys(E.POWERS))test(power+' 开场可用，存档可读，不能重绑或伪造目标',()=>{
  const s=create(power);
  assert.deepEqual(E.hydrate(s),s);
  assert.ok(E.ability(s).options.length);
  assert.equal(E.apply(s,'bind','clone').ok,false);
  refuse(s,'__proto__');refuse(s,undefined);
  assert.equal(E.hydrate({...s,power:{id:power,day:2}}),null);
  assert.equal(E.hydrate({...s,power:{id:'broken',day:0}}),null);
});
test('旧档可在安全时觉醒，保留凭单',()=>{
  const s=play(E.create(),'awaken','tearTicket');
  const b=apply(E.hydrate(s),'bind','farm');
  assert.equal(b.food,4);assert.deepEqual(s.breakfast,b.breakfast);
  assert.equal(E.apply(apply(s,'depart'),'bind','gate').ok,false);
  assert.equal(E.ability(E.preview(false)),null);
});
test('隔空收仓不会在原地重复出货，搜完仍可打捞',()=>{
  let s=cast(create('vault'),'canteen');
  assert.deepEqual([s.food,s.water,s.hour],[7,5,8]);refuse(s,'roof');
  s=play(s,'depart','stairs','go_yard','go_canteen','dodge','breakAway');
  assert.equal(E.apply(s,'gather').ok,false);
  s.day++;refuse(s,'canteen');
  for(const zone of Object.keys(E.AREAS).filter(k=>E.AREAS[k].loot&&k!=='canteen')){
    s=cast(s,zone);s.day++;
  }
  assert.equal(s.bag.food,0);assert.equal(cast(s,'water').water,s.water+1);
});
test('复刻使用所在位置的库存，封顶五件',()=>{
  let s=create('clone');s.food=8;
  s=cast(s,'food');assert.equal(s.food,13);refuse(s,'water');
  s=play(s,'sleep','depart','stairs');refuse(s,'food');
  s=cast(apply(s,'searchAll'),'scrap');assert.equal(s.bag.scrap,4);
  const back=apply(s,'return');assert.deepEqual([back.scrap,back.bag.scrap],[3,4]);
});
test('随身农场跨夜恢复且仅保留三茬，背包可带回',()=>{
  let s=cast(create('farm'),'pick');refuse(s,'pick');assert.equal(s.food,5);
  s=play(s,'sleep','depart');s=cast(s,'pick');assert.equal(s.bag.food,2);
  s.day+=4;s=cast(s,'pick');assert.equal(s.bag.water,8);
  const back=apply(s,'return');assert.deepEqual([back.food,back.bag.food],[5,8]);
});
test('任意门可以进入未解锁区域，允许背包随行逃离追击',t=>{
  let s=cast(create('gate'),'library');
  assert.equal(s.threat,'runner');assert.ok(s.visited.includes('library'));refuse(s,'hall');
  s=play(s,'dodge','breakAway','searchAll','go_canteen','engage');s.day++;
  t.mock.method(Math,'random',()=>.95);
  s=cast(s,'clinic');assert.equal(s.threat,null);assert.equal(s.duel,undefined);
  assert.equal(s.bag.scrap,2);assert.equal(s.trips,1);
  assert.equal(apply(s,'return').returns,1);
});
test('隐身取消已经开始的战斗，跨地图持续至午夜',t=>{
  let s=cast(play(create('hush'),'depart','engage'),'hide');
  assert.equal(s.threat,null);assert.equal(s.duel,undefined);
  s=play(s,'stairs','go_yard','go_library','searchAll','go_canteen','searchAll');
  assert.equal(s.bag.food,5);assert.ok(E.cloaked(s));
  s.hour=23.5;s=apply(s,'wait');assert.ok(!E.cloaked(s));
  assert.equal(s.threat,'walker');
  t.mock.method(Math,'random',()=>.6);
  assert.equal(apply(s,'go_library').threat,'runner');
});
test('回档截断致死行动，恢复先前物资、时间和位置，第二次死亡结算',()=>{
  const point=play(create('rewind'),'depart','stairs','searchAll');
  let s=cast(point,'mark');s=play(s,'go_yard','go_library');refuse(s,'mark');
  s.hp=1;
  const result=E.apply(E.hydrate(s),'impact');
  assert.ok(result.reborn);s=result.state;
  for(const key of ['day','hour','hp','bag','taken','visited','zone'])assert.deepEqual(s[key],point[key]);
  assert.match(s.notice,/回档/);refuse(s,'mark');assert.deepEqual(E.hydrate(s),s);
  s=play(s,'go_yard','go_library');s.hp=1;
  assert.ok(apply(s,'impact').dead);
});
test('跨午夜回到 23 点，免巡逻区不会改变回溯时间或嵌套历史',()=>{
  let s=create('rewind');
  for(let i=0;i<30;i++)s=cast(s,'mark');
  assert.equal(s.power.refuge,'dorm');s.hour=23;s=apply(s,'wait');
  assert.equal(s.power.history[0].power,undefined);
  s.hp=1;s.door=1;
  const back=apply(s,'wait');
  assert.equal(back.hour,23);assert.equal(back.hp,100);assert.equal(back.food,3);
  s.power.history[0].power={id:'gate',day:0};assert.equal(E.hydrate(s),null);
});
test('金手指不能跳过周禾的对话或覆盖预领',()=>{
  let s=play(create('gate'),'awaken','sealTicket','depart','dodge','breakAway','careful');
  refuse(s,'roof');s=cast(apply(s,'presentTicket'),'roof');
  assert.ok(apply(s,'return').breakfast.home);
});
