const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../engine.js');
function act(s, id) { const r = require('./search-steps.cjs')(s, id); assert.equal(r.ok, true, `${id}: ${r.reason}`); return r.state; }
function prepared(options = {}) {
  let s = E.create(options);
  for (const id of ['inventory', 'equip', 'fortify', 'talk', 'sleep', 'sleep', 'depart']) s = act(s, id);
  return s;
}
function defeat(s) {
  s = act(s, 'fight');
  for (let i = 0; s.combat && !s.dead && i < 30; i++) {
    const action = s.combat.distance > E.WEAPONS[s.weapon].reach ? 'advance' : E.actions(s).find(a => a.id === 'heavy' && !a.disabled) ? 'heavy' : 'guard';
    s = act(s, action);
  }
  assert.equal(s.dead, false); assert.equal(s.combat, null); return s;
}
for (const character of Object.keys(E.CHARACTERS)) for (const weapon of Object.keys(E.WEAPONS)) {
  test(`${character}/${weapon} can defeat both enemy types, loot and return`, () => {
    let s = defeat(prepared({ character, weapon }));
    assert.equal(s.kills, 1); assert.equal(s.bag.scrap, 0); assert.equal(s.threat, null);
    for(const action of ['unseal','uncover','pick']){
      const r=E.apply(s,action,{zone:'hall',box:'body1',part:0});
      assert.ok(r.ok);s=r.state;
    }
    assert.equal(s.bag.scrap,1);
    s = act(s, weapon === 'pipe' ? 'pry' : weapon === 'knife' ? 'quiet' : 'forceEntry');
    assert.equal(s.bag.scrap, 3); s = act(s, 'negotiate'); s = act(s, 'return');
    s = act(s, 'repair'); s = act(s, 'rest');
    if (s.hp < 85) s = act(s, 'heal');
    s = act(s, 'depart'); assert.equal(s.threat, 'runner');
    s = defeat(s); assert.equal(s.kills, 2); s = act(s, 'return');
    assert.deepEqual(E.hydrate(s), s);
  });
}
test('combat is optional: sneak, search directly, or return without fighting', () => {
  const s = prepared(); const direct = act(s, 'pry'); assert.equal(direct.kills, 0);
  const sneak = act(s, 'sneakPast'); assert.equal(sneak.threat, null); assert.equal(sneak.kills, 0);
  const returned = act(sneak, 'return'); assert.equal(act(returned, 'depart').threat, 'walker');
  assert.equal(act(s, 'return').location, 'dorm');
});
test('attack range, stamina and remaining durability are enforced without consuming a turn', () => {
  let s = act(prepared(), 'fight'); const before = JSON.stringify(s);
  assert.equal(E.apply(s, 'strike').ok, false); assert.equal(JSON.stringify(s), before);
  s = act(s, 'advance'); assert.equal(s.combat.distance, 1);
  s.energy = 0; assert.equal(E.apply(s, 'strike').ok, false);
  s = act(s, 'guard'); assert.equal(s.energy, 9);
  s.durability = 2; assert.equal(E.apply(s, 'strike').ok, false);
  assert.equal(act(s, 'flee').location, 'dorm');
});
test('spear can attack at two steps, short weapons cannot; noise and wear differ', () => {
  let spear = act(prepared({ weapon: 'spear' }), 'fight'); spear.combat.distance = 2;
  let knife = act(prepared({ weapon: 'knife' }), 'fight'); knife.combat.distance = 2;
  assert.equal(E.apply(knife, 'strike').ok, false);
  const result = act(spear, 'strike'); assert.equal(result.combat.hp, 42); assert.equal(result.hp, spear.hp);
  knife.combat.distance = 1; knife = act(knife, 'strike');
  assert.ok(knife.noise < result.noise); assert.ok(knife.durability > result.durability);
});
test('four techniques have meaningful effects and armor can be bypassed', () => {
  for (const weapon of Object.keys(E.WEAPONS)) {
    let s = act(prepared({ weapon }), 'fight'); s.combat.distance = 1; s.combat.enemy = 'runner'; s.threat = 'runner'; s.combat.hp = 80;
    const hp = s.hp; s = act(s, 'technique');
    if (weapon === 'pipe' || weapon === 'bat') assert.equal(s.hp, hp);
    if (weapon === 'pipe') assert.equal(s.combat.distance, 2);
    if (weapon === 'spear') { assert.equal(s.hp, hp); assert.equal(s.combat.distance, 1); }
    if (weapon === 'knife') assert.equal(s.combat.hp, 46);
  }
});
test('telegraphed lunge, recovery and high noise change counterattacks', () => {
  let base = act(prepared(), 'fight'); base.combat.distance = 1; base.combat.turn = 1;
  const noisy = structuredClone(base); noisy.noise = 60;
  assert.equal(act(base, 'guard').hp, base.hp - 10);
  assert.equal(act(noisy, 'guard').hp, base.hp - 14);
  base.combat.turn = 2; assert.equal(act(base, 'strike').hp, base.hp);
});
test('four student specialties affect repair, pushing, first aid and retreat', () => {
  let engineer = act(act(prepared(), 'return'), 'upgrade'); assert.equal(engineer.scrap, 1);
  engineer.durability = 50; const en = engineer.energy; engineer = act(engineer, 'repair'); assert.equal(engineer.energy, en - 2);
  let athlete = act(prepared({ character: 'athlete' }), 'fight'); athlete.combat.distance = 1;
  const energy = athlete.energy; athlete = act(athlete, 'push'); assert.equal(athlete.energy, energy - 4); assert.equal(athlete.combat.hp, 56); assert.equal(athlete.combat.distance, 3);
  let medic = act(prepared({ character: 'medic' }), 'fight'); medic.hp = 40; medic.combat.turn = 2;
  medic = act(medic, 'fieldHeal'); assert.equal(medic.hp, 64); assert.equal(medic.medicine, 0);
  let scout = act(prepared({ character: 'scout' }), 'fight'); scout.combat.distance = 1; const hp = scout.hp;
  scout = act(scout, 'flee'); assert.equal(scout.hp, hp);
});
test('crafting consumes materials, replaces the weapon and clears reinforcement', () => {
  let s = act(act(prepared(), 'return'), 'upgrade'); s.scrap = 2;
  s = act(s, 'craft_spear'); assert.equal(s.weapon, 'spear'); assert.equal(s.scrap, 0); assert.equal(s.upgraded, false); assert.equal(s.durability, 100);
  assert.equal(E.apply(s, 'craft_knife').ok, false); assert.equal(E.apply(s, 'craft_unknown').ok, false);
});
test('defeated enemies do not respawn or yield repeated scrap', () => {
  let s = defeat(prepared()); s = act(s, 'return'); s = act(s, 'depart');
  assert.equal(s.threat, null); assert.equal(E.apply(s, 'fight').ok, false); assert.equal(s.kills, 1);
});
test('combat saves round-trip; old lying saves migrate; malformed combat is rejected', () => {
  const s = act(act(prepared({ character: 'scout', weapon: 'spear' }), 'fight'), 'advance');
  assert.deepEqual(E.hydrate(s), s);
  const old = act(E.create(), 'lieDown'); old.version = 2;
  for (const k of ['character', 'upgraded', 'threat', 'combat', 'clearedRooms', 'kills', 'combatEvent', 'lastCombat']) delete old[k];
  const restored = E.hydrate(old); assert.equal(restored.version, 3); assert.equal(restored.posture, 'lying'); assert.equal(restored.character, 'engineer');
  s.combat.distance = 99; assert.equal(E.hydrate(s), null);
});
