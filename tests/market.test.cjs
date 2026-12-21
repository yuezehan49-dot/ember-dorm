const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine'),{D}=E,{G}=D;
function step(s,id,p){
  const next=E.apply(s,id,p);
  assert.ok(next.ok,id+' '+next.reason);
  const restored=E.hydrate(JSON.stringify(next.state));
  assert.deepEqual(restored,next.state);
  return restored;
}
function reject(s,id,p){
  const before=JSON.stringify(s);
  assert.equal(E.apply(s,id,p).ok,false,id);
  assert.equal(JSON.stringify(s),before);
}
const market=()=>{
  let s=step(E.create({power:'hush'}),'power','hide');
  for(const id of ['depart','stairs','go_market'])s=step(s,id);
  // Reproduce the fixed day-one catalog from v0.24 for compatibility checks.
  delete s.base.marketSeed;
  s.position={zone:'market',room:'',x:263,y:214,dir:'left'};
  return s;
};
function trade(s,mode,item,amount=1,match=()=>true){
  const row=D.marketRows(s,mode).find(r=>r.item===item&&match(r));
  assert.ok(row,item);
  return {mode,amount,token:row.token};
}
test('衣橱只改变选中的部位，保留防具、角色、时间与装备品质',()=>{
  let s=E.create({character:'medic',appearance:{hair:2}});
  D.receive(s,false,'axe',1,4);D.receive(s,false,'vest',1,3);
  s=step(s,'equipLoot',{item:'axe',store:'bag'});
  s=step(s,'armor',{item:'vest',store:'bag',job:'wear'});
  const before=G.defense(s,true);
  for(const part of ['coat','pants','tint','shoes','eyes']){
    s=step(s,'dress',{part,value:2});assert.equal(s.appearance[part],2);
  }
  assert.equal(s.appearance.hair,2);assert.equal(s.character,'medic');assert.equal(s.quality,4);
  assert.equal(G.defense(s,true),before);assert.equal(s.hour,8);
  for(const p of [{part:'hair',value:1},{part:'tint',value:-1},{part:'coat',value:6}])reject(s,'dress',p);
});
test('同类防具指定穿戴，保留其余件、旧件品质与耐久',()=>{
  let s=market();
  for(const q of [4,1,0])D.receive(s,false,'helmet',1,q);
  const wear=q=>{const row=D.recycleRows(s,'bag','helmet').find(r=>(r.gear.quality||0)===q);
    s=step(s,'armor',{item:'helmet',job:'wear',store:'bag',token:row.token});};
  wear(1);assert.equal(s.armorQuality.helmet,1);s.armor.helmet=43;
  wear(0);assert.equal(s.armorQuality.helmet,undefined);wear(4);
  assert.equal(s.armorQuality.helmet,4);assert.equal(s.bag.helmet,2);
  assert.equal(D.recycleRows(s,'bag','helmet').find(r=>r.gear.quality===1).gear.durability,43);
  reject(s,'armor',{item:'helmet',job:'wear',store:'bag',token:'过期'});
});
for(const item of D.weapons)test('制作入柜与换装 / '+item,()=>{
  for(const side of ['home','bag','both']){
    let s=E.create();
    const need=D.forge[item];
    for(const [i,[k,n]] of Object.entries(need).entries()){
      s[k]=side==='home'?n:side==='bag'?0:i?0:1;s.bag[k]=n-s[k];
    }
    const bad=structuredClone(s),last=Object.keys(need).at(-1);bad[last]=bad.bag[last]=0;
    reject(bad,'make',item);
    s=step(s,'make',item);assert.equal(s[item],1);assert.equal(s.hour,9);
    for(const k of Object.keys(need))assert.equal(D.total(s,k),0);
    s=step(s,'equipLoot',{store:'home',item});assert.equal(s.weapon,item);assert.equal(s.durability,100);
  }
});
test('商人和团购共用旧余额，批量买卖不推进时间，重复与越权请求失败',()=>{
  let s=market();s.base.credit=29;
  const buy=trade(s,'buy','wood',2),hour=s.hour;
  for(const amount of [-1,0,1.5,4,NaN])reject(s,'trade',{...buy,amount});
  for(const other of [{...s,position:undefined},{...s,position:{...s.position,x:430}},E.create(),step(s,'enterRoom','market1')])reject(other,'trade',buy);
  s=step(s,'trade',buy);assert.equal(s.bag.wood,2);assert.equal(s.base.credit,21);reject(s,'trade',buy);
  const sell=trade(s,'sell','wood',2);
  s=step(s,'trade',sell);assert.equal(s.bag.wood,0);assert.equal(s.base.credit,25);assert.equal(s.hour,hour);
  reject(s,'trade',sell);s=step(s,'return');s=step(s,'buy',0);assert.equal(s.base.credit,17);
});
test('商人资金、满包、战斗限制与每日商品刷新',()=>{
  const s=market(),p=trade(s,'buy','pipe');
  reject({...s,base:{...s.base,credit:0}},'trade',p);
  reject({...s,threat:'walker'},'trade',p);
  const full=structuredClone(s);
  for(const k of ['rice','fish','coffee','seed','can','cloth','wire','battery'])full.bag[k]=1;
  reject(full,'trade',p);
  const a=step(s,'trade',p);assert.equal(D.nextGear(a,'bag','pipe').quality,1);
  assert.equal(a.base.credit,s.base.credit-24);
  reject(a,'trade',p);a.hour=23.5;
  const b=step(a,'wait');assert.equal(b.day,2);assert.ok(!b.base.trade);
  assert.deepEqual(D.marketRows(b,'buy').filter(r=>r.category==='weapon').map(r=>r.left),[1,1,1,1]);reject(b,'trade',p);
  assert.equal(E.hydrate({...a,base:{...a.base,trade:{pipe:2}}}),null);
});
test('交易只取选中的随身件，保护已装备、委托与仓库物品',()=>{
  let s=market();s.cloth=1;s.bag.cloth=3;s.life.stories.clinic='accepted';
  const sell=trade(s,'sell','cloth',2);
  reject(s,'trade',{...sell,amount:3});
  s=step(s,'trade',sell);assert.equal(s.bag.cloth,1);assert.equal(s.cloth,1);
  D.receive(s,false,'axe',1,4);D.receive(s,false,'axe',1,2);D.receive(s,false,'axe',1,1);
  s=step(s,'equipLoot',{item:'axe',store:'bag'});
  assert.equal(s.quality,4);
  const axe=trade(s,'sell','axe',1,r=>r.quality===1);
  s=step(s,'trade',axe);assert.equal(s.quality,4);assert.equal(s.bag.axe,1);
  assert.equal(D.nextGear(s,'bag','axe').quality,2);reject(s,'trade',axe);
  assert.ok(D.marketRows(s,'sell').every(r=>Number.isInteger(r.price)));
});
test('售出武器后列表切换至防具，仍能检查品质、耐久和售价并确认',()=>{
  const s=market(),window={District:D,DormEngine:E},fields={};
  const panel={querySelectorAll:()=>[],querySelector:key=>fields[key]??={valueAsNumber:1}};
  fields['.offers']={children:[{offsetTop:0}]};
  const document={getElementById:()=>panel};
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../inventory.js'),'utf8'),{window,document});
  D.receive(s,false,'axe',1,3);D.receive(s,false,'vest',1,2);
  const a=step(s,'trade',trade(s,'sell','axe'));
  let html,buttons,payload;
  window.Locker.show(a,(_,body,actions)=>{html=body;buttons=actions;},(_,p)=>payload=p,null,'trade',{mode:'sell',i:0});
  assert.match(html,/防护背心/);assert.match(html,/优秀/);assert.match(html,/耐久 100/);
  fields['[data-commit]'].onclick();
  assert.match(html,/可得 15 金币/);assert.equal(payload,undefined);
  buttons[1].run();
  const b=step(a,'trade',payload);
  assert.equal(b.bag.vest,0);assert.equal(b.base.credit,a.base.credit+15);
});

