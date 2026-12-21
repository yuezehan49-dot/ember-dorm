const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('../engine.js');
function play(state,...steps){
  for(const step of steps){
    const result=require('./search-steps.cjs')(state,step);
    assert.ok(result.ok,step+' '+result.reason);
    state=result.state;
    assert.deepEqual(E.hydrate(state),state,'save at '+step);
  }
  return state;
}
test('every route is bidirectional and reachable without gear on day one',()=>{
  const start=E.create(), queue=[start],seen=new Set();
  while(queue.length){
    const s=queue.shift();
    if(seen.has(s.zone))continue;
    seen.add(s.zone);
    for(const to of E.AREAS[s.zone].links){
      assert.ok(E.AREAS[to].links.includes(s.zone));
      const next=play(s,s.zone==='dorm'?'depart':to==='dorm'?'return':to==='stairs'?'stairs':'go_'+to);
      assert.equal(next.zone,to);
      assert.equal(next.hp,100);queue.push(next);
    }
  }
  assert.equal(seen.size,20);
});
test('carry supplies between buildings, then bring everything back once',()=>{
  const s=play(E.create(),'depart','stairs','searchAll','go_roof','searchAll','stairs','go_yard','searchAll','go_clinic','searchAll','go_library','sneakPast','searchAll','go_canteen','sneakPast','searchAll','go_yard');
  assert.equal(E.apply(s,'gather').ok,false);
  assert.deepEqual([s.bag.food,s.bag.water,s.bag.scrap,s.bag.medicine],[6,5,5,3]);
  const home=play(s,'return');
  assert.deepEqual([home.food,home.water,home.scrap,home.medicine],[3,4,3,1]);assert.deepEqual(home.bag,s.bag);
  assert.equal(home.zone,'dorm');
});
test('402 first, then take the safe route through 403 and keep previous loot and breakfast',()=>{
  const a=play(E.create(),'inventory','tearTicket','depart','switchRoom','sneakPast','careful');
  assert.equal(a.encounter,false);
  const b=play(a,'switchRoom','sneakPast','careful');
  assert.equal(b.bag.food,4);assert.equal(b.breakfast.found,2);
  const s=play(b,'negotiate','stairs','go_roof','return');
  assert.ok(s.breakfast.home);assert.equal(s.hp,100);assert.deepEqual([s.food,s.bag.food],[4,4]);
});
test('dangerous sites can be left and searched after sneaking',()=>{
  const s=play(E.create(),'depart','stairs','go_yard','go_library');
  assert.ok(s.threat);assert.equal(E.apply(s,'fight').ok,false);
  assert.equal(E.apply(s,'gather').ok,false);
  assert.equal(play(s,'go_clinic').threat,null);
  assert.equal(play(s,'sneakPast','searchAll','return').hp,100);
});
test('field food and water remain in the bag at midnight and no remote breach damages the player',()=>{
  const s=play(E.create(),'depart','stairs','go_yard','searchAll');
  s.hour=23.5;s.food=s.water=0;s.door=1;
  const a=play(s,'breathe');assert.equal(a.hp,100);assert.equal(a.bag.food+a.bag.water,s.bag.food+s.bag.water);
});
function checkDeath(s,id,cause){
  const end=play(s,id);
  assert.equal(end.dead,true);assert.equal(end.hp,0);assert.equal(end.death.cause,cause);
  assert.equal(end.death.zone,s.zone);assert.deepEqual(end.death,end.wounds[0]);
  assert.deepEqual(E.actions(end),[]);assert.equal(E.apply(end,'wait').ok,false);
  return end;
}
test('attack intent identifies the fatal bite, scratch and failed escape',()=>{
  const s=play(E.create(),'equip','depart','fight');
  s.hp=3;s.combat.distance=1;
  checkDeath(s,'guard','claw');checkDeath(s,'flee','claw');
  s.combat.turn=1;
  const end=checkDeath(s,'guard','bite');
  assert.equal(end.death.enemy,'walker');assert.equal(end.death.before,3);
});
test('the first fatal cause wins even if hunger, thirst and breach coincide',()=>{
  const s=E.create();s.hour=23.5;s.hp=15;s.door=1;s.satiety=0;s.thirst=100;
  checkDeath(s,'sleep','hunger');s.satiety=75;checkDeath(s,'sleep','thirst');
  s.thirst=15;assert.equal(checkDeath(s,'sleep','breach').death.recovery,5);
});
test('failed withdrawal never teleports home or credits the bag',()=>{
  const s=play(E.create(),'equip','depart','pry','negotiate');s.hp=5;
  const end=checkDeath(s,'return','ambush');
  assert.equal(end.food,3);assert.equal(end.bag.food,3);
});
test('environment and fatigue deaths are distinct and do not award posthumous loot',()=>{
  const s=play(E.create(),'equip','depart');s.hp=2;
  checkDeath(s,'pry','search');s.energy=1;checkDeath(s,'wait','fatigue');
  const a=play(s,'stairs','go_yard','go_library','breathe','sneakPast');
  assert.equal(checkDeath(a,'salvage','rubble').bag.scrap,0);
  const b=play(E.create(),'equip','depart','pry');b.hp=2;checkDeath(b,'backAway','glass');
});
test('old saves restore the right location and do not invent a death cause',()=>{
  for(const s of [E.create(),play(E.create(),'equip','depart','fight')]){
    const zone=s.zone;
    for(const k of ['zone','death','wounds','taken','visited'])delete s[k];
    assert.equal(E.hydrate(s).zone,zone);
    s.dead=true;s.hp=0;assert.equal(E.hydrate(s).death,null);
  }
});
