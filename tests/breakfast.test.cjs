const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('../engine.js');

function play(state, ...steps) {
  for (const id of steps) {
    const result = require('./search-steps.cjs')(state, id);
    assert.ok(result.ok, id + ' / ' + result.reason);
    state = result.state;
  }
  return state;
}

function restore(state) {
  const next = E.hydrate(JSON.stringify(state));
  assert.deepEqual(next, state);
  return next;
}

const ids = s => E.actions(s).map(a => a.id);
const inventory = s => [s.food+s.bag.food, s.water+s.bag.water, s.hp];
const begin = (opts, ...choices) => play(E.create(opts), 'inventory', ...choices, 'equip', 'fortify', 'share', 'sleep', 'sleep');
const hallway = s => play(s, 'depart', 'sneakPast');

test('清点不发饼干，反复关柜和查看不扣时间，林默不占分享机会', () => {
  const s = play(E.create(), 'inventory');
  const after = play(s, 'closeCabinet', 'reopen', 'closeCabinet', 'reopen', 'showLin');
  assert.deepEqual([after.hour, after.food, after.energy], [s.hour, 3, s.energy]);
  assert.equal(after.talked, false);
  assert.equal(after.breakfast.told, true);
  assert.ok(ids(after).includes('talk') && ids(after).includes('share'));
  assert.equal(E.apply(after, 'showLin').ok, false);
  assert.equal(play(after, 'share', 'tearTicket').food, 3);
});

test('关柜后从室友处询问，仍可回看和选择，先前的分享记录不受影响', () => {
  const s = play(E.create(), 'inventory', 'closeCabinet', 'share');
  assert.ok(E.actions(s, 'roommate').some(a => a.id === 'showLin'));
  const opened = restore(play(s, 'showLin'));
  assert.equal(opened.breakfast.ticket, 'open');
  assert.equal(opened.talked, true);
  assert.equal(opened.support, s.support);
  assert.equal(play(opened, 'sealTicket').food, s.food);
});

test('预领与封存互斥，重复点击、读档和跨夜不重复发放', () => {
  for (const choice of ['tearTicket', 'sealTicket']) {
    let s = play(E.create(), 'inventory', choice);
    assert.equal(s.food, choice === 'tearTicket' ? 4 : 3);
    for (const step of ['showLin', 'share', 'fortify', 'sleep', 'sleep']) {
      s = play(restore(restore(s)), step);
      for (const blocked of ['inventory', 'tearTicket', 'sealTicket', 'reopen']) assert.equal(E.apply(s, blocked).ok, false);
    }
    assert.equal(s.food, choice === 'tearTicket' ? 3 : 2);
  }
});

test('甲乙两份试玩档来自正常行动，午夜前预领后须主动吃下才抵消饥饿', () => {
  const early = restore(E.preview(false)), late = restore(E.preview(true));
  for (const s of [early, late]) {
    assert.deepEqual([s.day, s.food, s.support, s.breakfast.ticket], [3, 0, 2, 'open']);
    assert.equal(E.apply(s, 'eat').ok, false);
  }
  assert.deepEqual([early.hour, late.hour], [8, 23.5]);
  assert.deepEqual(inventory(play(late, 'tearTicket', 'wait')), [1, 2, 50]);
  assert.deepEqual(inventory(play(late, 'sealTicket', 'wait')), [0, 2, 50]);
  const fed=play(late,'tearTicket','eat');
  assert.equal(fed.hour,23.5);assert.deepEqual(inventory(fed),[0,2,100]);
  assert.deepEqual(inventory(play(fed,'wait')),[0,2,75]);
  assert.equal(play(late, 'depart').hp, 50);
});

