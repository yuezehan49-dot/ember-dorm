const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine'),{D,S}=E,{G}=D;
function step(s,id,p){
  const r=E.apply(s,id,p);
  assert.ok(r.ok,id+' '+r.reason);
  const load=E.hydrate(JSON.stringify(r.state));
  assert.deepEqual(load,r.state,'读档 '+id);return load;
}
function deny(s,id,p){
  const original=structuredClone(s),r=E.apply(s,id,p);
  assert.equal(r.ok,false);assert.deepEqual(original,r.state);assert.deepEqual(s,original);
}
const work=(s,job,target='hand')=>step(s,'service',{target,job});
const equip=(s,item,store='home')=>step(s,'equipLoot',{item,store});
const armor=(s,item,job='wear',store='home')=>step(s,'armor',{job,item,store});
const gear=k=>{
  const s=step(E.create({weapon:k}),'equip');
  Object.assign(s,{scrap:20,wood:4,cloth:6,wire:4,tape:4,[G.parts[k]]:6});return s;
};
const hit=s=>step(step(step(s,'depart'),'engage'),'impact');
const skill=s=>step(step(step(s,'depart'),'technique'),'firstStrike',52);
const sweep=(s,p)=>{
  for(let n=0;n<32;n++){
    const part=S.nextPart(s,p.zone,p.box,p.remote,D);
    if(part===-1)return s;
    const stage=S.box(s,p.zone,p.box).steps[part];
    s=step(s,['unseal','uncover','pick'][stage],{...p,part});
  }
  assert.fail('未能完成搜集');
};
for(const k of D.weapons){
  test(k+' 各品质伤害与耐久递增，升级保留损耗，修理恢复本级上限',()=>{
    let s=gear(k);
    for(let q=0;q<4;q++){
      const max=[100,130,160,200][q],w=E.WEAPONS[k];
      assert.equal(s.durability,max);
      const a=hit(s),b=skill(s);
      assert.equal(a.lastClash.damage,w.damage+q*4);
      assert.equal(b.lastClash.damage,w.techDamage+q*4);
      assert.equal(a.durability,max-w.wear);
      assert.equal(b.durability,max-w.techWear);
      if(q<3){
        s.durability-=9;s=work(s,'quality');
        assert.equal(s.durability,G.grade(s).max-9);
        s=step(s,'repair');
      }
    }
    deny(s,'service',{target:'hand',job:'quality'});
  });
  test(k+' 专属配件消耗、切换互斥及换装存取',()=>{
    const [first,second]=G.paths[k],part=G.parts[k];
    let s=gear(k);s[part]=0;
    deny(s,'service',{target:'hand',job:first.id});
    s[part]=4;s=work(work(work(s,'quality'),first.id),second.id);
    assert.equal(s[part],1);assert.equal(s.mod,second.id);
    deny(s,'service',{target:'hand',job:second.id});
    const other=k==='pipe'?'knife':'pipe';s[other]=1;
    s=equip(s,other);assert.ok(!s.mod&&!s.quality);
    s=step(s,'pack',k);s=step(s,'depositAll');s=equip(s,k);
    assert.deepEqual([s.quality,s.durability,s.mod],[1,130,second.id]);
    s=step(s,'craft_'+other);
    assert.ok(!s.mod&&!s.quality);assert.equal(s.durability,100);
  });
}
test('钢管横扫与护手架分别改变击退、格挡和噪音',()=>{
  const a=gear('pipe'),b=work(a,'sweep'),c=work(a,'guard');
  const sweep=skill(b),guard=skill(c);
  assert.equal(sweep.lastClash.knockback,3);assert.equal(guard.lastClash.knockback,2);
  assert.equal(sweep.lastClash.damage-guard.lastClash.damage,8);
  assert.equal(sweep.noise-guard.noise,8);
  a.noise=0;
  let s=step(step(c,'depart'),'engage');s.noise=60;
  const before=step({...s,mod:undefined},'impact');
  assert.equal(before.hp+4,step(s,'impact').hp);
});
test('利器锯齿增伤，隐袭刃不加噪音且普攻穿甲',()=>{
  const s=gear('knife');
  assert.equal(skill(work(s,'serrated')).lastClash.damage,skill(s).lastClash.damage+12);
  const a=work(s,'silent');assert.equal(skill(a).noise,0);
  const runner=step(step(step(a,'depart'),'switchRoom'),'engage');
  assert.equal(step(runner,'impact').lastClash.damage,E.WEAPONS.knife.damage);
});
test('球棒重击换取伤害，减震减少磨损并击退',()=>{
  const a=gear('bat'),b=work(a,'slug'),c=work(a,'shock');
  assert.equal(hit(b).lastClash.damage,hit(a).lastClash.damage+9);
  assert.equal(b.energy-hit(b).energy,a.energy-hit(a).energy+2);
  assert.equal(skill(c).lastClash.knockback,2);
  assert.equal(skill(c).durability,skill(a).durability+2);
});
test('短矛先手边界和倒钩推刺',()=>{
  const a=gear('spear'),b=work(a,'long'),c=work(a,'hook');
  const ready=step(step(b,'depart'),'engage');
  assert.equal(E.liveMove(ready).range,110);deny(ready,'firstStrike',111);
  assert.equal(step(ready,'firstStrike',110).lastClash.damage,20);
  assert.equal(skill(c).lastClash.damage,skill(a).lastClash.damage+8);
  assert.equal(hit(c).lastClash.knockback,2);
  assert.ok(E.apply(step(step(b,'depart'),'fight'),'strike').ok);
});
for(const [id,item] of Object.entries(G.caches))test('固定暗格 '+id+' 可搜出 '+item+'，读档不重发',()=>{
  const [zone,i]=id.split('_'),p={zone,box:+i,part:0,remote:true};
  let s=step(E.create({power:'vault'}),'power',zone);
  s=step(s,'inspectBox',p);
  assert.equal(S.box(s,zone,+i).pocket.item,item);
  s=sweep(s,p);
  assert.equal(s[item],1+S.box(s,zone,+i).contents.filter(k=>k===item).length);assert.deepEqual(sweep(s,p),s);
});
test('史诗武器在开柜时确定，跨读档和同类普通堆叠可单独装备',t=>{
  const rolls=[.4,.4,.4,.47,0,0,.99];
  t.mock.method(Math,'random',()=>rolls.shift()??.9);
  const p={zone:'gym',box:2,part:0};
  let s=step(E.create({power:'gate'}),'power','gym');
  s=step(s,'inspectBox',p);assert.equal(s.search.boxes.gym_2.quality,3);
  s=sweep(s,p);s.bag.bat++;
  s=equip(s,'bat','bag');
  assert.deepEqual([s.durability,s.quality,s.bag.bat],[200,3,1]);
  assert.equal(D.nextGear(s,'bag','bat').durability,100);
});
test('双护甲只抵挡战斗来袭，穿脱、损坏、修复及存取保留耐久',()=>{
  let s=gear('pipe');
  for(const k of ['bracer','vest'])s=armor(armor(s,k,'make'),k);
  const start=step(s,'depart'),bare=step({...start,armor:{}},'impact');
  const first=step(start,'impact'),second=step(first,'impact');
  assert.equal(bare.hp,84);assert.equal(first.hp,89);assert.equal(second.hp,83);
  assert.deepEqual(second.armor,{bracer:80,vest:80});
  deny(first,'armor',{job:'remove',store:'bag',item:'vest'});
  assert.deepEqual(step(step(start,'engage'),'impact').armor,s.armor);
  const away=step({...start,noise:50},'return');assert.equal(away.hp,94);
  const turn=step(start,'fight');turn.combat.distance=1;
  assert.ok(step(turn,'strike').lastCombat.absorbed>0);
  const low=step({...start,armor:{bracer:10}},'impact');
  assert.equal(low.hp,87);assert.equal(low.armor.bracer,0);
  assert.deepEqual(low.lastClash.broken,['bracer']);assert.equal(step(low,'impact').hp,75);
  s=armor(step(low,'return'),'bracer','repair');assert.equal(s.armor.bracer,100);
  s=armor(away,'vest','remove','bag');s=step(s,'depositAll');s=armor(s,'vest');
  assert.equal(s.armor.vest,90);
  const dry=step({...s,hour:23.5,thirst:100,door:100},'wait');
  assert.equal(dry.wounds[0].amount,25);assert.deepEqual(dry.armor,s.armor);
});
test('拒绝错误品质、跨武器改造、伪造防御和超限耐久，旧档默认普通',()=>{
  const s=gear('pipe');
  assert.equal(G.grade(E.hydrate(s)).max,100);
  for(const patch of [{quality:5},{quality:'1'},{mod:'long'},{armor:{vest:110}},{armor:{other:1}},{durability:101}]){
    assert.equal(E.hydrate({...s,...patch}),null);
  }
});
