const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine'),{D}=E;
function play(s,id,p){
  const result=E.apply(s,id,p);
  assert.ok(result.ok,id+' '+result.reason);
  const saved=E.hydrate(JSON.stringify(result.state));
  assert.deepEqual(saved,result.state,id+' 保存和读档一致');
  return saved;
}
function reject(s,id,p){
  const before=structuredClone(s);
  const r=E.apply(s,id,p);
  assert.equal(r.ok,false,id);assert.deepEqual(r.state,before);assert.deepEqual(s,before);
}
function market(){
  let s=play(E.create({power:'hush'}),'power','hide');
  for(const id of ['depart','stairs','go_market'])s=play(s,id);
  s.position={zone:'market',room:'',x:263,y:214,dir:'left'};
  return s;
}
const sale=(s,k)=>D.marketRows(s,'sell').filter(r=>r.item===k);
const change=(s,item,locked=true,side='bag',match=()=>true)=>{
  const row=D.gearRows(s,side,item).find(match);
  return play(s,'lockItem',{side,item,locked,token:row.token});
};
for(const item of ['pipe','helmet','kit']){
  test('上锁拒绝单件拆解、快速拆解和旧报价出售，解锁可售 / '+item,()=>{
    const s=market(),side='bag';
    D.receive(s,false,item,1,0);s.bag.bat=1;
    const pick={item,amount:1,token:D.recycleRows(s,side,item)[0].token};
    const other={item:'bat',amount:1,token:D.recycleRows(s,side,'bat')[0].token};
    const old={mode:'sell',amount:1,token:sale(s,item)[0].token};
    const a=change(s,item);
    assert.equal(a.hour,s.hour);assert.equal(D.lockCount(a,side,item),1);
    assert.deepEqual(sale(a,item),[]);assert.deepEqual(D.recycleRows(a,side,item),[]);
    reject(a,'trade',old);reject(a,'recycle',{side,...pick});reject(a,'recycle',{side,picks:[other,pick]});
    const b=change(a,item,false);
    const offer=sale(b,item)[0];
    const c=play(b,'trade',{mode:'sell',token:offer.token,amount:1});
    assert.equal(c.bag[item],0);assert.equal(c.base.credit,b.base.credit+offer.price);
  });
}
test('相同普通武器分出单件锁，暂存、入库、换装和工坊加固后仍受保护',()=>{
  let s=market();s.bag.pipe=4;s.bag.axe=1;
  s=change(s,'pipe');
  assert.equal(sale(s,'pipe')[0].max,3);
  const p={zone:'market',box:0,part:0,item:'pipe'};
  s=play(play(s,'stow',p),'retrieve',p);
  const row=D.recycleRows(s,'bag','pipe')[0];
  s=play(s,'recycle',{side:'bag',picks:[{item:'pipe',amount:3,token:row.token}]});
  assert.equal(s.bag.pipe,1);assert.equal(sale(s,'pipe').length,0);
  s=play(play(s,'return'),'depositAll');
  assert.equal(D.lockCount(s,'home','pipe'),1);
  s=play(s,'equipLoot',{store:'home',item:'pipe'});
  assert.equal(s.locked,true);
  s=play(s,'service',{target:'hand',job:'upgrade'});
  s=play(s,'equipLoot',{store:'home',item:'axe'});
  assert.equal(s.locked,undefined);
  s=play(s,'pack',{item:'pipe',amount:1});
  assert.equal(s.base.gear.bag.pipe[0].upgraded,true);
  assert.equal(D.lockCount(s,'bag','pipe'),1);
  assert.deepEqual(D.recycleRows(s,'bag','pipe'),[]);
});
test('普通和精良按品质合选，仅处理未锁武器与防具，不选急救包或配件',()=>{
  let s=E.create();
  for(let q=0;q<5;q++)for(const k of ['axe','vest'])D.receive(s,true,k,1,q);
  s.kit=2;s.battery=2;s.panel=1;
  s=change(s,'axe',true,'home',r=>r.gear.quality===1);
  const {rows,byQuality}=D.salvageOptions(s,'home');
  assert.deepEqual(byQuality.map(list=>list.length),[2,1,2,2,2]);
  const picks=byQuality.slice(0,2).flat().map(i=>({item:rows[i].item,token:rows[i].token,amount:rows[i].count}));
  assert.deepEqual(picks.map(r=>r.item).sort(),['axe','vest','vest']);
  const plan=D.recyclePlan(s,'home',picks);
  const a=play(s,'recycle',{side:'home',picks});
  assert.deepEqual([a.axe,a.vest,a.battery,a.kit,a.panel],[4,3,2,2,1]);
  assert.deepEqual(D.salvageOptions(a,'home').byQuality.map(list=>list.length),[0,0,2,2,2]);
  assert.equal(D.lockCount(a,'home','axe'),1);
  for(const [k,n] of Object.entries(plan.out))assert.equal(a[k],(s[k]||0)+n);
});
test('穿戴、更换及卸下同名防具按件保留保护，不把锁传给替换件',()=>{
  let s=E.create();
  D.receive(s,true,'vest',1,2);D.receive(s,true,'vest',1,3);
  s=change(s,'vest',true,'home',v=>v.gear.quality===2);
  const wear=(a,q)=>play(a,'armor',{store:'home',job:'wear',item:'vest',
    token:D.gearRows(a,'home','vest').find(r=>r.gear.quality===q).token});
  s=wear(s,2);
  assert.equal(s.armorLocks.vest,true);
  s=wear(s,3);assert.ok(!s.armorLocks.vest);
  assert.equal(D.lockCount(s,'home','vest'),1);
  s=play(s,'lockItem',{side:'worn',item:'vest',locked:true});
  s=play(s,'armor',{store:'home',job:'remove',item:'vest'});
  assert.equal(D.lockCount(s,'home','vest'),2);
  assert.equal(D.recycleRows(s,'home','vest').length,0);
  s=change(s,'vest',false,'home',r=>r.gear.quality===3);
  assert.deepEqual(D.recycleRows(s,'home','vest').map(r=>r.gear.quality),[3]);
});
test('共用物资锁保护柜内同类物资，允许正常使用，拒绝伪造锁定与战斗操作',()=>{
  let s=E.create();s.kit=1;s.bag.kit=2;s.hp=15;
  s=change(s,'kit');
  assert.equal(D.recycleRows(s,'home','kit').length,0);
  s=play(s,'use',{store:'bag',item:'kit'});assert.equal(s.bag.kit,1);
  s=change(s,'kit',false,'home');assert.equal(D.recycleRows(s,'bag','kit').length,1);
  const p={item:'kit',side:'bag',locked:true,token:D.gearRows(s,'bag','kit')[0].token};
  reject({...s,threat:'walker'},'lockItem',p);
  reject(s,'lockItem',{...p,token:'stale'});
  reject(s,'lockItem',{...p,locked:1});
  reject(s,'lockItem',{...p,side:'worn'});
  for(const itemLocks of [['axe'],['vest'],['bad'],['kit','kit'],{}])
    assert.equal(E.hydrate({...s,base:{...s.base,itemLocks}}),null);
  assert.equal(E.hydrate({...s,armorLocks:{vest:true}}),null);
  assert.equal(E.hydrate({...s,locked:'yes'}),null);
});
