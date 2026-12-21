const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine'),{H,L,D}=E,Bar=require('../skillbar'),K=require('../controls');

test('八个技能与独立冲刺各有独立图形，五档边框与当前效果值一致',()=>{
  const ids=Object.keys(L.skills),unique=new Set();
  for(const id of [...ids,'sprint']){
    const svg=Bar.icon(id);assert.match(svg,/<svg/);unique.add(svg.replace(/#[a-f0-9]{6}/gi,''));
    if(id==='sprint')continue;
    const s=E.create();
    for(let q=0;q<5;q++){
      L.learn(s,{id,q});const m=L.move(s,id),tip=Bar.info(s,id);
      assert.equal(tip.name,m.name);assert.equal(tip.grade,D.G.tiers[q].name);
      assert.equal(tip.color,D.G.tiers[q].color);assert.equal(tip.cd,m.cd);
      assert.equal(tip.energy,m.energy);assert.ok(tip.detail.includes(String(m.value)));
    }
  }
  assert.equal(unique.size,9);
});

test('冲刺不占技能槽、不触发无伤，独立消耗和冷却可读档',()=>{
  let s=E.apply(E.create(),'depart').state;
  for(const id of ['bolt','aid','frost','wind'])L.learn(s,{id,q:1});
  const bar=s.life.bar.slice();s.energy=20;
  s=E.apply(s,'sprint').state;
  assert.equal(s.energy,10);assert.equal(s.hunt.immune,0);assert.equal(s.hunt.cool,0);
  assert.deepEqual(s.life.bar,bar);assert.ok(s.threat);
  H.tick(s,2499,0,false);s=E.hydrate(s);assert.equal(s.life.sprintMs,1);
  const blocked=E.apply(s,'sprint');assert.ok(!blocked.ok);assert.equal(blocked.state,s);
  H.tick(s,1,0,false);s=E.apply(s,'sprint').state;
  assert.equal(s.energy,0);H.tick(s,2500,0,false);
  assert.ok(!E.apply(s,'sprint').ok);assert.ok(!E.hydrate({...s,life:{...s.life,sprintMs:2501}}));
});
test('按方向和面向冲刺，帧率与斜向不影响总距离',()=>{
  for(const dt of [8,16,33,40])for(const keys of [{},{ArrowRight:true},{d:true,w:true}]){
    const a={x:0,y:0,dir:'left'},path=H.sprintPath(a,keys,()=>true);
    H.advanceSprint(a,path,dt,()=>true);
    assert.ok(Math.abs(a.x)>0&&Math.abs(a.x)<108);
    for(let i=0;i<40;i++)if(!H.advanceSprint(a,path,dt,()=>true))break;
    assert.ok(Math.abs(Math.hypot(a.x,a.y)-108)<1e-6);
    assert.equal(Math.sign(a.x),keys.ArrowRight||keys.d?1:-1);
    if(keys.w)assert.ok(a.y<0);
  }
});
test('近墙不启动，不能穿过窄墙或冲刺中新出现的障碍',()=>{
  const a={x:0,y:1,dir:'right'};
  assert.equal(H.sprintPath(a,{},x=>x<12),null);
  const path=H.sprintPath(a,{},x=>x!==48);
  assert.equal(path.reach,47);assert.equal(H.advanceSprint(a,path,200,x=>x<30),false);
  assert.equal(a.x,29);
});
test('旧存档自定义 Shift 键保留，探索、战斗和搜寻按键互不冲突',()=>{
  assert.equal(K.translate(K.defaults,' ','p'),'');assert.equal(K.translate(K.defaults,' ','c'),' ');
  assert.equal(K.translate(K.defaults,'Shift','s'),'Shift');
  const old=K.load(JSON.stringify({map:'Shift',bag:'i'}));
  assert.equal(old.map,'Shift');assert.equal(old.bag,'i');assert.notEqual(old.sprint,'Shift');
  assert.equal(K.translate(old,old.sprint,'c'),'Shift');
});
test('宿舍、室外和室内都能原地休息，恢复取决于开始时的饱食与口渴',()=>{
  const dorm=E.create({power:'gate'}),roof=E.apply(dorm,'power','roof').state;
  const room=E.apply(roof,'enterRoom','roof1').state;assert.equal(room.search.inside,'roof1');
  for(const loc of [dorm,roof,room]){
    for(const [satiety,thirst,expected] of [[50,50,46],[49,50,30],[50,51,30]]){
      const s={...loc,satiety,thirst,energy:30};
      const r=E.apply(s,'breathe');assert.ok(r.ok,r.reason);assert.equal(r.state.hour,s.hour+.5);
      assert.equal(r.state.energy,expected);assert.equal(r.state.search.inside,s.search.inside);
      assert.deepEqual(E.hydrate(r.state),r.state);
    }
  }
});
