const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('../engine.js'),Pursuit=require('../pursuit.js');
const play=(s,...ids)=>ids.reduce((a,id)=>{
  const r=require('./search-steps.cjs')(a,id);assert.ok(r.ok,id);assert.deepEqual(E.hydrate(r.state),r.state);return r.state;
},s);
const hall=()=>play(E.create(),'depart');
test('金手指可直接唤醒，撕票只发一份，403 只扣一次',()=>{
  const s=play(E.create(),'awaken','tearTicket');
  assert.equal(s.hour,8);assert.equal(s.food,4);
  for(const id of ['awaken','tearTicket','inventory'])assert.equal(E.apply(s,id).ok,false);
  assert.equal(play(s,'depart','dodge','breakAway','careful').bag.food,2);
});
for(const enemy of ['walker','runner'])test(enemy+' 主动逼近，警示后扑向锁定位置，移开能避开',()=>{
  for(const move of [false,true]){
    const z=new Pursuit({threat:enemy}),a={x:115,y:220},events=[];
    for(let i=0;i<200;i++){
      const event=z.step(50,a,()=>true,()=>[],false);
      if(!event)continue;
      events.push(event);
      if(event!=='warn')break;
      assert.ok(Math.hypot(z.x-a.x,z.y-a.y)<z.variant.reach);
      if(move)a.y+=68;
    }
    assert.deepEqual(events,['warn',move?'miss':'hit']);
  }
});
test('未回应会被咬，空格短暂无伤并保持追击，非击杀',()=>{
  const s=hall();assert.equal(play(s,'impact').hp,84);
  const d=play(s,'dodge');assert.equal(d.hp,100);assert.equal(d.threat,'walker');assert.equal(d.kills,0);
  assert.equal(E.apply(d,'impact').ok,false);
  assert.equal(play(d,'return','depart').threat,'walker');
});
test('空手和装备状态均能迎战，击退后不再追击',()=>{
  for(let s of [hall(),play(E.create(),'equip','depart')]){
    s=play(s,'engage');assert.equal(s.duel.hp,62);
    for(let i=0;i<8&&s.threat;i++)s=play(s,'impact');
    assert.equal(s.kills,1);assert.equal(s.bag.scrap,0);assert.equal(s.search.bodies.length,1);
    assert.equal(play(s,'return','depart').threat,null);
  }
});
test('致命扑咬先于反击，不能死后领奖励',()=>{
  const s=play(hall(),'engage');s.hp=2;s.duel.hp=1;
  const d=play(s,'impact');assert.equal(d.death.cause,'bite');assert.equal(d.kills,0);
});
test('午夜预测和实际结算一致',()=>{
  for(const s of [E.create(),hall()])for(const food of [0,1])for(const water of [0,1])for(const door of [5,50]){
    Object.assign(s,{food,water,door,hour:23.5,hp:85});
    assert.equal(play(s,'wait').hp,E.forecast(s).hp);
  }
});
