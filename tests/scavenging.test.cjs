const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const E=require('../engine'),{S,D,I}=E,Pursuit=require('../pursuit'),FX=require('../impact');
const window={DormEngine:E};
vm.runInNewContext(fs.readFileSync(require.resolve('../art'),'utf8'),{window});
const scene=window.DormArt.Scene.prototype;
function step(s,id,p){
  const r=E.apply(s,id,p);
  assert.ok(r.ok,id+' '+r.reason);
  assert.deepEqual(E.hydrate(JSON.stringify(r.state)),r.state,'reload '+id);
  return r.state;
}
function at(zone){
  const s=E.create();
  if(zone!=='dorm'){s.zone=zone;s.location='corridor';s.visited.push(zone);s.trips++;}
  return s;
}
const p=(zone,box=0,part=0,fast=false)=>({zone,box,part,fast});
for(const z of D.layout)test('独立交互、寻路、存档与防重领 / '+z,()=>{
  const s=at(z),context={scene:z,passable:scene.passable};
  assert.equal(S.spots(s).length,3);
  for(const [box,spot] of S.spots(s).entries()){
    const path=scene.plan.call(context,{x:z==='hall'?115:320,y:z==='dorm'?280:220},spot.tx,spot.ty);
    const end=path.at(-1);
    assert.ok(end&&Math.hypot(end.x-spot.tx,end.y-spot.ty)<26,spot.name);
    for(let part=0;part<2;part++){
      const target=p(z,box,part),store=x=>z==='dorm'?x:x.bag;
      assert.equal(E.apply(s,'gather').ok,false);
      assert.equal(E.apply(s,'pick',target).ok,false);
      const a=step(s,'unseal',target),b=step(a,'uncover',target);
      const [k,n]=S.loot(b,z,box,part);
      assert.equal(store(s)[k],store(b)[k]);assert.ok(S.seen(b,z).includes(k));
      assert.equal(b.hour,z==='dorm'?8:8.5);
      assert.equal(S.box(b,z,box).steps[1-part],0);
      assert.equal(S.box(b,z,(box+1)%3).steps[part],0);
      const c=step(b,'pick',target);
      assert.equal(store(c)[k],(store(s)[k]||0)+n);
      assert.equal(E.apply(c,'pick',target).ok,false);
    }
  }
});
test('暗格独立揭开，单件补货保留邻柜，老档不重复补发',()=>{
  let s=at('stairs');
  s=step(s,'unseal',p('stairs'));
  s.search.boxes.stairs_0.pocket={item:'wire',part:0,exposed:false};
  for(const id of ['uncover','pick'])s=step(s,id,p('stairs'));
  assert.equal(S.box(s,'stairs',0).steps[0],1);assert.equal(s.bag.scrap,1);
  for(const id of ['uncover','pick'])s=step(s,id,p('stairs'));
  assert.equal(s.bag.wire,1);
  for(const id of ['unseal','uncover','pick'])s=step(s,id,p('stairs',0,1));
  for(let part=2;part<S.box(s,'stairs',0).steps.length;part++)
    for(const id of ['unseal','uncover','pick'])s=step(s,id,p('stairs',0,part));
  s=step(s,'unseal',p('stairs',1));s.door=100;
  for(let n=0;n<2;n++){s.hour=23.5;s=step(s,'wait');}
  assert.equal(S.box(s,'stairs',0).steps[0],0);assert.equal(S.box(s,'stairs',1).steps[0],1);
  delete s.search;s.taken.push('stairs');s.base.refresh.stairs=s.day+2;
  const old=E.hydrate(s);assert.equal(S.count(old,'stairs'),3);
  assert.equal(E.apply(old,'unseal',p('stairs')).ok,false);
});
test('材料格满会保留物品，允许回程卸货再拿',t=>{
  t.mock.method(Math,'random',()=>.94);
  let s=at('stairs');
  D.add(s.bag,Object.fromEntries(D.keys.slice(4,12).map(k=>[k,1])));
  const target=p('stairs',0,1);
  s=step(step(s,'unseal',target),'uncover',target);
  assert.equal(E.apply(s,'pick',target).ok,false);
  s=step(s,'return');assert.equal(s.bag.rice,1);
  s=step(step(step(s,'unpack','rice'),'depart'),'stairs');
  assert.equal(step(s,'pick',target).bag.battery,S.loot(s,'stairs',0,1)[1]);
});
test('隔空取物和现场共用同一个柜子，旧入口不能一键领取',()=>{
  let s=step(E.create({power:'vault'}),'power','stairs');
  assert.equal(s.scrap,3);assert.equal(s.taken.length,0);
  const target={...p('stairs'),remote:true};
  assert.ok(!E.apply(s,'unseal',{...target,zone:'roof'}).ok);
  for(const id of ['unseal','uncover','pick'])s=step(s,id,target);
  assert.equal(s.scrap,4);
  s=step(step(s,'depart'),'stairs');
  assert.ok(!E.apply(s,'pick',p('stairs')).ok);
  assert.ok(!E.apply(s,'unseal',p('stairs')).ok);
});
test('403 可以空手离开再进入，离开后只遇到一次周禾',()=>{
  let s=step(step(at('hall'),'careful'),'unseal',p('403'));
  assert.equal(s.bag.food,0);assert.ok(!E.apply(s,'return').ok);
  assert.ok(!E.apply(s,'unseal',p('hall')).ok);
  s=step(step(step(s,'leaveRoom'),'backAway'),'reenter');
  s=step(step(s,'uncover',p('403')),'pick',p('403'));
  assert.equal(s.bag.food,2);assert.equal(step(s,'leaveRoom').encounter,false);
});
test('快搜引来本地感染者，保留开柜状态，闪避并甩开后继续',()=>{
  let s=at('clinic');
  for(const i of [0,1])s=step(s,'unseal',p('clinic',i,0,true));
  assert.equal(s.noise,64);assert.equal(s.hour,8);assert.equal(s.threat,'walker');
  assert.equal(E.apply(s,'uncover',p('clinic',1)).ok,false);
  s=step(s,'dodge');assert.equal(E.apply(s,'uncover',p('clinic',1)).ok,false);
  for(let i=0;i<42;i++)E.H.tick(s,50,6,true);
  s=step(step(s,'lostContact'),'uncover',p('clinic',1));
  assert.equal(S.box(s,'clinic',1).steps[0],2);
});
test('非法状态和越界访问无效',()=>{
  const s=at('dorm');
  for(const bad of [p('roof'),p('dorm',3),p('dorm',2,2),p('__proto__'),null])assert.ok(!E.apply(s,'unseal',bad).ok);
  s.search.boxes.dorm_0={steps:[4,2],day:0};assert.equal(E.hydrate(s),null);
});
const outlines=new Set();
for(const v of Object.values(I.profiles))test('感染者独立体型与技能 / '+v.name,()=>{
  const s=at(S.room(v.key)?'hall':v.key);
  if(S.room(v.key))s.room=v.key;
  s.threat=v.speed>=110?'runner':'walker';
  const calls=[];
  I.draw({fillRect:(...args)=>calls.push(args)},v,0,false,'recover',0,true);
  const outline=JSON.stringify(calls);
  assert.ok(!outlines.has(outline));outlines.add(outline);
  assert.ok(calls.flat().every(Number.isFinite));
  for(const move of [false,true]){
    const z=new Pursuit(s),a={x:320,y:220};
    let event;
    for(let n=0;n<300;n++){
      event=z.step(30,a,()=>true,()=>[],false);
      if(event==='warn')assert.equal(z.duration,v.tell);
      if(move&&z.phase==='warn'&&z.time>z.duration*.6)a.y=120;
      if(event==='hit'||event==='miss')break;
    }
    assert.equal(event,move?'miss':'hit');
  }
  const hit=step(s,'impact');
  assert.equal(hit.energy,s.energy-v.drain);assert.equal(hit.noise,v.noise);
  assert.equal(hit.wounds[0].variant,v.key);
});
test('打击停顿、减震、弧形与直线轨迹、击倒收尾',()=>{
  const h={at:500,ax:40,ay:80,cx:62,cy:77,face:1,damage:13};
  assert.deepEqual([ {...h,damage:0},{...h,weapon:'knife'},h,{...h,heavy:true},{...h,finish:true}].map(e=>FX.profile(e).stop),[36,39,54,78,96]);
  assert.equal(FX.sample(h,0,true).dx,0);assert.equal(FX.sample(h,33).t,0);
  assert.equal(FX.sample(h,720).done,true);
  for(const weapon of ['pipe','knife','spear','bat','']){
    const cmds=[],ctx=new Proxy({},{get:(_,k)=>(...args)=>{assert.ok(args.every(Number.isFinite));cmds.push(k);}});
    FX.draw(ctx,{}, {...h,heavy:true,weapon},570);
    assert.ok(cmds.includes('arc')&&cmds.includes('fillRect')&&cmds.includes('lineTo'));
    const n=cmds.length;FX.draw(ctx,{},h,1500);assert.equal(n,cmds.length);
  }
});
