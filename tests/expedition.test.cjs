'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine'),{D,L,S,F,Trail,H}=E,K=require('../controls');
function step(s,id,p){
  const a=E.apply(s,id,p);
  assert.ok(a.ok,id+' '+a.reason);
  const next=E.hydrate(JSON.stringify(a.state));
  assert.deepEqual(next,a.state,'persistence '+id);
  return next;
}
function reject(s,id,p){
  const snapshot=JSON.stringify(s),a=E.apply(s,id,p);
  assert.equal(a.ok,false,id);assert.equal(a.state,s);assert.equal(JSON.stringify(s),snapshot);
}
const travel=(s,to)=>D.route(E.AREAS,s.zone,to).reduce((v,k)=>step(v,k==='dorm'?'return':k==='hall'&&v.zone==='dorm'?'depart':k==='stairs'?'stairs':'go_'+k),s);
const quiet=()=>step(E.create({power:'hush'}),'power','hide');
test('录音磁带线：先翻找，回宿舍收听，两个选择互斥且不能重复领取',()=>{
  let s=quiet();reject(s,'echoRoad');
  for(const [zone,box,n] of [['dorm',2,1],['roof',0,2],['tower',1,3]]){
    assert.equal(Trail.clue(s).zone,zone);assert.equal(Trail.clue(s).target,S.catalog[zone][box].name);
    s=travel(s,zone);
    const p={zone,box,part:0};
    s=step(step(s,'inspectBox',p),'unseal',p);assert.equal(Trail.step(s),n-1);
    s=step(s,'uncover',p);assert.equal(Trail.step(s),n);
    s=step(s,'pick',p);assert.equal(Trail.step(s),n);
  }
  reject(s,'echoDoor');s=step(s,'return');
  const a=step(s,'echoDoor'),b=step(s,'echoRoad');
  assert.equal(a.support,s.support+1);assert.equal(a.door,s.door+20);
  assert.equal(b.water,s.water+2);assert.equal(b.medicine,s.medicine+2);
  for(const end of [a,b]){
    assert.equal(Trail.clue(end).zone,null);
    reject(end,'echoDoor');reject(end,'echoRoad');step(end,'listenRadio');
  }
});
test('旧档已空的书架可以补读，未到现场不能读，旧剧情和装备不丢失',()=>{
  const old=E.create({power:'vault'});old.search.boxes.dorm_2={day:3,steps:[3,3]};
  D.receive(old,false,'knife',1,3);old.life.stories.dorm='accepted';
  const saved=E.hydrate(JSON.stringify(old));assert.deepEqual(saved,old);
  const s=step(saved,'inspectBox',{zone:'dorm',box:2,part:0});
  assert.equal(Trail.step(s),1);assert.deepEqual(s.life,old.life);assert.deepEqual(s.base.gear,old.base.gear);
  assert.deepEqual(s.breakfast,old.breakfast);reject(s,'inspectBox',{zone:'roof',box:0,part:0});
  s.base.echo=99;assert.equal(E.hydrate(s),null);
});
for(const zone of D.layout)test('地图往返、实走路段和支路 · '+zone,()=>{
  for(const target of D.layout){
    const path=D.route(E.AREAS,zone,target);let v=zone;
    for(const dest of path){assert.ok(E.AREAS[v].links.includes(dest));assert.ok(E.AREAS[dest].links.includes(v));v=dest;}
    assert.equal(v,target);
  }
  let s=travel(quiet(),zone);assert.equal(s.zone,zone);
  for(const room of F.links[zone]||[]){
    const a=step(s,'enterRoom',room);assert.equal(a.search.inside,room);
    const out=step(a,'leaveRoom');assert.equal(out.zone,zone);assert.equal(out.search.inside,'');
  }
  if(zone!=='dorm')assert.equal(step(s,'return').zone,'dorm');
  assert.equal(travel(s,'dorm').zone,'dorm');
});
test('快搜阈值和提示一致，已清理或隐身时例外',()=>{
  for(const noise of [0,27,28,60,99]){
    for(const safe of ['','cleared','cloak']){
      const s=safe==='cloak'?travel(quiet(),'roof'):step(E.create({power:'gate'}),'power','roof');
      s.noise=noise;if(safe==='cleared')s.clearedRooms.push('roof');
      const after=step(s,'unseal',{zone:'roof',box:0,part:0,fast:true});
      assert.equal(!!after.threat,E.alerts(s));assert.equal(!!after.threat,!safe&&noise>=28);
      assert.equal(after.noise,safe==='cloak'?noise:Math.min(100,noise+32));
    }
  }
});
test('补给方向只列出未被取走的物资，空柜和已取走的格子不再推荐',()=>{
  const s=quiet();
  for(const k of ['food','medicine','water']){
    let count=0,h;
    while((h=Trail.supply(s,k))){
      assert.ok(++count<20);const i=S.catalog[h.zone].findIndex(d=>d.name===h.name);
      assert.ok(Trail.contents(s,h.zone,i).includes(k));
      s.search.boxes[h.zone+'_'+i]={day:3,steps:[3,3]};
    }
    assert.ok(count>0);
  }
});
test('探索和战斗每秒回体，门槛包含 50，不跨档、不耗物品和日历时间',()=>{
  for(const s of [E.create(),step(E.create(),'depart')]){
    const tick=E.staminaTimer();s.satiety=50;s.thirst=50;s.energy=35;
    const expected=structuredClone(s);assert.equal(tick(s,999),false);
    assert.equal(tick(s,1),true);expected.energy++;assert.deepEqual(s,expected);
    for(const blocked of [{satiety:49},{thirst:51},{dead:true},{encounter:true},{hp:0}]){
      assert.equal(tick({...s,...blocked},2500),false);
    }
    tick(s,990);tick(null);assert.equal(tick(s,20),false);
    tick(s,100000);assert.equal(s.energy,100);
  }
});
test('空格只触发战斗闪避，迁移旧的提竿和休息键，保留自定义键',()=>{
  const map=K.load(JSON.stringify({rest:' ',reel:' ',dodge:'j',map:'i'}));
  assert.equal(map.rest,undefined);assert.equal(map.reel,'e');assert.equal(map.map,'i');
  for(const c of ['p','f','s'])assert.equal(K.translate(map,' ',c),'');
  assert.equal(K.translate(map,' ','c'),' ');assert.equal(K.translate(map,'j','c'),' ');
  for(const [id] of K.rows)if(id!=='dodge')assert.equal(K.conflict(map,id,' ')[0],'dodge');
});
test('所有消耗品在背包和柜内都即时使用，午夜不扣门防且不改变时间',()=>{
  for(const item of D.keys.filter(k=>D.items[k].length>2))for(const store of ['bag','home']){
    const s=Object.assign(E.create(),{energy:10,hp:10,satiety:20,thirst:90,hour:23.5});
    (store==='bag'?s.bag:s)[item]=1;
    const a=step(s,'use',{store,item});
    assert.equal((store==='bag'?a.bag:a)[item],0);
    assert.deepEqual([a.day,a.hour,a.door,a.satiety,a.thirst],[1,23.5,s.door,20+(D.nutrition[item]||0),90-(D.drinks[item]||0)]);
    reject(a,'use',{store,item});
  }
  const s=Object.assign(E.create(),{hour:23.5,hp:50,counted:true});
  for(const id of ['heal','eat'])assert.equal(step(s,id).hour,23.5);
  let field=travel(quiet(),'canteen');field.bag.food=1;
  assert.equal(step(field,'meal').hour,field.hour);
});
for(const source of ['home','bag','split']){
  test('制作、护甲、武器改造消耗实际库存 / '+source,()=>{
    const s=E.create();
    s.cloth=source==='home'?2:source==='split'?1:0;s.bag.cloth=2-s.cloth;
    s.tape=source==='home'?1:0;s.bag.tape=1-s.tape;
    reject({...s,tape:0,bag:{...s.bag,tape:0}},'make','pack');
    const a=step(s,'make','pack');assert.equal(D.limit(a),20);
    const b=step(s,'armor',{item:'bracer',job:'make'});assert.equal(b.bracer,1);
    for(const out of [a,b])assert.deepEqual([out.cloth,out.bag.cloth,out.tape,out.bag.tape],[0,0,0,0]);
    const v=step(s,'equip');v.durability=30;v.scrap=source==='bag'?0:1;v.bag.scrap=2-v.scrap;
    const repaired=step(v,'service',{target:'hand',job:'repair'});
    assert.equal(repaired.durability,100);assert.equal(D.total(repaired,'scrap'),1);
    const w=step(v,'service',{target:'hand',job:'grip'});
    assert.equal(w.grip,true);assert.equal(D.total(w,'cloth'),1);assert.equal(w.cloth,Math.max(0,s.cloth-1));
    assert.equal(D.total(w,'tape'),0);
  });
  for(const zone of Object.keys(L.people))test('委托交付扣料和领奖 / '+zone+' / '+source,()=>{
    let s=step(travel(quiet(),zone),'acceptJob');
    const v=L.people[zone],[[item,n]]=Object.entries(v.need);
    s[item]=source==='home'?n:source==='split'?Math.floor(n/2):0;s.bag[item]=n-s[item];
    const missing=structuredClone(s);(s.bag[item]?missing.bag:missing)[item]--;
    reject(missing,'deliverJob');
    const next=step(s,'deliverJob');assert.equal(D.total(next,item),0);
    for(const [k,count] of Object.entries(v.reward))assert.equal(D.total(next,k),D.total(s,k)+count);
    reject(next,'deliverJob');reject(next,'acceptJob');
  });
}
test('空间不足不扣委托材料，扣除后腾格也能交付',()=>{
  const s=step(travel(quiet(),'clinic'),'acceptJob');
  s.cloth=2;
  for(const k of ['rice','fish','greens','herb','can','soup','wood','wire'])s.bag[k]=1;
  reject(s,'deliverJob');s.bag.cloth=2;delete s.bag.wire;
  const a=step(s,'deliverJob');assert.equal(a.bag.kit,1);assert.equal(a.cloth,2);assert.equal(a.bag.cloth,0);
});
for(const k of L.dishes)for(const source of ['home','bag','split'])test('小灶完整流程 / '+k+' / '+source,()=>{
  const s=Object.assign(E.create(),{satiety:10,thirst:88,hp:10,energy:15});
  const [,need,base]=D.recipes[k],[[item,n]]=Object.entries(base),id='cook_'+k;
  const recipe=D.cooking[k];assert.ok(recipe);
  for(const [i,[m,num]] of Object.entries(need).entries()){
    s[m]=source==='home'||source==='split'&&i===0?num:0;s.bag[m]=num-s[m];
  }
  const missing=structuredClone(s),key=Object.keys(need)[0];missing[key]=missing.bag[key]=0;
  reject(missing,id);reject(missing,'make',k);
  for(const marks of [undefined,[0,0],recipe.slice(2)]){
    const a=step(s,id,{marks}),yieldN=n+Number(!!marks?.[0]);
    assert.equal(a.hour,s.hour+.5);assert.match(a.notice,/背包/);
    assert.equal(a.bag[item],yieldN);assert.equal(a[item],s[item]);
    for(const m of Object.keys(need))assert.equal(D.total(a,m),0);
    const used=step(a,'use',{store:'bag',item});assert.equal(used.bag[item],yieldN-1);
    assert.equal(used.hour,a.hour);assert.ok(used.satiety>a.satiety);
  }
});
test('满包不吞食材，可合堆或用随身材料腾出成品格',()=>{
  const s=E.create();s.fish=2;
  for(const k of ['rice','wood','can','herb','coffee','kit','seed','greens'])s.bag[k]=1;
  reject(s,'cook_broth');reject(s,'make','broth');
  delete s.bag.wood;s.bag.soup=1;
  assert.equal(step(s,'cook_broth').bag.soup,3);
  delete s.bag.soup;s.bag.fish=1;
  const out=step(s,'cook_broth');
  assert.equal(out.bag.fish,0);assert.equal(out.fish,2);assert.equal(out.bag.soup,2);
});
for(const item of [...D.weapons,...D.G.slots,'kit','filter','battery','panel'])test('拆解返还和重复请求 / '+item,()=>{
  for(const side of ['home','bag']){
    const s=E.create();D.receive(s,side==='home',item,1,2);
    const row=D.recycleRows(s,side,item)[0],arg={item,token:row.token,side,amount:1};
    reject(s,'recycle',{...arg,amount:2});reject(s,'recycle',{...arg,amount:0});
    const next=step(s,'recycle',arg);
    assert.equal(D.total(next,item),D.total(s,item)-1);
    for(const [k,n] of Object.entries(row.out))assert.equal(D.total(next,k),D.total(s,k)+n);
    assert.equal(next.hour,s.hour);reject(next,'recycle',arg);
  }
});
test('手持、穿戴、剧情和交付物品不能拆；同堆精确选择，材料可用于工坊',()=>{
  const s=step(E.create(),'equip');s.armor={vest:85};s.armorQuality={vest:3};s.scrap=0;
  for(const k of ['vest',s.weapon,'ticket','echo','soup','fish','greens','cloth','__proto__']){
    assert.equal(D.recycleRows(s,'home',k).length,0);
    reject(s,'recycle',{item:k,side:'hand',amount:1});
  }
  D.receive(s,false,'axe',1,4);D.receive(s,false,'axe',2,0);
  s.base.gear.bag.axe[0].mod='cleave';s.durability=54;
  const token=D.recycleRows(s,'bag','axe').find(v=>v.index===-1).token;
  const next=step(s,'recycle',{side:'bag',item:'axe',amount:2,token});
  assert.equal(next.bag.axe,1);assert.deepEqual(next.armor,s.armor);assert.equal(s.weapon,next.weapon);
  assert.deepEqual(next.base.gear,s.base.gear);
  const fixed=step(next,'service',{target:'hand',job:'repair'});assert.equal(fixed.durability,100);assert.equal(fixed.bag.scrap,1);
});
test('拆解材料放不下、交战中或身在外区不能远拆柜内物品',()=>{
  const s=E.create();s.bag.axe=2;s.axe=1;
  for(const k of ['battery','rice','coffee','fish','herb','cloth','tape'])s.bag[k]=1;
  const arg=side=>({side,item:'axe',amount:1,token:D.recycleRows(s,side,'axe')[0].token});
  reject(s,'recycle',arg('bag'));reject(step(s,'depart'),'recycle',arg('home'));
  const outdoor=step({...s,power:{id:'gate',day:0}},'power','roof');reject(outdoor,'recycle',arg('home'));
});
