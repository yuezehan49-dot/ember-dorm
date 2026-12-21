const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('../engine.js'),D=E.D;
const create=(power='hush')=>E.create({power});
function step(s,id,p){
  const r=require('./search-steps.cjs')(s,id,p);
  assert.equal(r.ok,true,id+' '+r.reason);
  assert.deepEqual(E.hydrate(JSON.stringify(r.state)),r.state,id);
  return r.state;
}
function deny(s,id,p){
  const old=JSON.stringify(s);
  assert.equal(E.apply(s,id,p).ok,false,id);
  assert.equal(JSON.stringify(s),old);
}
function trip(s,dest){
  for(const to of D.route(E.AREAS,s.zone,dest))s=step(s,s.zone==='dorm'?'depart':to==='stairs'?'stairs':'go_'+to);
  return s;
}
for(const id of Object.keys(D.sites))test('新场景可往返、搜集、参与活动并存档 · '+id,()=>{
  let s=trip(step(create(),'power','hide'),id);
  assert.equal(s.zone,id);assert.ok(s.visited.includes(id));
  s=step(s,'searchAll');deny(s,'gather');
  const act=D.activity(s);
  if(!D.fits(s,{...act.need,...act.gain})){
    deny(s,'site');
    s=trip(step(step(s,'return'),'depositAll'),id);
  }
  D.add(s.bag,act.need);
  s=step(s,'site',id==='pier'?{float:0}:undefined);deny(s,'site');
  const back=step(s,'return');
  for(const key of D.keys)assert.equal(back[key]||0,(s[key]||0));
  assert.equal(back.zone,'dorm');assert.deepEqual(back.bag,s.bag);
});
test('20 个地点都在路线图内，38 类物资均有来源和图标',()=>{
  assert.deepEqual([...D.layout].sort(),Object.keys(E.AREAS).sort());
  const found=new Set([...D.weapons,...Object.values(D.G.caches),...Object.values(E.AREAS).flatMap(v=>Object.keys(v.loot||{})),...Object.values(D.recipes).flatMap(v=>Object.keys(v[2])),...Object.values(D.sites).flatMap(v=>Object.keys(v[6]))]);
  assert.deepEqual([...found].sort(),D.keys.slice().sort());
  const window={District:D,DormEngine:E};
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../inventory.js'),'utf8'),{window});
  assert.equal(new Set(Object.values(window.Locker.icons)).size,38);
  const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}};},createLinearGradient(){return {addColorStop(){}};}},{get:(o,k)=>k in o?o[k]:()=>{}});
  window.DormArt={sprite(){},spots:{dorm:[],corridor:[{}]}};
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../campus.js'),'utf8'),{window});
  for(const zone of D.layout.slice(2)){
    const s={...create(),zone};window.Campus.draw(ctx,s,1500);
    for(const v of window.Campus.spots(s))assert.ok([v.x,v.y,v.tx,v.ty].every(Number.isFinite));
  }
});
test('旧档迁移与无效物品拦截',()=>{
  let s=create('gate');delete s.base;s.taken=['yard'];
  s=E.hydrate(s);assert.equal(s.base.refresh.yard,3);
  assert.equal(E.hydrate({...s,bag:{...s.bag,unknown:1}}),null);
  assert.equal(E.hydrate({...s,wood:-1}),null);
  for(const id of ['buy','pack','use','make','order','epilogue'])deny(s,id,'__proto__');
});
test('装包、拖动、卸货、使用及容量上限',()=>{
  let s=create();D.add(s,Object.fromEntries(D.keys.map(k=>[k,2])));
  for(const k of D.keys.slice(4,12))s=step(s,'pack',k);
  s=step(s,'pack','rice');deny(s,'pack','wire');
  s=step(s,'pack','food');
  s=step(s,'order',{store:'bag',from:'rice',to:'food'});
  assert.equal(s.base.order.bag[0],'food');assert.equal(s.base.order.bag[8],'rice');
  s=step(s,'unpack','food');assert.equal(s.bag.food,0);
  s=step(s,'make','pack');s=step(s,'pack','wire');
  assert.equal(D.limit(s),20);
  s=step(s,'depart');deny(s,'use',{item:'coffee',store:'bag'});deny(s,'make','tin');
  s=step(step(s,'dodge'),'breakAway');const hour=s.hour;
  s=step(s,'use',{item:'coffee',store:'bag'});
  assert.equal(s.hour,hour);assert.equal(s.energy,100);assert.equal(s.bag.coffee,0);
});
test('团购只扣一次，72 小时准时关单，菜箱净水和门架跨日生效',()=>{
  let s=step(step(create(),'buy',2),'buy',3);
  assert.equal(s.base.credit,10);deny(s,'buy',2);deny(s,'buy',4);
  D.add(s,{wood:1,tape:1});
  for(const id of ['planter','purifier','frame']){s=step(s,'make',id);deny(s,'make',id);}
  assert.equal(E.forecast(s).impact,20);
  s=step(s,'sleep');assert.deepEqual([s.food,s.water,s.door],[4,5,15]);
  s.day=4;s.hour=7.5;assert.equal(D.hours(s),.5);
  s=step(s,'wait');deny(s,'buy',0);
});
test('午夜恢复日常活动，两天后普通采集点刷新，隔空收仓也遵守时限',()=>{
  let s=step(create('vault'),'power','clinic');s=step(s,'sleep');deny(s,'power','clinic');
  s=step(s,'sleep');assert.equal(s.taken.includes('clinic'),false);
  s=step(s,'power','clinic');assert.equal(s.medicine,7);
  let a=trip(step(create(),'power','hide'),'pier');a=step(a,'site',{float:.51});
  assert.equal(a.bag.fish,4);a.hour=23.5;a=step(a,'wait');a=step(a,'site',{float:.05});assert.equal(a.bag.fish,6);
});
test('信号终端可解开并额外掉落，尾声只能选一次，可继续生活',()=>{
  let s=trip(step(create(),'power','hide'),'tower');D.add(s.bag,{wire:1,battery:1});
  s=step(s,'site',{moves:[1,3]});assert.equal(s.bag.kit,2);
  s=step(s,'return');deny(s,'epilogue','beacon');s.day=4;
  s=step(s,'epilogue','beacon');deny(s,'epilogue','beacon');s=step(s,'wait');assert.equal(s.dead,false);
  for(const name of ['neighbours','haven']){
    const a=create();a.day=4;a.base.help=2;a.base.built=['planter','purifier','frame'];
    assert.equal(step(a,'epilogue',name).base.ending,name);
  }
});
test('新物资和团购一起随重生点回退，不能复制进度',()=>{
  let s=create('rewind');s.hour=23;s=step(s,'wait');s=step(s,'buy',0);s.hp=1;s.door=1;
  s=step(s,'wait');assert.equal(s.food,3);assert.equal(s.base.credit,36);assert.deepEqual(s.base.bought,[]);
});
test('独立版不包含语音播放或语音资源',()=>{
  const file=require('node:fs').readFileSync(require.resolve('../余烬宿舍.html'),'utf8');
  assert.doesNotMatch(file,/DormVoices|speechSynthesis|\.speak\(|voices\.js/);
  assert.match(file,/createOscillator/);
});

test('往返搬运自己的物资不会虚增情报或搜寻次数',()=>{
  let s=step(create(),'pack','rice');
  s=step(step(s,'depart'),'return');
  assert.equal(s.rice,0);assert.equal(s.bag.rice,1);assert.equal(s.info,0);assert.equal(s.returns,0);
  s=step(step(s,'depart'),'stairs');s=step(step(s,'searchAll'),'return');
  assert.equal(s.info,1);assert.equal(s.returns,1);
});
test('在家过夜保留背包里的口粮，预报与实际一致',()=>{
  let s=create();s.hour=23.5;s.food=1;s=step(s,'pack','food');
  const f=E.forecast(s);s=step(s,'wait');assert.equal(f.food,1);assert.equal(s.bag.food,1);assert.equal(s.hp,f.hp);
});

test('整叠、单件、合并和空格定位，重读存档后格子不变',()=>{
  let s=create();
  const totals=()=>D.keys.map(k=>(s[k]||0)+(s.bag[k]||0));
  const start=totals(),hour=s.hour;
  s=step(s,'pack',{item:'water',amount:4,index:11});
  assert.deepEqual([s.water,s.bag.water,D.slots(s,'bag')[11]],[0,4,'water']);
  s=step(s,'unpack',{item:'water',amount:1,index:18});
  assert.deepEqual([s.water,s.bag.water,D.slots(s,'home')[18]],[1,3,'water']);
  s=step(s,'unpack',{item:'water',amount:3,index:0});
  assert.equal(D.slots(s,'home')[18],'water');
  assert.equal(D.slots(s,'home')[0],'food');
  assert.deepEqual([s.water,s.bag.water],[4,0]);
  s=step(s,'order',{store:'home',from:'water',index:19});
  assert.equal(D.slots(s,'home')[19],'water');
  assert.equal(D.slots(s,'home')[18],null);
  s=step(s,'order',{store:'home',from:'food',index:19});
  assert.equal(D.slots(s,'home')[19],'food');
  assert.deepEqual(totals(),start);assert.equal(s.hour,hour);
});
test('满材料格可合并、可取基础补给，超量和非法位置不会扣物品',()=>{
  let s=create();
  D.add(s,Object.fromEntries(D.keys.map(k=>[k,6])));
  for(const k of D.keys.slice(4,12))s=step(s,'pack',k);
  deny(s,'pack',{item:'wire',amount:3,index:9});
  s=step(s,'pack',{item:'rice',amount:4,index:8});
  assert.equal(s.bag.rice,5);
  s=step(s,'pack',{item:'food',amount:2,index:10});
  assert.equal(s.bag.food,2);
  for(const amount of [0,-1,1.1,13,'1',Infinity])deny(s,'pack',{item:'water',amount});
  for(const index of [12,-1,null,1.7,'3'])deny(s,'pack',{item:'food',amount:1,index});
  deny(s,'unpack',{item:'food',amount:3});deny(s,'pack',{item:'__proto__',amount:1});
  s=step(s,'make','pack');
  s=step(s,'pack',{item:'wire',amount:2,index:19});
  assert.equal(D.slots(s,'bag')[19],'wire');
  s=step(s,'depart');
  deny(s,'unpack',{item:'wire',amount:2,index:3});
  deny(s,'pack',{item:'water',amount:2,index:4});
});
test('携带入场物品经战斗撤离和再次正常回宿舍均不搬运或重复记功',()=>{
  let s=step(step(E.create(),'equip'),'pack',{item:'water',amount:2,index:6});
  s=step(s,'depart');s.bag.food=2;
  const out=s;
  s=step(step(s,'fight'),'flee');
  assert.deepEqual(s.bag,out.bag);assert.equal(s.returns,1);
  assert.equal(s.water,out.water);assert.equal(s.food,out.food);
  const info=s.info;
  s=step(step(s,'depart'),'return');
  assert.deepEqual(s.bag,out.bag);assert.equal(s.returns,1);assert.equal(s.info,info);
  assert.equal(D.slots(s,'bag')[6],'water');
});
test('旧版顺序和空格兼容，拒绝同栏重复物品',()=>{
  const s=create();
  s.bag.water=2;s.bag.scrap=1;
  s.base.order.bag=[...D.keys].reverse();
  const old=E.hydrate(JSON.stringify(s));
  assert.deepEqual(D.slots(old,'bag').filter(Boolean).sort(),['scrap','water']);
  s.base.order.bag=['water',null,null,'water'];
  assert.equal(E.hydrate(s),null);
});