const job=(s,id,op='accept')=>({mode:'contract',id,op,day:s.day});
const accept=(s,id)=>step(s,'trade',job(s,id));
const claim=(s,id)=>step(s,'trade',job(s,id,'claim'));
function kill(s,rank){
  s.threat=rank;E.H.begin(s,E.ENEMIES);
  s.duel={turn:0,hp:1,ready:true};
  if(!s.life.bar[0])E.L.learn(s,{id:'bolt',q:0});
  s.life.cooldowns.bolt=0;
  return step(s,'cast',{slot:0,point:{x:320,y:220}});
}
for(const [kind,p,min,max] of [['box',.22,1,3],['walker',.35,2,4],['elite',.75,6,10],['boss',.95,15,24]]){
  test('金币概率边界、上下限、翻出到账、读档不重发 / '+kind,t=>{
    let s=market();
    const value=s.base.credit;
    if(kind==='box')s=step(s,'inspectBox',{zone:s.zone,box:0,part:0});
    else s=kill(s,kind);
    const box=kind==='box'?0:'body1',q={zone:s.zone,box,part:0};
    const get=a=>E.S.box(a,q.zone,box);
    assert.equal(s.base.credit,value);
    const rolls=[];
    t.mock.method(Math,'random',()=>rolls.shift()??.99);
    rolls.push(p);
    let miss=step(s,'unseal',q);
    assert.equal(get(miss).coins,undefined);
    miss=step(miss,'uncover',q);assert.equal(miss.base.credit,value);
    for(const [roll,n] of [[0,min],[.999,max]]){
      rolls.push(p-.00001,0,roll);
      let a=step(s,'unseal',q);
      assert.equal(a.base.credit,value);
      assert.deepEqual(get(a).coins,{amount:n,part:0});
      a=step(a,'inspectBox',q);
      assert.equal(get(a).coins.amount,n);
      a=step(a,'uncover',q);
      assert.equal(a.base.credit,value+n);assert.equal(get(a).coins,undefined);
      reject(a,'uncover',q);
      a=step(a,'pick',q);
      const other={...q,part:1};
      rolls.push(0,0,0);
      a=step(step(a,'unseal',other),'uncover',other);
      rolls.length=0;
      assert.equal(a.base.credit,value+n);
    }
  });
}
test('商人交货合计两处、预留、只扣所需，库存不足和重复交付无损',()=>{
  for(const bag of [0,1,2,3]){
    let s=market();s.wire=2-Math.min(bag,2);s.bag.wire=bag;
    reject({...s,position:undefined},'trade',job(s,'power'));
    reject(s,'trade',job(s,'power','claim'));
    s=accept(s,'power');
    reject(s,'trade',job(s,'power'));
    reject(s,'trade',job(s,'power','claim'));
    if(bag)assert.equal(D.marketRows(s,'sell').find(v=>v.item==='wire').max,Math.max(0,bag-2));
    if(bag===0)s.battery=1;else s.bag.battery=1;
    const before=s.hour;
    s=claim(s,'power');
    assert.equal(s.hour,before);assert.equal(s.base.credit,52);
    assert.equal(s.wire,0);assert.equal(s.bag.wire,Math.max(0,bag-2));
    assert.equal(D.total(s,'battery'),0);
    reject(s,'trade',job(s,'power','claim'));reject(s,'trade',job(s,'power'));
  }
});
test('接单后清剿两次再领奖，尸体不算现场盘点，重复翻找不重复计数',t=>{
  let s=kill(market(),'walker');
  s=accept(accept(s,'clear'),'scout');
  s=kill(s,'elite');reject(s,'trade',job(s,'clear','claim'));
  s=kill(s,'boss');assert.equal(s.base.credit,36);
  s=claim(s,'clear');assert.equal(s.base.credit,48);reject(s,'trade',job(s,'clear','claim'));
  t.mock.method(Math,'random',()=>.9);
  for(const box of ['body2',0,1,2]){
    for(const part of [0,1]){
      const p={zone:s.zone,box,part};
      s=step(step(s,'unseal',p),'uncover',p);
      assert.equal(s.base.contracts.scout,box==='body2'?0:box+1);
    }
  }
  s=claim(s,'scout');assert.equal(s.base.credit,56);reject(s,'trade',job(s,'scout','claim'));
});
test('次日只刷新已结清委托，拒绝过期请求、远程领奖及非法进度',()=>{
  let s=accept(accept(market(),'clear'),'power');
  s=kill(s,'walker');s.wire=2;s.battery=1;
  const old=job(s,'power');
  s=claim(s,'power');s.hour=23.5;
  s=step(s,'wait');
  assert.equal(s.day,2);assert.deepEqual(s.base.contracts,{clear:1});
  s.threat=null;E.H.reset(s);delete s.duel;
  reject(s,'trade',old);
  const next=D.contractRows(s).find(v=>!v.active&&!v.paid);
  s=accept(s,next.id);assert.equal(s.base.contracts[next.id],0);
  s=kill(s,'walker');
  reject({...s,position:{...s.position,x:480}},'trade',job(s,'clear','claim'));
  s=claim(s,'clear');assert.equal(s.base.credit,64);
  for(const contracts of [[],null,{clear:3},{scout:-1},{power:1},{dummy:0},{power:'done'}])
    assert.equal(E.hydrate({...s,base:{...s.base,contracts}}),null);
});
test('满包可得金币，暗格不重发，失效金币记录被拒绝',t=>{
  t.mock.method(Math,'random',()=>0);
  let s=accept(market(),'scout');
  D.add(s.bag,{rice:1,greens:1,wood:1,cloth:1,tape:1,coffee:1,can:1,wire:1});
  const p={zone:s.zone,box:0,part:0};
  s=step(s,'unseal',p);
  const b=s.search.boxes.market_0;
  b.pocket={part:0,item:'can',exposed:false};
  assert.equal(E.hydrate({...s,search:{...s.search,boxes:{market_0:{...b,coins:{amount:50,part:0}}}}}),null);
  const start=s.base.credit;
  s=step(s,'uncover',p);
  assert.equal(s.base.credit,start+1);
  s=step(s,'pick',p);s=step(s,'uncover',p);
  assert.equal(s.base.contracts.scout,1);assert.equal(s.base.credit,start+1);
});
test('隔空翻找和宿舍可以得币，不算外出盘点；清空补货后可重新判定',t=>{
  t.mock.method(Math,'random',()=>0);
  let s=step(E.create({power:'vault'}),'power','stairs');
  s.base.contracts={scout:0};
  for(const p of [{zone:'stairs',box:1,part:0,remote:true},{zone:'dorm',box:1,part:0}]){
    s=step(step(s,'unseal',p),'uncover',p);
    assert.equal(s.base.contracts.scout,0);
  }
  assert.equal(s.base.credit,38);
  for(let n=0;n<12;n++){
    const j=E.S.nextPart(s,'dorm',1,true,D);
    if(j<0)break;
    s=step(s,['unseal','uncover','pick'][s.search.boxes.dorm_1.steps[j]],{zone:'dorm',box:1,part:j});
  }
  assert.equal(s.base.credit,38);
  assert.equal(s.search.boxes.dorm_1.day,3);
  s.day=3;E.S.dawn(s);
  const p={zone:'dorm',box:1,part:0};
  s=step(step(s,'unseal',p),'uncover',p);
  assert.equal(s.base.credit,39);
});
test('三个槽分别保存旧档、翻找中和结清后状态，互不覆盖',t=>{
  const Saves=require('../saves'),m=new Map(),db={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
  const bank=()=>Saves.slots(()=>db,'test',E.hydrate);
  const old=market(),p={zone:'market',box:0,part:0};
  old.base.credit=7;old.wire=2;old.battery=1;
  t.mock.method(Math,'random',()=>.02);
  const mid=step(accept(old,'power'),'unseal',p);
  const last=claim(step(mid,'uncover',p),'power');
  const expected=[old,mid,last];
  const slots=bank();
  expected.forEach((s,i)=>assert.deepEqual(slots.write(i,s).state,s));
  const loaded=bank();
  for(const i of [2,0,1])assert.deepEqual(loaded.load(i).state,expected[i]);
  assert.equal(loaded.list[2].state.base.credit,24);
  assert.equal(loaded.list[0].state.base.credit,7);
});

function seeded(seed=318) {
  const s=market();s.base.marketSeed=seed;s.base.credit=400;return s;
}
test('每日货单包含五类商品，同档同天稳定，稀有度、价格和权重一致',()=>{
  const s=seeded(),counts=[0,0,0,0,0],prices={},names=new Set(),jobs=new Set();
  for(let i=0;i<10000;i++)counts[D.shopQuality(i/10000)]++;
  assert.deepEqual(counts,[4800,2800,1500,700,200]);
  let previous=[],lastStock='';
  for(let day=1;day<=100;day++){
    s.day=day;
    const rows=D.marketRows(s,'buy'),board=D.contractRows(s);
    assert.deepEqual(rows,D.marketRows(structuredClone(s),'buy'));
    assert.equal(new Set(rows.map(r=>r.item)).size,23);
    assert.deepEqual(['supply','weapon','armor','parts','books'].map(k=>rows.filter(r=>r.category===k).length),[8,4,3,4,4]);
    const stock=JSON.stringify(rows.map(v=>[v.item,v.quality]));
    assert.notEqual(stock,lastStock);lastStock=stock;
    for(const r of rows){
      names.add(r.item);
      if(['books','weapon','armor'].includes(r.category))(prices[r.category]??=[])[r.quality]=r.price;
    }
    assert.equal(board.length,4);
    for(const [i,r] of board.entries()){
      assert.equal(r.tier,i);assert.notEqual(r.id,previous[i]?.id);
      if(i)assert.ok(r.reward>board[i-1].reward);
      jobs.add(r.id);
    }
    previous=board;
  }
  assert.equal(jobs.size,16);
  assert.ok([...D.weapons,...G.slots,...Object.values(G.parts),...Object.keys(E.L.skills).map(id=>'book:'+id)].every(k=>names.has(k)));
  for(const p of Object.values(prices)){
    assert.equal(p.length,5);
    for(let i=1;i<5;i++)assert.ok(p[i]>p[i-1]);
  }
});
test('满包买书、技能自动学习、售罄、合成及跨天刷新',()=>{
  let s=seeded();
  for(const k of ['rice','fish','coffee','seed','can','cloth','wire','battery'])s.bag[k]=1;
  const r=D.marketRows(s,'buy').find(r=>r.book&&r.quality<4);
  E.L.learn(s,{id:r.book,q:r.quality});
  const buy=trade(s,'buy',r.item);
  const a=step(s,'trade',buy);
  assert.deepEqual(a.bag,s.bag);assert.equal(a.base.credit,s.base.credit-r.price);
  assert.equal(a.life.books[r.book][r.quality],2);
  assert.equal(D.marketRows(a,'buy').find(t=>t.item===r.item).left,0);reject(a,'trade',buy);
  const b=step(a,'fuse',{id:r.book,i:r.quality});
  assert.equal(E.L.level(b,r.book),r.quality+1);
  b.hour=23.5;
  const next=step(b,'wait');
  assert.equal(next.base.trade,undefined);reject(next,'trade',buy);
  assert.notDeepEqual(D.marketRows(b,'buy').map(v=>v.item),D.marketRows(next,'buy').map(v=>v.item));
});
test('高品质武器、防具、配件入包，购买后可穿戴且价格正确',()=>{
  let s=seeded();
  for(const type of ['weapon','armor','parts']){
    const r=D.marketRows(s,'buy').find(v=>v.category===type);
    const a=step(s,'trade',trade(s,'buy',r.item));
    assert.equal(a.base.credit,s.base.credit-r.price);assert.equal(a.bag[r.item],1);
    if(type==='weapon'){
      s=step(a,'equipLoot',{store:'bag',item:r.item});
      assert.equal(s.quality||0,r.quality);assert.equal(s.durability,G.tiers[r.quality].max);
    }else if(type==='armor'){
      s=step(a,'armor',{store:'bag',item:r.item,job:'wear'});assert.equal(s.armorQuality[r.item]||0,r.quality);
    }else s=a;
  }
});
test('斩首、搜身与新房间盘点只在对应事件推进，昨日接单可在新货单领奖',()=>{
  let s=seeded();
  s=accept(accept(s,'big'),'pockets');
  s=kill(s,'elite');
  assert.deepEqual(s.base.contracts,{big:0,pockets:0});
  for(const part of [0,1]){
    const p={zone:'market',box:'body1',part};
    s=step(step(s,'unseal',p),'uncover',p);
  }
  s=kill(s,'boss');assert.deepEqual(s.base.contracts,{big:1,pockets:1});
  s.hour=23.5;s=step(s,'wait');s.threat=null;E.H.reset(s);delete s.duel;
  const cash=s.base.credit;
  s=claim(claim(s,'big'),'pockets');
  assert.equal(s.base.credit,cash+53);reject(s,'trade',job(s,'big','claim'));
  let a=seeded();a.base.contracts={indoor:0};
  const peek=(v,zone)=>{const p={zone,box:0,part:0};return step(step(v,'unseal',p),'uncover',p);};
  a=peek(a,'market');assert.equal(a.base.contracts.indoor,0);
  a=step(a,'enterRoom','market1');
  a=peek(a,'market1');assert.equal(a.base.contracts.indoor,1);
});
test('快速拆解按选中件和数量一次结算，防重复、满包误扣、误拆穿戴与预留品',()=>{
  const s=E.create();
  D.receive(s,false,'axe',1,3);D.receive(s,false,'axe',1,1);D.receive(s,false,'axe',1,2);
  Object.assign(s.bag,{bat:3,pipe:1,battery:1});
  s.base.contracts={power:0};
  const pick=(item,i=0,amount=1)=>({item,token:D.recycleRows(s,'bag',item)[i].token,amount});
  const picks=[pick('axe',0),pick('axe',1),pick('bat',0,2)];
  for(const bad of [[],[...picks,picks[0]],[...picks,pick('battery')],[...picks,pick('pipe',0,2)]])
    reject(s,'recycle',{side:'bag',picks:bad});
  const full=structuredClone(s);
  Object.assign(full.bag,{rice:1,fish:1,coffee:1,seed:1});
  reject(full,'recycle',{side:'bag',picks});
  const a=step(s,'recycle',{side:'bag',picks});
  assert.deepEqual([a.bag.axe,a.bag.bat,a.bag.scrap,a.bag.wood,a.bag.blade],[1,1,2,6,2]);
  assert.equal(D.nextGear(a,'bag','axe').quality,1);assert.equal(a.hour,s.hour);
  reject(a,'recycle',{side:'bag',picks});
  const worn=step(a,'equipLoot',{item:'axe',store:'bag'});
  assert.deepEqual(D.recycleRows(worn,'bag','axe'),[]);
  reject(worn,'recycle',{side:'bag',picks});
});
test('食物奖励互补、强效果保留、读档和过期，饱食和口渴门槛仍然生效',()=>{
  let s=E.create();
  Object.assign(s,{hp:20,energy:10,coffee:1,greens:1,fried:1,can:1});
  const use=item=>s=step(s,'use',{item,store:'home'});
  use('coffee');assert.equal(s.energy,48);
  const tick=E.staminaTimer();
  for(const params of [{satiety:49},{thirst:51}]){
    assert.equal(tick({...s,...params},1000),false);
  }
  tick(s,1000);assert.equal(s.energy,52);
  use('greens');use('fried');use('can');
  assert.equal(s.hour,8);assert.equal(s.hp,41);
  assert.equal(D.effect(s,'attack'),5);
  assert.equal(D.effect(s,'regen'),3);
  for(let i=0;i<3;i++)s=step(s,'wait');
  assert.equal(s.hp,47);assert.equal(D.effect(s,'regen'),0);
  assert.equal(D.effect(s,'attack'),5);
  s=step(s,'wait');assert.equal(s.hp,49);assert.equal(s.base.meals,undefined);
  s=step(s,'wait');assert.equal(s.hp,49);
});
test('鱼排武器伤害加成用于即时反击，不影响空手反击',()=>{
  const s=E.create();s.fried=1;
  const dinner=step(s,'use',{store:'home',item:'fried'});
  function hit(a,equipped){
    const v=step(a,'depart');
    v.equipped=equipped;v.threat='walker';E.H.begin(v,E.ENEMIES);
    v.duel={turn:0,hp:40,ready:true};
    return step(v,'impact').lastClash.damage;
  }
  assert.equal(hit(dinner,true),hit(s,true)+5);
  assert.equal(hit(dinner,false),hit(s,false));
});

function batchSale(rows){
  return {mode:'sellGear',picks:rows.map(({item,token,count})=>({item,token,amount:count}))};
}
test('快速出售只选随身普通和精良，锁定、穿戴与柜内物品保留，读档后不重复结算',()=>{
  let s=market();
  s.base.credit=300;Object.assign(s.bag,{pipe:4,bat:1,food:2,kit:2});
  for(const [item,q] of [['axe',3],['axe',1],['bracer',1],['helmet',0],['vest',2],['boots',4]])
    D.receive(s,false,item,1,q);
  D.receive(s,true,'pipe',1,1);
  for(const item of ['pipe','axe']){
    const {token}=D.gearRows(s,'bag',item).find(r=>(r.gear.quality||0)<2);
    s=step(s,'lockItem',{side:'bag',item,token,locked:true});
  }
  s=step(s,'armor',{job:'wear',item:'helmet',store:'bag'});
  const {rows,byQuality}=D.saleOptions(s);
  assert.deepEqual(byQuality.map(q=>q.length),[2,1,1,1,1]);
  const p=batchSale([...byQuality[0],...byQuality[1]].map(i=>rows[i]));
  const preview=D.salePlan(s,p.picks);
  assert.equal(preview.sum,38);assert.equal(preview.quantity,5);assert.equal(preview.valuable,false);
  const a=step(s,'trade',p);
  assert.equal(a.base.credit,338);assert.equal(a.hour,s.hour);
  assert.deepEqual(a.bag,{...s.bag,pipe:1,bat:0,bracer:0});
  assert.equal(D.lockCount(a,'bag','pipe'),1);assert.equal(D.lockCount(a,'bag','axe'),1);
  assert.equal(a.pipe,s.pipe);assert.equal(a.weapon,s.weapon);assert.equal(a.equipped,s.equipped);
  assert.deepEqual(a.armor,s.armor);assert.deepEqual(a.base.gear.home,s.base.gear.home);
  assert.deepEqual(D.saleOptions(a).byQuality.slice(0,2),[[],[]]);reject(a,'trade',p);
});
test('快速出售同名多品质武器按耐久、加固和单卖报价计价，能保留中间一件和部分普通堆叠',()=>{
  const s=market();s.bag.axe=3;
  for(const q of [4,3,2,1])D.receive(s,false,'axe',1,q);
  const list=s.base.gear.bag.axe;
  list[2].durability=87;list[2].upgraded=true;
  const rows=D.saleOptions(s).rows.filter(r=>r.item==='axe'&&r.quality!==3);
  const p=batchSale(rows);p.picks.find(v=>v.amount===3).amount=2;
  const preview=D.salePlan(s,p.picks);
  assert.equal(preview.valuable,true);assert.equal(preview.quantity,5);
  assert.equal(preview.sum,27+Math.floor(19*87/G.tiers[2].max)+12+2*7);
  const a=step(s,'trade',p);
  assert.equal(a.base.credit,s.base.credit+preview.sum);assert.equal(a.bag.axe,2);
  assert.deepEqual(a.base.gear.bag.axe,[list[1]]);
  let b=s;
  for(const r of rows)b=step(b,'trade',trade(b,'sell','axe',r.quality?1:2,v=>v.quality===r.quality));
  assert.deepEqual(a.bag,b.bag);assert.deepEqual(a.base.gear,b.base.gear);assert.equal(a.base.credit,b.base.credit);
});
test('快速出售拒绝过期、重复、非装备、无效数量和超额报价，整批不扣',()=>{
  const s=market();Object.assign(s.bag,{pipe:2,bat:1,food:2});
  const p=batchSale(D.saleOptions(s).rows),[first,last]=p.picks;
  const food=trade(s,'sell','food');
  for(const picks of [[],null,[first,first],[first,{...food,item:'food'}],[first,{...last,item:'knife'}],
    ...[0,-1,1.5,3,'1',null].map(amount=>[first,{...last,amount}])])reject(s,'trade',{...p,picks});
  const a=step(s,'lockItem',{side:'bag',item:last.item,token:last.token,locked:true});
  reject(a,'trade',p);
  const b=step(s,'equipLoot',{item:last.item,store:'bag'});
  reject(b,'trade',p);
  reject({...s,position:{...s.position,x:0,y:0}},'trade',p);
  reject({...s,base:{...s.base,credit:Number.MAX_SAFE_INTEGER}},'trade',p);
});