test('较晚清点时用实际剩余数量，清点以前搜房不会补票', () => {
  const late = play(E.create(), 'sleep', 'inventory');
  assert.equal(late.food, 3);
  assert.equal(play(late, 'tearTicket').food, 4);
  const early = play(E.create(), 'equip', 'depart', 'sneakPast', 'pry');
  assert.equal(early.breakfast, undefined);
  assert.match(early.notice, /陌生学生/);
  const after = play(early, 'negotiate', 'return');
  assert.equal(ids(restore(after)).includes('inventory'), false);
});

test('未决定就搜 403 与原版遭遇、存档和返程结果一致', t => {
  t.mock.method(Math,'random',()=>.78);
  for (const close of [[], ['closeCabinet']]) {
    const s = hallway(begin({}, ...close));
    const legacy = { ...s }; delete legacy.breakfast;
    const found = play(s, 'pry'), original = play(restore(legacy), 'pry');
    assert.deepEqual(found, original);
    assert.deepEqual(play(found, 'negotiate', 'return'), play(original, 'negotiate', 'return'));
  }
});

for (const [weapon, entry, total] of [['pipe', 'pry', 3], ['knife', 'quiet', 3], ['bat', 'forceEntry', 3], ['spear', 'forceEntry', 3], ['pipe', 'rushLoot', 4]]) {
  test(weapon + ' / ' + entry + ' 的预告、背包、回家只结算一次，402 数量不变', () => {
    const options = { weapon, traits: ['helpful', 'impulsive'] };
    for (const ticket of ['tearTicket', 'sealTicket']) {
      const s = restore(hallway(begin(options, ticket)));
      const expected = total - Number(ticket === 'tearTicket');
      const preview = E.actions(s).find(a => a.id === entry);
      assert.ok(preview.detail.includes('食物 +' + expected));
      const found = restore(play(s, entry));
      assert.deepEqual([found.bag.food, found.breakfast.found], [expected, expected]);
      assert.match(found.notice, /周禾/);
      assert.equal(ids(found).includes('presentTicket'), ticket === 'sealTicket');
      const settled = restore(play(found, 'negotiate'));
      assert.equal(E.apply(settled, entry).ok, false);
      const home = restore(play(settled, 'return'));
      assert.deepEqual([home.food,home.bag.food],[s.food,expected]);
      assert.ok(home.breakfast.home);
      const next = play(hallway(home), entry);
      assert.equal(next.room, '402');
      assert.equal(next.bag.food, expected + total - 1);
      assert.equal(next.encounter, false);
      const again = restore(play(next, 'return', 'depart'));
      assert.equal(E.apply(again, entry).ok, false);
      assert.equal(again.log.filter(l => l.text.includes('明天半小时')).length, 1);
    }
  });
}

for (const look of ['student', 'fierce']) {
  test(look + ' 出示整票不交水、不增加噪音，读档后不能二次核销', () => {
    const found = restore(play(hallway(begin({ look }, 'sealTicket')), 'pry'));
    const before = { ...found, bag: { ...found.bag, water: 0 } };
    const after = restore(play(before, 'presentTicket'));
    assert.deepEqual([after.bag.water, after.noise, after.info, after.energy, after.hour],
      [0, before.noise, before.info + 1, before.energy - 2, before.hour + .5]);
    assert.equal(after.breakfast.redeemed, true);
    assert.equal(E.apply(after, 'presentTicket').ok, false);
    const home=play(found,'presentTicket','return');assert.deepEqual([home.water,home.bag.water],[4,2]);
  });
}

test('返程揭晓随林默对话改变，私粮不从公共库存扣减，两条线都能继续生活', () => {
  for (const branch of [[], ['showLin']]) {
    const s = play(begin({}, 'tearTicket'), ...branch);
    const empty = restore(play(s, 'depart', 'fight', 'flee'));
    assert.equal(empty.breakfast.home, false);
    const home = restore(play(hallway(empty), 'pry', 'negotiate', 'return'));
    assert.deepEqual([home.food,home.bag.food],[3,2]);
    assert.match(home.notice, branch.length ? /旧账本/ : /半包饼干/);
    assert.match(home.notice, /明天半小时/);
    assert.equal(play(home, 'lieDown', 'wait').posture, 'lying');
  }
});

