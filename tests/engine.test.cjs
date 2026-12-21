const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../engine.js');
function act(s, id, payload) { const r = require('./search-steps.cjs')(s, id, payload); assert.equal(r.ok, true, `${id}: ${r.reason}`); return r.state; }
function prepare(options = {}) {
  let s = E.create(options);
  for (const id of ['inventory', 'equip', 'fortify', 'observe', 'talk', 'sleep', 'sleep']) s = act(s, id);
  assert.equal(s.nights, 2); assert.ok(s.hp > 0); assert.ok(s.door > 0);
  return s;
}
function excursion(s) {
  s = act(s, 'depart');
  if (s.traits.includes('calm')) s = act(s, 'peek');
  s = act(s, s.weapon === 'pipe' ? 'pry' : 'quiet');
  if (s.encounter) s = act(s, s.look === 'fierce' ? 'intimidate' : 'negotiate');
  return act(s, 'return');
}
const tags = Object.keys(E.TRAITS);
for (const look of ['student', 'fierce']) for (const weapon of ['pipe', 'knife']) {
  for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) {
    for (const route of ['solo', 'students', 'security']) {
      test(`safe full loop: ${look}/${weapon}/${tags[i]}+${tags[j]}/${route}`, () => {
        let s = excursion(prepare({ look, weapon, traits: [tags[i], tags[j]] }));
        assert.equal(s.returns, 1); assert.ok(s.durability < 100);
        s = act(s, 'repair'); s = act(s, 'rest');
        s = excursion(s); assert.equal(s.cycle, true); assert.equal(s.returns, 2);
        if(route==='security')s=act(s,'unpack','scrap');
        s = act(s, 'chooseRoute', route);
        s = act(s, { solo: 'soloStep', students: 'studentStep', security: 'securityStep' }[route]);
        assert.equal(s.dead, false); assert.equal(s.completed, true); assert.equal(s.milestone, true);
        assert.deepEqual(E.hydrate(JSON.stringify(s)), s);
      });
    }
  }
}
test('空手出门与下楼不扣血，能原路返回', () => {
  const out = act(E.create(), 'depart');
  assert.equal(out.zone,'hall'); assert.equal(out.hp,100);
  const stairs = act(out,'stairs'); assert.equal(stairs.zone,'stairs'); assert.equal(stairs.hp,100);
  assert.equal(act(act(stairs,'go_hall'),'return').zone,'dorm');
});
test('第一天出门不扣血，夜间门防仍然重要', () => {
  let s = act(E.create(), 'equip'); s = act(s, 'depart'); assert.equal(s.hp,100);
  s = E.create(); s = act(s, 'sleep'); s = act(s, 'sleep'); assert.ok(s.hp <= 35);
});
test('listening to the radio unlocks contacts without a mandatory excursion', () => {
  let s = prepare(); assert.equal(E.apply(s, 'chooseRoute', 'solo').ok, false);
  s = act(s, 'depart'); s = act(s, 'return'); assert.equal(s.returns, 0); assert.equal(s.trips, 1);
  assert.equal(E.apply(s, 'chooseRoute', 'students').ok, false);
  s = act(E.create(), 'listenRadio'); s = act(s, 'chooseRoute', 'students');
  assert.equal(s.trips, 0); assert.equal(s.route, 'students');
});
test('calm changes choices and reduces injury', () => {
  let s = act(prepare({ traits: ['calm', 'selfish'] }), 'depart');
  const unscouted = act(s, 'pry'); s = act(s, 'peek'); s = act(s, 'pry'); assert.ok(s.hp > unscouted.hp);
  const other = act(prepare({ traits: ['impulsive', 'selfish'] }), 'depart');
  assert.equal(E.actions(other).some(a => a.id === 'peek'), false);
});
test('helping the roommate trades food for defense, supplies and information', () => {
  let s = act(E.create(), 'inventory'); s = act(s, 'share');
  assert.equal(s.food, 2); assert.equal(s.support, 2); assert.equal(s.medicine, 2); assert.equal(s.info, 2);
  assert.equal(E.apply(s, 'share').ok, false);
});
test('impulsive search gains food and increases injuries', () => {
  const s = act(prepare({ traits: ['impulsive', 'selfish'] }), 'depart');
  const normal = act(s, 'pry'), rush = act(s, 'rushLoot');
  assert.equal(rush.bag.food, normal.bag.food + 1); assert.ok(rush.hp < normal.hp);
  assert.ok(rush.durability < normal.durability);
});
test('selfish choice changes loot and later faction cost', () => {
  let s = act(act(prepare({ traits: ['calm', 'selfish'] }), 'depart'), 'pry');
  const before = E.entryCost(s, 'students'); s = act(s, 'hideLoot'); assert.equal(s.bag.food, 5);
  assert.equal(E.entryCost(s, 'students').food, before.food + 1);
});
test('appearance changes both encounter options and entry cost', () => {
  const a = act(act(prepare({ look: 'student' }), 'depart'), 'pry');
  const b = act(act(prepare({ look: 'fierce' }), 'depart'), 'pry');
  assert.ok(E.actions(a).some(v => v.id === 'negotiate'));
  assert.ok(E.actions(b).some(v => v.id === 'intimidate'));
  assert.ok(E.entryCost(b, 'students').food > E.entryCost(a, 'students').food);
  assert.equal(a.hp, b.hp);
});
test('tool noise changes the return injury and weapons cannot use the wrong entry', () => {
  const pipe = excursion(prepare({ weapon: 'pipe' })), knife = excursion(prepare({ weapon: 'knife' }));
  assert.ok(pipe.hp < knife.hp);
  assert.equal(E.apply(act(prepare({ weapon: 'knife' }), 'depart'), 'pry').ok, false);
});
test('broken tools require materials and can be repaired at the dorm', () => {
  let s = prepare(); s.durability = 0;
  const out = act(s, 'depart'); assert.equal(out.location, 'corridor'); assert.equal(out.hp, s.hp); assert.equal(E.apply(out,'pry').ok,false);
  s = act(s, 'repair'); assert.equal(s.durability, 100);
  s.durability = 0; s.scrap = 0; assert.equal(E.apply(s, 'repair').ok, false);
});
test('late joining, exiting and rejoining have explicit costs', () => {
  let s = excursion(prepare()); s = act(s, 'chooseRoute', 'solo');
  const fee = E.entryCost(s, 'students'); assert.equal(fee.food, 2);
  s = act(s, 'chooseRoute', 'students'); const food = s.food, door = s.door;
  s = act(s, 'chooseRoute', 'solo'); assert.equal(s.food, food - 1); assert.equal(s.door, door - 10); assert.equal(s.debt, 1);
});
test('resources and actions cannot be duplicated, insufficient fees are rejected', () => {
  const s = act(E.create(), 'inventory'); const snap = JSON.stringify(s);
  assert.equal(E.apply(s, 'inventory').ok, false); assert.equal(JSON.stringify(s), snap);
  let out = act(act(prepare(), 'depart'), 'pry'); assert.equal(E.apply(out, 'pry').ok, false);
  out = act(out, 'negotiate'); out = act(out, 'return'); out.food = 0;
  assert.equal(E.apply(out, 'chooseRoute', 'students').ok, false);
});
test('a full loop requires repair and rest, not just crossing the doorway', () => {
  let s = excursion(prepare()); s = act(s, 'depart'); assert.equal(s.cycle, false);
});
test('helpful trait resolves the faction dispute without losing water', () => {
  let s = act(excursion(prepare()), 'chooseRoute', 'students'); const water = s.water, med = s.medicine;
  s = act(s, 'mediate'); assert.equal(s.water, water); assert.equal(s.medicine, med + 1); assert.equal(s.completed, true);
});
test('invalid save content is rejected and HTML-like names remain plain data', () => {
  assert.equal(E.hydrate('{broken'), null); assert.equal(E.hydrate('{}'), null);
  const s = E.create({ name: '<img src=x>' }); assert.equal(s.name, '<img src=x>');
  assert.deepEqual(E.hydrate(s), s); s.bag.water = NaN; assert.equal(E.hydrate(s), null);
});
test('lying down is available immediately and waiting keeps the lying posture', () => {
  let s = E.create(); const hour = s.hour, energy = s.energy;
  s = act(s, 'lieDown'); assert.equal(s.hour, hour); assert.equal(s.posture, 'lying');
  s = act(s, 'wait'); assert.equal(s.hour, hour + .5); assert.equal(s.posture, 'lying'); assert.equal(s.energy, energy + 8);
  const stored = E.hydrate(JSON.stringify(s)); assert.equal(stored.posture, 'lying');
  s = act(stored, 'standUp'); assert.equal(s.posture, 'standing'); assert.equal(s.hour, hour + .5);
});
test('chair, book, window and chat work without objectives or equipment', () => {
  let s = E.create();
  s = act(s, 'sitDown'); assert.equal(s.posture, 'sitting');
  s = act(s, 'readBook'); assert.equal(s.posture, 'sitting'); assert.equal(s.hour, 9);
  s = act(s, 'watchRain'); assert.equal(s.posture, 'window');
  s = act(s, 'chat'); assert.equal(s.posture, 'standing'); assert.equal(s.hour, 10);
  assert.equal(s.counted, false); assert.equal(s.equipped, false); assert.equal(s.info, 0);
});
test('waiting across midnight advances exactly one day without consuming supplies', () => {
  let s = act(act(E.create(), 'inventory'), 'fortify'); s.hour = 23.5;
  s = act(s, 'lieDown'); s = act(s, 'wait');
  assert.equal(s.day, 2); assert.equal(s.hour, 0); assert.equal(s.nights, 1);
  assert.equal(s.food, 3); assert.equal(s.water, 4); assert.equal(s.door, 53);
  s = act(s, 'wait'); assert.equal(s.hour, .5); assert.equal(s.food, 3);
  assert.ok(s.log.some(l => l.text.includes('午夜')));
});
test('sleep remains available after two nights and does not end the game', () => {
  let s = prepare(); s.door = 100;
  assert.ok(E.actions(s, 'bed').some(a => a.id === 'sleep'));
  s = act(s, 'sleep'); assert.equal(s.day, 4); assert.equal(s.hour, 8); assert.equal(s.posture, 'lying'); assert.equal(s.dead, false);
  assert.ok(E.hydrate(s));
});
test('night danger during wait and sleep cannot be healed back from zero health', () => {
  for(const id of ['wait', 'sleep', 'readBook', 'watchRain']) {
    let s = E.create(); s.hour = 23.5; s.satiety = 0; s.thirst = 100; s.hp = 5;
    s = act(s, id); assert.equal(s.dead, true, id); assert.equal(s.hp, 0, id);
  }
});
test('a third excursion is allowed but searched rooms cannot generate more loot', () => {
  let s = excursion(prepare()); s = act(s, 'repair'); s = act(s, 'rest'); s = excursion(s);
  const food = s.food; s = act(s, 'depart'); assert.equal(s.trips, 3);
  assert.equal(E.actions(s).some(a => ['pry', 'quiet', 'rushLoot'].includes(a.id)), false);
  s = act(s, 'return'); assert.equal(s.food, food); assert.equal(s.returns, 2); assert.ok(E.hydrate(s));
});
test('version 1 saves migrate without dropping supplies, routes or searched rooms', () => {
  const s = excursion(prepare()); s.version = 1;
  delete s.posture; delete s.contacted; delete s.room; delete s.searchedRooms;
  const copy = JSON.stringify(s), restored = E.hydrate(s);
  assert.equal(JSON.stringify(s), copy); assert.equal(restored.version, 3);
  assert.equal(restored.posture, 'standing'); assert.equal(restored.food, s.food); assert.equal(restored.contacted, true);
  assert.deepEqual(restored.searchedRooms, ['403']);
});
