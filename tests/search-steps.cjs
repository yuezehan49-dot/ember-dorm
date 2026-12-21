// Drive the manual controls for older end-to-end route scenarios.
const E=require('../engine.js');
module.exports=function perform(s,id,payload){
  if(id==='breakAway'){
    for(let i=0;i<42;i++)E.H.tick(s,50,6,true);
    return E.apply(s,'lostContact');
  }
  let r=id==='searchAll'?{ok:true,state:s}:E.apply(s,id,payload);
  if(!r.ok||r.state.dead)return r;
  const remote=id==='power'&&s.power?.id==='vault'&&E.AREAS[payload]?.loot;
  const room=r.state.search.inside;
  if(id!=='searchAll'&&!room&&!remote)return r;
  if((room||id==='searchAll')&&r.state.threat&&!remote){
    // Indoor patrols can interrupt legacy routes. Evade before opening the first drawer.
    r=perform(r.state,'breakAway');
    if(!r.ok)return r;
  }
  const zone=remote?payload:room||s.zone;
  for(let box=0;box<3;box++)for(let part=0;part<E.S.box(r.state,zone,box).steps.length;part++){
    const [key]=E.S.loot(r.state,zone,box,part);
    if(!remote&&!E.D.fits(r.state,{[key]:1}))continue;
    for(const action of ['unseal','uncover','pick']){
      r=E.apply(r.state,action,{zone,box,part,remote:!!remote});
      if(!r.ok||r.state.dead)return r;
    }
    if(E.S.box(r.state,zone,box).steps[part]===1){
      const [bonus]=E.S.loot(r.state,zone,box,part);
      if(!remote&&!E.D.fits(r.state,{[bonus]:1}))continue;
      for(const action of ['uncover','pick']){
        r=E.apply(r.state,action,{zone,box,part,remote:!!remote});
        if(!r.ok)return r;
      }
    }
  }
  return room?E.apply(r.state,'leaveRoom'):r;
};