test('搜房后交涉再遇敌，撤离仍能带回搜获物并揭晓凭单', () => {
  const before = play(begin({}, 'sealTicket'), 'depart', 'pry', 'presentTicket', 'fight');
  const after = restore(play(restore(before), 'flee'));
  assert.ok(after.breakfast.home);
  assert.equal(after.food, before.food);assert.deepEqual(after.bag,before.bag);
});

test('旧版开局、走廊、战斗及已搜过房间的存档均不补票', () => {
  for (const version of [1, 2, 3]) {
    const s = E.create(); s.version = version; delete s.breakfast;
    const loaded = play(E.hydrate(s), 'inventory');
    assert.equal(loaded.breakfast, undefined);
    assert.equal(ids(loaded).includes('tearTicket'), false);
  }
  for (const steps of [[], ['fight'], ['sneakPast', 'pry'], ['sneakPast', 'pry', 'negotiate', 'return']]) {
    const s = begin({}); delete s.breakfast;
    const current = play(s, 'depart', ...steps);
    const loaded = restore(current);
    assert.equal(loaded.breakfast, undefined);
    assert.deepEqual(E.actions(loaded), E.actions(current));
  }
});

test('拒绝伪造的二次领取、异常核销或负库存', () => {
  const s = begin({}, 'tearTicket');
  const found = play(hallway(s), 'pry');
  for (const corrupt of [{ ticket: 'open' }, { found: 0 }, { redeemed: true }, { home: true }]) {
    assert.equal(E.hydrate({ ...found, breakfast: { ...found.breakfast, ...corrupt } }), null);
  }
  assert.equal(E.hydrate({ ...s, food: -1 }), null);
});

function simulate(options, nights, choice) {
  const steps = ['inventory'];
  if (choice) steps.push(choice);
  steps.push('equip', 'fortify', options.traits.includes('helpful') ? 'share' : 'talk');
  const search = { pipe: 'pry', knife: 'quiet', bat: 'forceEntry', spear: 'forceEntry', axe:'forceEntry', hammer:'forceEntry', fork:'forceEntry' }[options.weapon];
  const meet = choice === 'sealTicket' ? 'presentTicket' : options.look === 'fierce' ? 'intimidate' : 'negotiate';
  const initial = E.create(options);
  if (!choice) delete initial.breakfast;
  return inventory(play(initial, ...steps, ...Array(nights).fill('sleep'), 'depart', 'sneakPast', search, meet, 'return'));
}

test('报告基准行程 · 工科生两次出门时机与三种处理方式', () => {
  const options = { weapon: 'pipe', traits: ['calm', 'helpful'] };
  const results = [2, 3].map(n => ['', 'tearTicket', 'sealTicket'].map(choice => simulate(options, n, choice)));
  assert.deepEqual(results, [[[5, 5, 64], [5, 5, 64], [5, 6, 64]], [[5, 5, 14], [5, 5, 14], [5, 6, 14]]]);
});

test('报告的 672 组组合 · 不手动吃时预领不改变血量和返程总库存', () => {
  const traits = Object.keys(E.TRAITS);
  const pairs = traits.flatMap((t, i) => traits.slice(i + 1).map(other => [t, other]));
  let same = 0;
  for (const character of Object.keys(E.CHARACTERS))
    for (const look of ['student', 'fierce'])
      for (const weapon of Object.keys(E.WEAPONS))
        for (const traits of pairs)
          for (const nights of [2, 3]) {
            const options = { character, look, weapon, traits };
            const [food, water, hp] = simulate(options, nights, '');
            const next = simulate(options, nights, 'tearTicket');
            assert.deepEqual(next, [food, water, hp]);
            same++;
          }
  assert.equal(same,672);
});
