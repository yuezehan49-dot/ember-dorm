const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine'),{S,D}=E;
const gym={zone:'gym',box:0,part:0};
function step(s,id,p){
  const result=E.apply(s,id,p);
  assert.ok(result.ok,id+' '+result.reason);
  const saved=E.hydrate(JSON.stringify(result.state));
  assert.deepEqual(saved,result.state,'load after '+id);
  return saved;
}
function browse(){
  return step(step(E.create({power:'gate'}),'power','gym'),'inspectBox',gym);
}
function collect(s,p=gym){
  const home=p.remote||p.zone==='dorm';
  for(let n=0;n<36;n++){
    const part=S.nextPart(s,p.zone,p.box,home,D);
    if(part<0||s.threat||s.dead)return s;
    const stage=S.box(s,p.zone,p.box).steps[part];
    s=step(s,['unseal','uncover','pick'][stage],{...p,part});
  }
  assert.fail('搜集未停下');
}
for(const [roll,size] of [[.1,2],[.4,4],[.75,6],[.97,9]]){
  test(size+' 格开柜、暂停、读档和继续搜集，只结算本柜一次',t=>{
    t.mock.method(Math,'random',()=>roll);
    let s=browse();
    const box=s.search.boxes.gym_0;
    assert.equal(box.steps.length,size);
    assert.equal(s.hour,8);
    s=step(s,'unseal',{...gym,part:size-1});
    assert.equal(s.hour,8.5);
    const partial=structuredClone(s.search);
    s=step(s,'inspectBox',gym);
    assert.deepEqual(s.search,partial);
    s=collect(s);
    assert.equal(s.hour,8.5);
    assert.ok(S.empty(s.search.boxes.gym_0));
    assert.equal(s.search.boxes.gym_0.day,3);
    assert.equal(S.count(s,'gym'),1);
    assert.equal(Object.values(s.bag).reduce((a,b)=>a+b,0),size+Number(!!box.pocket)+Number(box.extra!==undefined));
    assert.deepEqual(collect(s),s);
    assert.ok(!E.apply(s,'pick',gym).ok);
    assert.ok(!E.apply(s,'unseal',{...gym,part:size}).ok);
  });
}
test('快搜触发追击时停在开柜，不能偷取物资',()=>{
  const s=browse();s.noise=35;
  const next=collect(s,{...gym,fast:true});
  assert.ok(next.threat);
  assert.equal(next.noise,67);
  assert.equal(next.hour,s.hour);
  assert.equal(next.search.boxes.gym_0.steps[0],1);
  assert.deepEqual(next.bag,s.bag);
  assert.equal(E.apply(next,'uncover',gym).ok,false);
});
test('满包跳过拿不走的武器，继续叠放，卸货后可返回取走',t=>{
  const rolls=[.8,.3,.5,.8,.6,0,0,0];
  t.mock.method(Math,'random',()=>rolls.shift()??.9);
  let s=browse();
  assert.equal(s.search.boxes.gym_0.contents[0],'bat');
  D.add(s.bag,{rice:1,greens:1,wood:1,cloth:1,tape:1,coffee:1,can:1,wire:1});
  s=collect(s);
  assert.deepEqual(s.search.boxes.gym_0.steps,[3,3,2,3,3,3]);
  assert.ok(s.bag.cloth>1);
  assert.equal(s.bag.bat,undefined);
  assert.equal(E.apply(s,'depositAll').ok,false);
  s=step(s,'return');assert.ok(s.bag.cloth);
  s=step(s,'depositAll');
  s=step(s,'depart');s=step(s,'stairs');s=step(s,'go_market');s=step(s,'go_gym');
  s=collect(s);assert.equal(s.bag.bat,1);
  s=step(s,'equipLoot',{item:'bat',store:'bag'});
  assert.equal(s.weapon,'bat');assert.equal(s.bag.bat,0);assert.ok(s.equipped);
});
test('隔空搜集、现场共享同一份掉落，不影响相邻柜',t=>{
  t.mock.method(Math,'random',()=>.92);
  const p={zone:'stairs',box:1,part:0,remote:true};
  let s=step(E.create({power:'vault'}),'power','stairs');
  s=step(s,'inspectBox',p);
  s=collect(s,p);
  assert.equal(s.hour,8);
  assert.ok(s.wire);assert.equal(s.bag.wire,undefined);
  assert.equal(S.count(s,'stairs'),1);
  s=step(step(s,'depart'),'stairs');
  assert.equal(E.apply(s,'pick',{...p,remote:false}).ok,false);
});
test('先分批后全部入库，保留手持武器、换下武器状态和总数',()=>{
  let s=step(E.create(),'equip');
  s.durability=38;s.upgraded=true;
  D.add(s.bag,{knife:1,coffee:4,food:2});
  const use=(item,store)=>({item,store});
  s=step(s,'equipLoot',use('knife','bag'));
  assert.equal(s.weapon,'knife');assert.equal(s.durability,100);assert.ok(!s.upgraded);
  s=step(s,'unpack','coffee');assert.equal(s.bag.coffee,3);
  const counts=D.keys.map(k=>(s[k]||0)+(s.bag[k]||0));
  s=step(s,'depositAll');
  assert.equal(s.hour,8.5);assert.equal(s.weapon,'knife');assert.ok(s.equipped);
  assert.deepEqual(D.keys.map(k=>s[k]||0),counts);
  assert.ok(!D.slots(s,'bag').some(Boolean));
  assert.equal(E.apply(s,'depositAll').ok,false);
  s=step(s,'pack','pipe');
  s=step(s,'equipLoot',use('pipe','bag'));
  assert.equal(s.durability,38);assert.ok(s.upgraded);assert.equal(s.bag.knife,1);
});
test('满包换装和入库失败时原数据保持不变',()=>{
  const s=step(E.create(),'equip');
  D.add(s.bag,{knife:2,cloth:2,wood:1,wire:1,filter:1,tape:1,rice:1,coffee:3});
  s.coffee=Number.MAX_SAFE_INTEGER;
  const before=structuredClone(s);
  for(const [id,p] of [['equipLoot',{item:'knife',store:'bag'}],['depositAll'],['equipLoot',{item:'food',store:'bag'}]]){
    const r=E.apply(s,id,p);assert.ok(!r.ok);assert.deepEqual(r.state,before);assert.deepEqual(s,before);
  }
});
test('旧双格柜沿用原进度，异常掉落及武器存档不生效',()=>{
  const s=browse();
  s.search.boxes.gym_0={steps:[3,2],day:0};
  assert.deepEqual(step(s,'inspectBox',gym),s);
  assert.equal(collect(s).bag.coffee,1);
  for(const contents of [['bat'],['bat','bat'],['coin','tape']]){
    s.search.boxes.gym_0={steps:[0,0,0,0],contents,day:0};
    assert.equal(E.hydrate(s),null);
  }
  const old=E.create();
  old.base.gear={home:{},bag:{bat:[{durability:65,upgraded:false}]}};
  assert.equal(E.hydrate(old),null);
});
