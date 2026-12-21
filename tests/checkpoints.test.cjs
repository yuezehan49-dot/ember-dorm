const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine'),Saves=require('../saves'),{D,F,L}=E;
const window={DormEngine:E};
require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../art'),'utf8'),{window});
const scene=()=>Object.create(window.DormArt.Scene.prototype,{actor:{value:{}}});
const json=JSON.stringify;
const step=(s,id,p)=>{
  const r=E.apply(s,id,p);
  assert.ok(r.ok,id+' '+r.reason);assert.deepEqual(E.hydrate(json(r.state)),r.state,id);
  return r.state;
};
const power=(s,value)=>step(s,'power',value);
const wait=(s,n)=>{while(n--)s=step(s,'wait');return s;};
const vault=()=>{
  const data=new Map(),db={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  return {db,data,open:()=>Saves.slots(()=>db,'game',E.hydrate)};
};
const point=(s,x,y,dir='left')=>({zone:s.zone,room:F.inside(s),x,y,dir});
test('58 个场景按浮点坐标和朝向还原，清除旧路程、位移和冲刺',()=>{
  let n=0;
  const a=scene();
  for(const z of D.layout){
    const out=z==='dorm'?E.create():power(E.create({power:'gate'}),z);
    for(const room of ['',...(F.links[z]||[])]){
      const s=room?step(out,'enterRoom',room):out;
      a.enter(s);
      const {x,y}=a.actor;s.position=point(s,x+6.875,y-3.5);
      a.sprint={};a.dash={};a.path=[{x:0,y:0}];
      a.enter(E.hydrate(json(s)));
      assert.equal(json(a.position()),json(s.position),room||z);assert.equal(a.path.length,0);
      assert.equal(a.sprint,null);assert.equal(a.dash,null);n++;
    }
  }
  assert.equal(n,58);
});
test('旧档、碰撞和跨场景失配只回退坐标；切区和进出门不继承旧坐标',()=>{
  const s=E.create();s.food=99;
  for(const p of [undefined,null,point(s,84,166),point(s,1e6,1),point(s,320,240,'?'),{...point(s,320,240),room:'403'}]){
    const old=E.hydrate({...s,position:p});assert.equal(old.position,undefined);assert.equal(old.food,99);
    const a=scene();a.enter(old);assert.equal(a.actor.y,280);
  }
  s.position=point(s,242,235);
  const hall=step(s,'depart');assert.equal(hall.position,undefined);
  hall.position=point(hall,140,226);
  const room=step(hall,'enterRoom','402');assert.equal(room.position,undefined);
  room.position=point(room,345,295);
  assert.equal(step(room,'leaveRoom').position,undefined);
});
test('原键与备份直接作为 01，三份进度独立，覆盖和恢复只作用于选中档',()=>{
  const {db,open}=vault();
  const old=E.create({name:'原记录'});db.setItem('game',json(old));db.setItem('game-backup',json(old));
  const b=open();assert.deepEqual(b.current.state,old);
  for(const i of [1,2]){
    const s=E.create({name:'角色'+i,power:i===1?'farm':'clone'});s.food=26+i;
    s.position=point(s,300+i,245);
    assert.ok(b.write(i,s).state);assert.equal(b.active,i);
    s.food=900;assert.notEqual(b.current.state.food,900);
    assert.equal(b.current.save({...b.current.state,food:36+i}),'');
  }
  assert.equal(open().active,2);assert.equal(db.getItem('game'),json(old));
  assert.ok(!b.write(0,b.current.state).state);assert.ok(!b.write(3,old,true).state);
  for(const i of [0,2,1]){
    const s=open().load(i).state;assert.equal(s.name,i?'角色'+i:'原记录');
    if(i){assert.equal(s.food,36+i);assert.equal(s.position.x,300+i);}
  }
  db.setItem('game-2','{');
  const recovered=open();assert.ok(recovered.current.recovered);assert.equal(recovered.current.state.food,27);
  assert.ok(recovered.write(1,E.create({name:'替换'}),true).state);
  assert.equal(open().current.state.name,'替换');assert.equal(open().load(2).state.food,38);
  assert.equal(db.getItem('game'),json(old));assert.equal(db.getItem('game-backup'),json(old));
});
test('存储写入失败、另一窗口写入、读取空位均不切换或破坏旧档',()=>{
  const {db,open}=vault(),a=open(),b=open();
  assert.ok(a.write(0,E.create()).state);
  assert.match(b.write(0,E.create({name:'另一窗口'}),true).warning,/别处/);
  assert.ok(!a.load(1).state);assert.equal(a.active,0);
  db.setItem=()=>{throw Error('quota')};
  assert.ok(!a.write(1,E.create()).state);assert.equal(a.active,0);
  assert.equal(open().current.state.name,'林晚');
});
test('三个存档各自回溯一小时，角色坐标、物资、故事和消耗次数互不影响',()=>{
  const {open}=vault();
  for(let i=0;i<3;i++){
    let s=wait(E.create({name:'穿越者'+i,power:'rewind'}),1+i);
    s.position=point(s,290+i,246);s.food=7+i;s.base.echo=i;
    s=step(s,'wait');s.food=30;s.base.echo=4;s=step(s,'depart');s.hp=1;
    assert.ok(open().write(i,s).state);
  }
  for(const i of [2,0,1]){
    const bank=open(),s=bank.load(i).state,back=step(s,'impact');
    assert.equal(back.hour,s.hour-1);assert.equal(back.zone,'dorm');assert.equal(back.position.x,290+i);
    assert.equal(back.food,7+i);assert.equal(back.base.echo,i);assert.equal(back.power.day,1);
    assert.equal(bank.current.save(back),'');
    assert.equal(open().current.state.power.day,1);assert.equal(open().current.state.food,7+i);
    const again=step(back,'depart');again.hp=1;assert.ok(step(again,'impact').dead);
  }
});
test('开局、旧档晚期、历史不足均原地保命，旧手动锚点不再把进度清回开局',()=>{
  for(const late of [false,true]){
    const s=step(E.create({power:'rewind'}),'depart');
    if(late){
      const {power,...anchor}=E.create({power:'rewind'});
      s.power={id:'rewind',day:0,anchor};s.day=8;s.hour=17;s.nights=7;
    }
    s.position=point(s,222,207);s.hp=1;s.food=22;s.energy=1;
    const a=step(E.hydrate(s),'impact');
    assert.equal(a.food,22);assert.equal(a.hour,s.hour);assert.equal(a.day,s.day);assert.equal(a.hp,50);
    assert.equal(a.energy,30);assert.deepEqual(a.position,s.position);assert.equal(a.threat,null);
    assert.match(a.notice,/历史不足/);
  }
});
test('睡眠中午夜遭破门，回到 23 时，正常睡醒也有跨夜历史',()=>{
  const s=E.create({power:'rewind'});s.hour=20;s.hp=1;s.door=1;
  const back=step(s,'sleep');
  assert.deepEqual([back.day,back.hour,back.dead,back.door],[1,23,false,1]);
  assert.equal(back.satiety,s.satiety-6);assert.equal(back.thirst,s.thirst+12);
  const ok=step(E.create({power:'rewind'}),'sleep');
  const prior=E.rewindPoint(ok);assert.equal(prior.day,2);assert.equal(prior.hour,7);
  assert.equal(prior.door,ok.door);assert.equal(prior.power,undefined);
});
test('跨午夜仍能回到昨天，连续行动只留两个历史，不套叠',()=>{
  let s=E.create({power:'rewind'});s.hour=17;s.door=100;
  s=wait(s,14);s=step(s,'depart');s.hp=1;
  assert.equal(s.power.history.length,2);assert.ok(s.power.history.every(v=>!v.power));
  const back=step(s,'impact');assert.equal(back.day,1);assert.equal(back.hour,23.5);
});
test('三块随身田可种植、读档、收获和下厨，不能提前收或重复收',()=>{
  let s=power(E.create({power:'farm'}),'pick');assert.equal(s.seed,2);
  s.bag.seed=1;s.greens=s.rice=0;
  for(const k of ['greens','herb','rice'])s=power(s,'grow_'+k);
  assert.equal(D.total(s,'seed'),0);assert.equal(s.hour,8);
  assert.ok(!E.apply(s,'power','grow_herb').ok);assert.ok(!E.apply(s,'power','reap0').ok);
  s=wait(s,8);s=power(E.hydrate(s),'reap0');assert.equal(s.greens,3);
  assert.ok(!E.apply(s,'power','reap0').ok);s=wait(s,4);s=power(s,'reap1');assert.equal(s.herb,2);
  s=wait(s,4);s=power(s,'reap2');assert.equal(s.rice,3);
  s=step(s,'cook_meal');assert.equal(s.bag.food,5);
  assert.equal(s.rice,2);assert.equal(s.greens,2);
  s=step(s,'make','wrap');assert.equal(s.herb,0);
});
test('农场满包回柜，天台温棚四小时成熟，篡改作物不可读取',()=>{
  let s=power(power(E.create({power:'farm'}),'pick'),'grow_greens');
  const bad=structuredClone(s);bad.power.crops[0].kind='axe';assert.equal(E.hydrate(bad),null);
  s.greens=0;
  s=step(wait(s,8),'depart');
  for(const k of ['seed','coffee','wood','herb','rice','kit','wire','tape'])s.bag[k]=1;
  s=power(s,'reap0');assert.equal(s.greens,3);assert.ok(!s.bag.greens);
  s=step(step(s,'stairs'),'go_roof');s.bag.water=1;
  s=step(s,'sow0');assert.equal(s.life.beds[0]-L.time(s),4);
});
test('复刻扩展材料保留来源，任意门免伏击回程，隐身无声快搜，收仓预报',()=>{
  const c=E.create({power:'clone'});c.bag.blade=3;
  assert.equal(power(c,'blade').bag.blade,5);c.axe=1;assert.ok(!E.apply(c,'power','axe').ok);
  let s=power(E.create({power:'gate'}),'library');s.noise=100;s.bag.greens=3;
  s=power(E.hydrate(s),'back');assert.equal(s.zone,'dorm');assert.equal(s.hour,8);assert.equal(s.hp,100);
  assert.equal(s.bag.greens,3);assert.equal(s.returns,1);assert.equal(s.threat,null);
  assert.ok(!E.apply(step(s,'depart'),'power','back').ok);
  const h=step(E.create({power:'hush'}),'depart');h.noise=80;
  const stealth=power(h,'hide');assert.equal(stealth.noise,0);
  assert.equal(step(stealth,'unseal',{zone:'hall',box:0,part:0,fast:true}).noise,0);
  const v=E.create({power:'vault'});
  assert.ok(E.ability(v).options.find(o=>o.value==='canteen').label.includes('口粮'));
  assert.deepEqual(v.search.boxes,{});
});
