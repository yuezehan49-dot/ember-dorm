// The front target owns s.duel. Other pursuers retain their own health and turn.
// Cooldowns and sight loss advance only with active simulation time.
(function(root){
  'use strict';
  const L=typeof module!=='undefined'&&module.exports?require('./life.js'):root.Life;
  const variants={
    hall:['stairs','gym'],stairs:['yard','402'],roof:['greenhouse','tower'],yard:['park','stairs'],
    clinic:['lab','camp'],library:['gym','stairs'],canteen:['market','farm'],tower:['lab','garage'],
    gym:['402','clinic'],market:['canteen','garage'],lab:['clinic','tower'],garage:['pump','market'],
    metro:['market','stairs'],greenhouse:['roof','park'],pier:['pump','camp'],camp:['pier','clinic'],
    park:['greenhouse','yard'],pump:['garage','pier'],farm:['greenhouse','canteen']
  };
  const fresh=()=>({wings:[],cool:0,immune:0,lost:0,travel:0});
  const cost=s=>s.character==='scout'?3:6;
  const cooldown=1600,escape=1550;
  function reset(s){s.hunt=fresh();delete s.duel;}
  function begin(s,enemies){
    reset(s);
    if(!s.threat)return;
    const danger=['metro','garage','tower','lab'].includes(s.zone);
    const first=s.zone==='hall'&&s.noise<60;
    const size=first||enemies[s.threat].rank?1:Math.min(3,1+Number(danger||s.day>=3||s.noise>=60)+Number(s.noise>=85||s.day>=5&&danger));
    s.hunt.lead=s.zone==='hall'?s.room:s.zone;
    for(let i=1;i<size;i++)s.hunt.wings.push({key:variants[s.zone][i-1],hp:enemies[s.threat].hp,turn:0});
  }
  function count(s){return s.threat?1+s.hunt.wings.length:0;}
  function reason(s){return s.hunt.cool>0?'闪避冷却中':s.energy<cost(s)?'体力不足，向门口移动或撤回宿舍':'';}
  function dodge(s){
    s.energy-=cost(s);
    s.hunt.cool=cooldown;s.hunt.immune=Math.max(640,s.hunt.immune);
  }
  function focus(s,i,enemies){
    if(i===0)return;
    const a=s.duel??={hp:enemies[s.threat].hp,turn:0,ready:false};
    const b=s.hunt.wings[i-1];
    s.hunt.wings[i-1]={key:s.hunt.lead,hp:a.hp,turn:a.turn};s.hunt.lead=b.key;
    a.hp=b.hp;a.turn=b.turn;
  }
  function promote(s){
    const b=s.hunt.wings.shift();
    if(!b)return false;
    s.hunt.lead=b.key;s.duel={hp:b.hp,turn:b.turn,ready:!!s.duel?.ready};return true;
  }
  function tick(s,dt,moved,far){
    const h=s.hunt;
    L.tick(s,dt);
    h.cool=Math.max(0,h.cool-dt);h.immune=Math.max(0,h.immune-dt);
    // A distant spawn alone is not an escape. Move far enough while breaking contact.
    if(h.wind>0)h.wind=Math.max(0,h.wind-dt);
    if(!far){h.lost=0;h.travel=0;return false;}
    h.travel+=Math.min(moved,dt*.22);
    if(h.travel>65)h.lost=Math.min(escape,h.lost+dt);
    return h.lost>=escape;
  }
  function sprintPath(a,keys,passable){
    let x=Number(!!(keys.d||keys.ArrowRight))-Number(!!(keys.a||keys.ArrowLeft));
    let y=Number(!!(keys.s||keys.ArrowDown))-Number(!!(keys.w||keys.ArrowUp));
    if(!x&&!y)[x,y]=({left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]})[a.dir]||[0,1];
    const len=Math.hypot(x,y),dx=x/len,dy=y/len;
    let reach=0;
    for(let i=1;i<=L.sprint.distance;i++){
      if(!passable(a.x+dx*i,a.y+dy*i))break;
      reach=i;
    }
    return reach>=16?{dx,dy,reach,age:0}:null;
  }
  function advanceSprint(a,path,dt,passable){
    const progress=age=>1-(1-Math.min(1,age/L.sprint.duration))**2;
    const distance=path.reach*(progress(path.age+dt)-progress(path.age));
    path.age+=dt;
    // Recheck the actual path in case a pull displaced the player mid-sprint.
    for(let i=0;i<distance;i++){
      const step=Math.min(1,distance-i),x=a.x+path.dx*step,y=a.y+path.dy*step;
      if(!passable(x,y))return false;
      a.x=x;a.y=y;
    }
    a.dir=path.dx?path.dx<0?'left':'right':path.dy<0?'up':'down';
    return path.age<L.sprint.duration;
  }
  function direction(a,keys,enemies,passable){
    const x=+(keys.d||keys.ArrowRight||0)-(keys.a||keys.ArrowLeft||0);
    const y=+(keys.s||keys.ArrowDown||0)-(keys.w||keys.ArrowUp||0);
    let best=null;
    for(let n=0;n<8;n++){
      const dx=Math.cos(n*Math.PI/4),dy=Math.sin(n*Math.PI/4);
      let reach=0;
      for(let i=4;i<=72&&passable(a.x+dx*i,a.y+dy*i);i+=4)reach=i;
      if(reach>=28&&(x||y)&&(dx*x+dy*y)/Math.hypot(x,y)>.999)return {dx,dy,reach};
      const distance=Math.min(...enemies.map(z=>Math.hypot(a.x+dx*reach-z.x,a.y+dy*reach-z.y)));
      const score=distance+.7*reach+140*(dx*x+dy*y);
      if(reach>=28&&(!best||score>best.score))best={dx,dy,reach,score};
    }
    return best;
  }
  function valid(h,threat,enemies,profiles){
    if(!h||h.lead!==undefined&&!Object.hasOwn(profiles,h.lead)||!Array.isArray(h.wings)||h.wings.length>2||(!threat&&h.wings.length))return false;
    if(!['cool','immune','lost','travel'].every(k=>Number.isFinite(h[k])&&h[k]>=0))return false;
    if(h.used!==undefined||h.wind!==undefined&&(!Number.isFinite(h.wind)||h.wind<0||h.wind>h.immune))return false;
    return h.cool<=cooldown&&h.immune<=6000&&h.lost<=escape&&h.wings.every(w=>w&&Object.hasOwn(profiles,w.key)&&Number.isInteger(w.hp)&&w.hp>0&&w.hp<=enemies[threat]?.hp&&Number.isInteger(w.turn)&&w.turn>=0);
  }
  const api={fresh,cost,cooldown,escape,reset,begin,count,reason,dodge,focus,promote,tick,direction,sprintPath,advanceSprint,valid};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Hunt=api;
})(globalThis);
