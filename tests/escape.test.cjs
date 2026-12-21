const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),E=require('../engine'),Pursuit=require('../pursuit');
const {H,F,S}=E;
const window={DormEngine:E};
vm.runInNewContext(fs.readFileSync(require.resolve('../art'),'utf8'),{window});
vm.runInNewContext(fs.readFileSync(require.resolve('../campus'),'utf8'),{window});
const proto=window.DormArt.Scene.prototype;
function step(s,id,p){
  const r=E.apply(s,id,p);
  assert.equal(r.ok,true,id+' '+r.reason);
  assert.deepEqual(E.hydrate(JSON.stringify(r.state)),r.state,'save / '+id);
  return r.state;
}
const play=(s,...ids)=>ids.reduce((s,id)=>step(s,id),s);
const at=z=>step(E.create({power:'gate'}),'power',z);
const find=(s,i)=>({zone:s.search.inside,box:i,part:0});
for(const [id,v] of Object.entries(F.rooms))test('独立室内场景 / '+v.name+' · '+id,()=>{
  const outdoor=at(v.parent);
  let s=step(outdoor,'enterRoom',id);
  assert.equal(s.search.inside,id);assert.equal(s.threat,null);
  assert.ok(!E.apply(s,'unseal',{zone:s.zone,box:1,part:0}).ok);
  const ctx={scene:s.zone,interior:id,passable:proto.passable};
  const spots=window.Campus.spots(s);
  assert.ok(spots.some(p=>p.id==='leaveRoom'));
  assert.equal(spots.filter(p=>p.id.startsWith('cache')).length,3);
  let pos={x:320,y:295};
  assert.ok(ctx.passable(pos.x,pos.y));
  for(const pt of spots){
    const path=proto.plan.call(ctx,pos,pt.tx,pt.ty);
    const end=path.at(-1)||pos;
    assert.ok(Math.hypot(end.x-pt.tx,end.y-pt.ty)<26,pt.name);
    pos=end;
  }
  const p=find(s,0);
  s=step(step(s,'unseal',p),'uncover',p);
  const [k,n]=S.loot(s,id,0,0);
  assert.equal(s.bag[k]||0,0);
  const other=F.links[s.zone].find(j=>j!==id);
  if(v.parent!=='hall'){
    s=step(s,'enterRoom',other);assert.equal(S.box(s,other,0).steps[0],0);
    assert.ok(!E.apply(s,'pick',p).ok);
    s=step(s,'enterRoom',id);
  }
  s=step(s,'pick',p);assert.equal(s.bag[k],n);
  s=step(s,'leaveRoom');assert.equal(s.search.inside,'');
  assert.equal(s.threat,outdoor.threat);
  if(s.encounter)s=step(s,'backAway');
  s=step(s,'enterRoom',id);assert.ok(!E.apply(s,'pick',p).ok);
});
test('所有室外入口都可从出生点步行到达',()=>{
  for(const z of Object.keys(F.links)){
    const s=at(z),ctx={scene:z,passable:proto.passable};
    const doors=window.Campus.spots(s).filter(p=>p.id.startsWith('enter_')||p.id==='room'||p.id==='other');
    assert.equal(doors.length,2);
    for(const p of doors){
      const path=proto.plan.call(ctx,{x:z==='hall'?115:320,y:220},p.tx,p.ty);
      const end=path.at(-1);assert.ok(end&&Math.hypot(end.x-p.tx,end.y-p.ty)<26,z+' '+p.name);
    }
  }
});
test('方向闪避保留残血与迎战，阻止无体力和冷却中重复闪避',()=>{
  let s=play(E.create(),'equip','depart','engage','impact');
  const a={x:180,y:245},enemy={x:210,y:245};
  const dir=H.direction(a,{a:true},[enemy],(x,y)=>x>130);
  assert.ok(dir.dx<0&&a.x+dir.dx*dir.reach>130);
  const forward=H.direction(a,{d:true},[enemy],()=>true);assert.equal(forward.dx,1);assert.equal(forward.dy,0);
  const d=step(s,'dodge');
  assert.equal(d.threat,s.threat);assert.deepEqual(d.duel,s.duel);
  assert.equal(d.energy,s.energy-6);assert.ok(!E.apply(d,'impact').ok);
  assert.ok(!E.apply(d,'dodge').ok);assert.ok(!E.apply(d,'lostContact').ok);
  H.tick(d,650,0,false);assert.ok(E.apply(d,'impact').ok);
  H.tick(d,1000,0,false);d.energy=0;
  assert.ok(!E.apply(d,'dodge').ok);assert.ok(!E.apply(d,'unseal',{zone:'hall',box:0,part:0}).ok);
  assert.equal(step(d,'return').zone,'dorm');
});
test('新手出门不动至少五秒不受伤，闪避后追兵还会再次攻击',()=>{
  let s=step(E.create(),'depart');
  const pack=Pursuit.group(s),a={x:115,y:220},ctx={scene:'hall',passable:proto.passable};
  const tick=()=>Pursuit.advance(pack,s,40,a,ctx.passable.bind(ctx),proto.plan.bind(ctx));
  assert.equal(pack.length,1);
  let warned=false,hit=false;
  for(let i=0;i<300;i++){
    const {kind}=tick();
    if(kind==='warn'&&!warned){warned=true;s=step(s,'dodge');a.x+=68;}
    if(kind==='hit'){assert.ok(i>=125);hit=true;break;}
  }
  assert.ok(warned&&hit);
});
test('拉开距离需要位移和持续时间，靠近后脱离进度清零',()=>{
  const s=at('hall');
  for(let i=0;i<60;i++)H.tick(s,50,0,true);
  assert.equal(s.hunt.lost,0);
  for(let i=0;i<25;i++)H.tick(s,50,6,true);
  assert.ok(s.hunt.lost>0);H.tick(s,50,0,false);assert.equal(s.hunt.lost,0);
  for(let i=0;i<50;i++)H.tick(s,50,6,true);
  assert.equal(step(s,'lostContact').threat,null);
});
test('三只同时追踪但轮流预警，避免同帧连击',()=>{
  let s=step(E.create({power:'gate'}),'depart');s.noise=88;s=step(s,'power','metro');
  const pack=Pursuit.group(s),a={x:320,y:220},hit=[];
  assert.equal(pack.length,3);
  assert.equal(new Set(pack.map(z=>z.variant.key)).size,3);
  for(let i=0;i<450;i++){
    const event=Pursuit.advance(pack,s,40,a,()=>true,()=>[],0);
    assert.ok(pack.filter(z=>['warn','rush'].includes(z.phase)).length<2);
    if(event.kind==='hit')hit.push(i);
  }
  assert.ok(hit.length>=3);
  for(let i=1;i<hit.length;i++)assert.ok((hit[i]-hit[i-1])*40>1000);
});
test('独立血量，逐个击倒，最后一只倒下才清场，进屋可隔开追兵',t=>{
  t.mock.method(Math,'random',()=>.95);
  let s=step(at('metro'),'engage');
  s.duel.hp=26;s.hunt.wings[0].hp=9;
  s=step(s,'impact',{slot:1});
  assert.equal(s.kills,1);assert.equal(s.duel.hp,26);assert.equal(H.count(s),1);
  assert.ok(!s.clearedRooms.includes('metro'));
  s=step(s,'enterRoom','metro1');assert.equal(s.threat,null);
  s=step(s,'leaveRoom');assert.equal(s.duel.hp,26);
  s=play(s,'impact','impact','impact');assert.equal(s.kills,2);assert.equal(s.threat,null);
  assert.ok(s.clearedRooms.includes('metro'));
});
test('室内连续快搜产生新危险，进度和外面追兵都会保留',()=>{
  let s=step(at('lab'),'enterRoom','lab2');
  for(let i=0;i<2;i++)s=step(s,'unseal',{...find(s,i),fast:true});
  assert.ok(s.threat);assert.ok(H.count(s)>=2);
  assert.ok(!E.apply(s,'uncover',find(s,0)).ok);
  s=step(s,'leaveRoom');assert.equal(H.count(s),2);
  assert.equal(S.box(s,'lab2',1).steps[0],1);
});
for(const id of ['sleep','rest','watchRain','readBook','wait','breathe','bench','lookout'])test('饱食与口渴双门槛、预览与结算 / '+id,()=>{
  for(const satiety of [0,49,50,75])for(const thirst of [0,50,51,100]){
    let s=({breathe:'stairs',bench:'yard',lookout:'roof'})[id]?at(({breathe:'stairs',bench:'yard',lookout:'roof'})[id]):E.create();
    Object.assign(s,{satiety,thirst,counted:true,energy:20,hour:23.5,door:100});
    const hint=E.actions(s).find(a=>a.id===id).detail;
    const after=step(s,id);
    assert.deepEqual([after.food,after.water,after.bag],[s.food,s.water,s.bag]);
    assert.ok(after.thirst>=0&&after.thirst<=100);
    assert.ok(after.day===2&&after.satiety>=0&&after.satiety<=100);
    assert.equal(after.energy>20,satiety>=50&&thirst<=50);assert.ok(hint.includes('体力 +'+(after.energy-20)),hint);
  }
});
test('饱食低时躺卧和坐着等待均不回体力，进食后才恢复',()=>{
  for(const pose of ['lying','sitting']){
    const s=E.create();Object.assign(s,{energy:10,posture:pose,satiety:31});
    const a=step(s,'wait');assert.equal(a.energy,10);
    const b=step(a,'use',{store:'home',item:'food'});
    assert.equal(b.satiety,65);assert.equal(b.food,2);assert.ok(step(b,'wait').energy>b.energy);
  }
});
test('满体力也能进食，普通饮水无法代替口粮，旧档迁移',()=>{
  for(const [item,n] of Object.entries(E.D.nutrition)){
    const s=E.create();s.energy=100;s.satiety=25;s[item]=1;
    const next=step(s,'use',{store:'home',item});assert.equal(next.satiety,25+n);
  }
  const s=E.create();s.satiety=20;assert.equal(step(s,'use',{store:'home',item:'water'}).satiety,20);
  delete s.satiety;delete s.hunt;const old=E.hydrate(s);
  assert.equal(old.satiety,85);assert.equal(old.hunt.cool,0);
  assert.equal(E.hydrate({...old,satiety:101}),null);
});
test('从家具四周测量交互距离，与固定落脚点无关',()=>{
  let total=0;
  for(const z of Object.keys(S.catalog)){
    const s=E.create();
    s.zone=F.rooms[z]?.parent||z;s.search.inside=F.rooms[z]?z:'';
    if(s.zone!=='dorm')s.location='corridor';
    const list=window.Campus.spots(s);
    for(const p of list){
      assert.ok(p.rect.every(Number.isFinite));
      assert.equal(window.Campus.distance(p.rect,p.x,p.y),0,p.id+' '+z);
      if(!p.id.startsWith('cache'))continue;
      total++;
      const [x,y,w,h]=p.rect;
      for(const [a,b] of [[x-5,p.y],[x+w+5,p.y],[p.x,y-5],[p.x,y+h+5]]){
        assert.equal(window.Campus.distance(p.rect,a,b),5);
      }
    }
  }
  assert.equal(total,174);
});
test('打开 404 储物柜并反复存取，不消耗时间、体力或触发凭单',()=>{
  const original=E.create({power:'farm'});
  let s=step(original,'storage');
  assert.equal(s.counted,true);
  for(const item of ['food','water','coffee','wood']){
    const n=s[item];
    s=step(s,'pack',item);assert.equal(s.bag[item],1);assert.equal(s[item],n-1);
    s=step(s,'unpack',item);assert.equal(s.bag[item],0);assert.equal(s[item],n);
  }
  s=step(s,'storage');
  assert.deepEqual(s.breakfast,original.breakfast);
  assert.deepEqual([s.hour,s.energy,s.thirst,s.satiety],[8,85,15,85]);
  assert.equal(E.apply(step(s,'depart'),'storage').ok,false);
});
test('口渴旧档及重生点迁移，不接收异常数值',()=>{
  const s=E.create({power:'rewind'});delete s.thirst;
  const {power,...anchor}=s;s.power={id:'rewind',day:0,anchor};
  const old=E.hydrate(s);
  assert.equal(old.thirst,15);assert.equal(old.power.refuge,'dorm');assert.equal(old.power.anchor,undefined);
  for(const thirst of [-1,101,null,'50'])assert.equal(E.hydrate({...old,thirst}),null);
});
test('饮水、鱼汤和咖啡在满体力时也能手动解渴',()=>{
  for(const [item,n] of [['water',60],['soup',30],['coffee',12]]){
    const s=Object.assign(E.create(),{thirst:80,energy:100,satiety:40,[item]:1});
    const after=step(s,'use',{item,store:'home'});
    assert.deepEqual([after[item],after.hour,after.thirst,after.satiety],[0,8,80-n,item==='soup'?85:40]);
  }
});
test('缺水只看口渴度，跨夜最后半小时手动饮水仍能及时生效',()=>{
  const s=Object.assign(E.create(),{hour:23.5,thirst:100,door:100,hp:15});
  const dry=step(s,'wait');
  assert.equal(dry.death.cause,'thirst');assert.equal(dry.water,4);
  const wet=step(s,'use',{store:'home',item:'water'});
  assert.deepEqual([wet.hp,wet.water,wet.thirst,wet.food,wet.hour],[15,3,40,3,23.5]);
  const midnight=step(wet,'wait');
  assert.deepEqual([midnight.hp,midnight.thirst,midnight.day],[20,42,2]);
  const none=step({...s,water:0,food:0,thirst:0},'rest');
  assert.deepEqual([none.water,none.food,none.hp,none.energy],[0,0,36,100]);
});
test('外出喝背包里的水不动仓库，休息本身不消耗水',()=>{
  let s=at('yard');Object.assign(s,{energy:10,thirst:70});s.bag.water=1;
  s=step(s,'bench');assert.equal(s.energy,10);
  s=step(s,'use',{item:'water',store:'bag'});
  assert.deepEqual([s.thirst,s.water,s.bag.water,s.energy],[14,4,0,25]);
  assert.equal(step(s,'bench').energy,50);
});

