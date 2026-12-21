const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine'),{D,S,L,H}=E,Saves=require('../saves');
const spot=(item,box=0,zone='roof')=>({zone,box,part:0,item});
function step(s,id,p){
  const r=E.apply(s,id,p);
  assert.ok(r.ok,id+' '+r.reason);
  const next=E.hydrate(JSON.stringify(r.state));
  assert.deepEqual(next,r.state,'load after '+id);
  return next;
}
function visit(zone='roof'){return step(E.create({power:'gate'}),'power',zone);}
function full(s){
  for(const k of D.keys.slice(4,12))s.bag[k]=3;
  return s;
}
test('满包腾格、拾取传说武器、原地取回，不能远程存取或重复领取',()=>{
  let s=full(visit());
  const p=spot('rice'),target={...p,part:2};
  s.search.boxes.roof_0={day:0,steps:[3,3,2,3],contents:['axe','seed'],quality:4};
  assert.equal(S.nextPart(s,'roof',0,false,D),-1);
  s=step(s,'stow',p);
  assert.equal(s.bag.rice,0);assert.equal(S.nextPart(s,'roof',0,false,D),2);
  s=step(s,'pick',target);
  assert.equal(D.nextGear(s,'bag','axe').quality,4);
  assert.equal(S.nextPart(s,'roof',0,false,D),-1);
  assert.match(S.spots(s)[0].name,/暂存/);
  assert.deepEqual(S.deposits(s,'roof'),[{item:'rice',name:'工具柜',n:3}]);
  for(const other of [p,spot('rice',1),spot('rice',0,'park'),{...p,remote:true}])
    assert.equal(E.apply(s,'retrieve',other).ok,false);
  s=step(s,'stow',spot('axe'));
  s=step(s,'retrieve',p);
  assert.equal(s.bag.rice,3);assert.ok(!E.apply(s,'retrieve',p).ok);
  s=step(s,'return');assert.ok(!E.apply(s,'retrieve',spot('axe')).ok);
  assert.equal(s.bag.rice,3);
});
test('补货后保留同类不同耐久、专属改造与防具品质，不接受非法装备记录',()=>{
  let s=visit();
  s.search.boxes.roof_0={day:2,steps:[3,3]};
  D.receive(s,false,'axe',1,4);D.receive(s,false,'axe',1,0);
  D.receive(s,false,'helmet',1,3);
  Object.assign(s.base.gear.bag.axe[0],{durability:163,mod:'cleave',grip:true});
  s.base.gear.bag.helmet[0].durability=38;
  const before=structuredClone(s.base.gear.bag);
  for(const k of ['axe','helmet'])s=step(s,'stow',spot(k));
  const broken=structuredClone(s);
  broken.search.stashes.roof_0.axe.gear[0].durability=999;
  assert.equal(E.hydrate(broken),null);
  s=step({...s,hour:23.5},'breathe');
  assert.equal(s.search.boxes.roof_0,undefined);
  for(const k of ['axe','helmet'])s=step(s,'retrieve',spot(k));
  assert.deepEqual(s.base.gear.bag,before);assert.equal(s.bag.axe,2);
  assert.equal(S.deposits(s,'roof').length,0);
});
test('暂存不占基础补给格，满五格仍可叠加，搜空的遗体保留至取回后',()=>{
  let s=full(visit());s.kills=1;
  S.drop(s,'roof',{x:280,y:230},D);
  s.search.bodies[0].steps=[3,3];
  const p=k=>spot(k,'body1');
  for(const k of D.keys.slice(4,9))s=step(s,'stow',p(k));
  s.bag.food=1;assert.ok(!E.apply(s,'stow',p('food')).ok);
  assert.ok(!E.apply(s,'stow',p(D.keys[9])).ok);
  s.bag.rice=2;s=step(s,'stow',p('rice'));
  s=step({...s,hour:23.5},'breathe');
  assert.match(S.bodySpots(s,E.I.profiles)[0].name,/暂存/);
  for(const k of D.keys.slice(4,9))s=step(s,'retrieve',p(k));
  assert.equal(s.bag.rice,5);
  s=step({...s,hour:23.5},'breathe');assert.equal(s.search.bodies.length,0);
});
test('满包时附书只学一次，原物仍可翻取',()=>{
  let s=full(visit('park'));
  const p=spot('rice',2,'park');
  s.search.boxes.park_2={steps:[2,3],day:0,book:{id:'bolt',part:0,q:2}};
  assert.equal(S.nextPart(s,'park',2,false,D),0);
  s=step(s,'pick',p);
  assert.equal(S.nextPart(s,'park',2,false,D),-1);assert.ok(!s.bag.wood);
  s=step(step(s,'stow',p),'pick',p);
  assert.equal(s.bag.wood,1);assert.deepEqual(s.life.books.bolt,[0,0,1,0,0]);
});
function fight(enemy,day=2,outside=null){
  let s=E.create({power:'gate'});s.trips=3;s.day=s.life.cycle=day;
  s.life.rolls={roof:outside,roof1:enemy,roof2:null};
  L.learn(s,{id:'bolt',q:0});
  return step(step(s,'power','roof'),'enterRoom','roof1');
}
test('跨内室与外区保留首领伤势，回到房间不自动出招，不继承免伤',()=>{
  let s=step(fight('boss',2,'elite'),'cast',{slot:0});
  s=step(s,'engage');s.hunt.immune=320;
  s=step(s,'enterRoom','roof2');
  assert.equal(s.threat,null);assert.equal(s.duel,undefined);
  s=step(s,'enterRoom','roof1');
  assert.equal(s.duel.hp,151);assert.equal(s.duel.ready,false);assert.equal(s.hunt.immune,0);
  s=step(s,'leaveRoom');assert.equal(s.threat,'elite');
  s=step(s,'enterRoom','roof1');assert.equal(s.duel.hp,151);
  s.duel.hp=1;L.tick(s,60000);s=step(s,'cast',{slot:0});
  s=step(step(s,'leaveRoom'),'enterRoom','roof1');
  assert.equal(s.threat,null);assert.equal(s.search.bodies.length,1);
});
test('室内尸群减员和侧翼血量持久，午夜刷新，校验拒绝超血量',()=>{
  let s=fight('walker',3);
  s.hunt.wings[0].hp=13;s.duel={hp:1,turn:0,ready:false};
  s=step(s,'cast',{slot:0});
  s=step(step(s,'leaveRoom'),'enterRoom','roof1');
  assert.equal(H.count(s),1);assert.equal(s.duel.hp,13);
  s=step(s,'leaveRoom');
  const bad=structuredClone(s);bad.search.patrols.roof1.duel.hp=999;
  assert.equal(E.hydrate(bad),null);
  s=step({...s,hour:23.5},'breathe');
  assert.equal(s.search.patrols,undefined);
});
const vault=()=>{
  const data=new Map(),db={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  return {db,data,load:()=>Saves.open(()=>db,'game',E.hydrate)};
};
test('自动存档只轮换不同的合格进度，损坏时恢复，继续后修复主档',()=>{
  const {data,load}=vault(),s=visit(),session=load();
  session.save(s);session.save({...s,hp:67});session.save({...s,hp:67});
  assert.equal(load().state.hp,67);
  assert.match(session.save({...s,version:-1}),/校验/);
  assert.equal(load().state.hp,67);
  data.set('game','{');const back=load();
  assert.ok(back.recovered);assert.equal(back.state.hp,100);
  back.save(back.state);assert.equal(load().recovered,false);
  session.save(E.create({name:'新档'}),true);
  data.set('game','{}');assert.equal(load().state.name,'新档');
});
test('存储权限及配额异常可继续游戏，主档写入失败保留旧档',()=>{
  const {db,load}=vault(),session=load();
  const s=visit();session.save(s);
  db.setItem=()=>{throw Error('quota');};
  assert.match(session.save({...s,hp:13}),/失败/);assert.equal(load().state.hp,100);
  assert.ok(Saves.open(()=>{throw Error('blocked')},'game',E.hydrate).warning);
});
