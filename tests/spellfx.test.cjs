const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine'),{L,H}=E,fx=require('../spellfx');
function boss(){
  const s=E.apply(E.create(),'depart').state;
  s.threat='boss';H.begin(s,E.ENEMIES);s.hp=32;s.energy=38;
  return s;
}
function cast(s,slot=0){
  const result=E.apply(s,'cast',{slot});
  assert.equal(result.ok,true,result.reason);
  assert.deepEqual(E.hydrate(result.state),result.state);
  return result.state;
}
for(const id of Object.keys(L.skills)){
  test(id+' / 冷却边界、重复施放、五阶数值',()=>{
    let prev=0;
    for(let q=0;q<5;q++){
      let s=boss();L.learn(s,{id,q});
      const m=L.move(s,id);assert.ok(m.value>prev);prev=m.value;
      s=cast(s);
      const gain=id==='aid'?s.hp-32:id==='breath'?s.energy-38:id==='wind'?s.hunt.immune/1000:s.lastClash.damage;
      assert.equal(gain,m.value);
      H.tick(s,m.cd-1,0,false);
      s=E.hydrate(s);
      assert.equal(L.move(s,id).remaining,1);
      const early=E.apply(s,'cast',{slot:0});assert.equal(early.ok,false);assert.equal(early.state,s);
      H.tick(s,1,0,false);
      assert.equal(L.move(s,id).remaining,0);
      s=cast(s);assert.equal(L.move(s,id).remaining,m.cd);
      if(s.lastClash.damage)assert.equal(s.duel.hp,E.ENEMIES.boss.hp-2*m.value);
    }
  });
}
test('施放多个技能，独立冷却，换目标和切场景均保留',()=>{
  let s=boss();
  L.learn(s,{id:'bolt',q:4});L.learn(s,{id:'wind',q:1});
  s=cast(s);H.tick(s,1000,0,false);s=cast(s,1);
  H.tick(s,2000,0,false);
  assert.equal(L.move(s,'bolt').remaining,0);assert.equal(L.move(s,'wind').remaining,8000);
  s=cast(s);H.reset(s);s.threat=null;L.tick(s,500);
  assert.equal(L.move(s,'bolt').remaining,2500);
  s=E.apply(s,'bindSkill',{id:'wind',i:0}).state;
  assert.equal(s.life.bar[0],'wind');assert.equal(L.move(s,'wind').remaining,7500);
  L.tick(s,7500);assert.deepEqual(s.life.cooldowns,{});
});
test('兼容上一版战斗和门外守卫的已用技能，坏档拒绝',()=>{
  let s=boss();L.learn(s,{id:'wind',q:4});s.hunt.used=['wind'];s.hunt.immune=5400;
  delete s.life.cooldowns;
  s=E.hydrate(s);assert.equal(s.life.cooldowns.wind,10000);assert.ok(!s.hunt.used);
  H.tick(s,10000,0,false);s=cast(s);assert.equal(s.hunt.immune,6000);
  const old=E.apply(s,'enterRoom','402').state;
  old.search.guard.hunt.used=['wind'];delete old.life.cooldowns;
  assert.equal(E.hydrate(old).life.cooldowns.wind,10000);
  for(const cd of [{wind:-1},{bolt:3001},{none:3000},null,[]]){
    s.life.cooldowns=cd;assert.equal(E.hydrate(s),null);
  }
});
test('8 套姿势和特效，双朝向、五品质、减弱震动模式及收尾无异常',()=>{
  const poseSet=new Set(),signatures=new Set();
  for(const id of Object.keys(L.skills)){
    const a={x:200,y:240};let last=0;
    for(let q=0;q<5;q++){
      for(const reduced of [false,true])for(const dx of [0,150,-80]){
        const z={x:200+dx,y:240};
        const f=fx.create(id,q,E.D.G.tiers[q].color,a,[z],{damage:20},reduced);
        const ops=[];let depth=0;
        const c=new Proxy({},{get(o,k){return (...args)=>{
          if(k==='save')depth++;if(k==='restore')depth--;
          for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n));
          if(k==='ellipse')assert.ok(args[2]>=0&&args[3]>=0);
          ops.push(k);
          if(k==='createRadialGradient')return {addColorStop(){}};
        }}});
        for(const age of [0,100,185,312,481,f.duration-1]){
          f.age=age;const pose=fx.pose(f);
          if(pose)fx.hands(c,pose,{},'#ddd',true);
          fx.draw(c,f,a);assert.equal(depth,0);
          if(age===185&&!reduced)poseSet.add(JSON.stringify([pose.hands,pose.lean,pose.lift,pose.stride]));
        }
        assert.equal(fx.pose(f),null);
        if(!reduced&&dx===150){
          assert.ok(ops.length>last,id+' tier '+q);last=ops.length;
          if(q===4)signatures.add(ops.join(','));
        }
      }
    }
  }
  assert.equal(poseSet.size,8);assert.equal(signatures.size,8);
});
test('震荡波结算各目标实际伤害，侧翼存活与存档一致',()=>{
  let s=E.apply(E.create(),'depart').state;
  s.noise=90;H.begin(s,E.ENEMIES);
  assert.equal(s.hunt.wings.length,2);
  s.hunt.wings[0].hp=3;
  L.learn(s,{id:'wave',q:1});
  s=cast(s);
  assert.deepEqual(s.lastClash.splash,[2,17]);assert.equal(s.hunt.wings[0].hp,1);
});
test('疾风步与闪避各计时，持续期间抵挡扑击',()=>{
  let s=boss();L.learn(s,{id:'wind',q:3});
  s=cast(s);H.tick(s,2200,0,false);assert.equal(s.hunt.wind,2800);
  assert.equal(E.apply(s,'impact').ok,false);
  s=E.apply(s,'dodge').state;assert.equal(s.hunt.wind,2800);
  H.tick(s,2800,0,false);assert.equal(s.hunt.immune,0);
  assert.equal(E.apply(s,'impact').ok,true);assert.equal(L.move(s,'wind').remaining,5000);
});