function knockDown(){
  const s=play(E.create(),'equip','depart','engage');
  s.duel.hp=1;
  return step(s,'impact',{slot:0,point:{x:220,y:221,face:1}});
}
const pocket={zone:'hall',box:'body1',part:0};
function reveal(s,p){
  return step(step(s,'unseal',p),'uncover',p);
}
test('现场搜身逐格取物，往返和跨夜保留未取物资，只清理空尸体',()=>{
  let s=knockDown();
  assert.equal(s.bag.scrap,0);
  assert.equal(S.bodies(s).length,1);
  const item=S.bodies(s)[0].item;
  s=step(reveal(s,pocket),'pick',pocket);
  assert.equal(s.bag.scrap,1);
  s=play(s,'return','depart');
  assert.ok(!E.apply(s,'pick',pocket).ok);
  s=step({...s,hour:23.5,door:100},'wait');
  assert.deepEqual(S.bodies(s)[0].steps,[3,0]);
  const p={...pocket,part:1};
  s=step(reveal(s,p),'pick',p);
  assert.equal(s.bag[item],1);
  assert.equal(S.count(s,'hall'),0);
  s=step({...s,hour:23.5,door:100},'wait');
  assert.equal(s.search.bodies.length,0);
  assert.equal(s.bag[item],1);
  assert.ok(!E.apply(s,'unseal',p).ok);
});
test('满包保留已翻出的随身物品，腾出空格回来能取且只能取一次',()=>{
  let s=knockDown();
  s.search.bodies[0].item='cloth';
  E.D.add(s.bag,Object.fromEntries(E.D.keys.slice(4,12).map(k=>[k,1])));
  const p={...pocket,part:1};
  s=reveal(s,p);
  assert.match(E.apply(s,'pick',p).reason,/已满/);
  s=step(step(step(s,'return'),'unpack','rice'),'depart');
  s=step(s,'pick',p);
  assert.equal(s.bag.cloth,1);
  assert.ok(!E.apply(s,'pick',p).ok);
});
test('旧档缺少尸体记录可读取，异常编号、造型和搜身进度拒绝加载',()=>{
  const s=knockDown();
  for(const field of [{id:'body2'},{variant:'none'},{steps:[0,4]}]){
    const bad=structuredClone(s);
    Object.assign(bad.search.bodies[0],field);
    assert.equal(E.hydrate(bad),null);
  }
  delete s.search.bodies;
  assert.deepEqual(E.hydrate(s).search.bodies,[]);
});
test('同处击倒两名追兵分别留尸，追击中和隔墙不能搜身',()=>{
  let s=step(at('metro'),'engage');
  s.duel.hp=1;s.hunt.wings[0].hp=1;
  const point={x:220,y:221,face:1},p={...pocket,zone:'metro'};
  s=step(s,'impact',{slot:1,point});
  assert.ok(!E.apply(s,'unseal',p).ok);
  s=step(s,'impact',{slot:0,point});
  const bodies=S.bodies(s);
  assert.deepEqual(bodies.map(b=>b.variant),['market','metro']);
  assert.notEqual(bodies[0].id,bodies[1].id);
  assert.notDeepEqual([bodies[0].x,bodies[0].y],[bodies[1].x,bodies[1].y]);
  s=step(s,'enterRoom','metro1');
  assert.equal(S.bodies(s).length,0);
  assert.ok(!E.apply(s,'unseal',p).ok);
  s=step(s,'leaveRoom');
  assert.deepEqual(S.bodies(s),bodies);
  assert.ok(E.apply(s,'unseal',p).ok);
});
test('击退硬直和扑击预警不能触发追兵脱离',()=>{
  for(const phase of ['recover','warn']){
    const s=step(E.create(),'depart'),group=Pursuit.group(s);
    group[0].delay=0;group[0].x=460;group[0].phaseFor(phase,1600);
    s.hunt.lost=H.escape-10;s.hunt.travel=80;
    const event=Pursuit.advance(group,s,40,{x:100,y:220},()=>true,()=>[],0);
    assert.notEqual(event.kind,'escaped');
    assert.equal(s.hunt.lost,0);
  }
});
