// Persistent exploration, learned skills and optional survivor stories.
(function(root){
  'use strict';
  const looks={
    face:['脸型','随身份','圆脸','方脸','尖下巴'],
    skin:['肤色','随身份','白皙','小麦','深棕'],
    hair:['发型','随身份','短发','短鲍勃','马尾','寸头'],
    dye:['发色','随身份','墨黑','栗红','银灰','亚麻'],
    body:['身形','随身份','纤细','壮实','高挑','小个子'],
    coat:['上衣','随身份','工装','球衣','开衫','冲锋衣'],
    tint:['衣色','原色','苔绿','绯红','靛蓝','琥珀','米白'],
    pants:['下装','随身份','牛仔裤','短裤','工装裤','百褶裙'],
    shoes:['鞋子','随身份','帆布鞋','高帮靴','运动鞋'],
    eyes:['配饰','随身份','眼镜','眼罩','无']
  };
  const intro={
    vault:'上一次，超市的卷帘门落下时，我只来得及攥住一张小票。这一次，我在枕头底下摸到了那扇门后的整排货架。',
    farm:'上一世断粮的第七天，林默把最后一粒米让给了我。此刻我的掌心却拱出一片绿芽，泥土是热的。',
    clone:'我还记得把最后一瓶水分给林默时，他干裂的嘴唇。桌上那瓶水在我手里一分为二，连瓶口的凹痕都一模一样。',
    gate:'上一次，楼梯间挤满了感染者。我离出口只差一扇门。这次，我试着想象天台，门缝里就吹来了湿润的风。',
    rewind:'我死在这场雨里。表盘上，另一根指针落后整整一圈。再死一次，碎掉的会是这块表。',
    hush:'上一次，脚步声把它们全引来了。这一次，我踩过满地碎玻璃，门外那张惨白的脸却从我身上移开了。'
  };
  const skills={
    bolt:['穿心箭','远程伤害',24,9,7],wave:['震荡波','群伤，侧翼至少留 1 血',12,5,12],
    frost:['寒霜锁','伤害并冻结',14,6,9],blood:['虹吸','伤害并回复一半生命',16,6,10],
    aid:['急救术','恢复健康',20,8,7],wind:['疾风步','无伤秒数',2,1,6],
    breath:['回气','恢复体力',18,7,0],rage:['破军','消耗 8 生命，造成伤害',36,12,5]
  };
  // Milliseconds of active play. Timers belong to learned skills, not slots or enemies.
  const cooldown={bolt:3000,wave:6000,frost:7000,blood:8000,aid:12000,wind:10000,breath:10000,rage:6500};
  const sprint={energy:10,cd:2500,distance:108,duration:185};
  function sprintReason(s){
    if(s.dead||s.encounter||s.combat||s.posture!=='standing')return '站立时可冲刺';
    if(s.life.sprintMs)return '冲刺冷却中';
    return s.energy<sprint.energy?'体力不足':'';
  }
  function tick(s,dt){
    const timers=s.life?.cooldowns;
    if(!timers||!(dt>0))return;
    if(s.life.sprintMs)s.life.sprintMs=Math.max(0,s.life.sprintMs-dt);
    for(const id in timers){
      timers[id]-=dt;
      if(timers[id]<=0)delete timers[id];
    }
  }
  function migrate(s){
    if(!s.life||typeof s.life!=='object')return;
    if(s.life.cooldowns===undefined)s.life.cooldowns={};
    for(const h of [s.hunt,s.search?.guard?.hunt]){
      if(!Array.isArray(h?.used))continue;
      if(h.used.some(id=>!Object.hasOwn(skills,id))||!s.life.cooldowns||typeof s.life.cooldowns!=='object')continue;
      for(const id of h.used)s.life.cooldowns[id]=cooldown[id];
      delete h.used;
    }
  }
  const fresh=()=>({cooldowns:{},books:{},bar:[null,null,null,null],stories:{},beds:[null,null,null],rolls:{},cycle:0});
  const level=(s,id)=>(s.life.books[id]||[]).reduce((lv,n,i)=>n?i:lv,-1);
  function learn(s,{id,q}){
    const l=s.life,counts=l.books[id]??=[0,0,0,0,0];
    const first=!counts.some(Boolean);counts[q]++;
    if(first&&l.bar.includes(null))l.bar[l.bar.indexOf(null)]=id;
  }
  function bind(s,p,fuse){
    if(!p||s.threat||s.encounter||s.combat)return '请先脱离战斗';
    const {id,i}=p,bar=s.life.bar;
    if(!Number.isInteger(i)||i<0||i>3||!Object.hasOwn(skills,id)||level(s,id)<0)return '请选择已学的技能';
    if(fuse){
      const counts=s.life.books[id];
      if(counts[i]<2)return '需要两本同阶同名技能书';
      counts[i]-=2;counts[i+1]++;
    }else{
      const old=bar.indexOf(id);
      if(old===i)bar[i]=null;
      else{if(old>=0)bar[old]=bar[i];bar[i]=id;}
    }
    return '';
  }
  function move(s,id,q=level(s,id)){
    const [name,,base,step,energy]=skills[id],value=base+step*Math.max(0,q);
    const remaining=s.life.cooldowns[id]||0, cd=cooldown[id];
    const reason=remaining?'冷却 '+(Math.ceil(remaining/100)/10).toFixed(1)+' 秒':s.energy<energy?'体力不足':
      id==='rage'&&s.hp<=8?'生命不足':id==='aid'&&s.hp>=100?'满生命':id==='breath'&&s.energy>=100?'满体力':'';
    const desc={bolt:'箭伤',wave:'群伤',frost:'冰伤',blood:'吸血伤害',aid:'治疗',wind:'无伤',breath:'回体',rage:'重击'}[id];
    const extra={wave:'，侧翼至少留 1 点生命',frost:'，冻结 2.2 秒',blood:'，回复实际伤害的一半',rage:'，扣除 8 点生命'};
    const detail=desc+' '+value+(id==='wind'?'秒':'')+'　体力 '+energy+'　冷却 '+cd/1000+'秒';
    return {name,q,value,energy,reason,remaining,cd,detail,tip:detail+(extra[id]||'')};
  }
  const people={
    dorm:{name:'林默',title:'留一盏灯',need:{soup:1},reward:{seed:3,water:2,blade:1},
      ask:'“我梦见咱俩在码头吃鱼，醒来只剩雨声。你能煮一碗鱼汤吗？窗边那袋种子归你。”',
      accepted:'“旧码头能钓鱼。背包和柜里的鱼、水都能用，去窗下小灶煮就行。”',
      done:'“热的……我还以为再也吃不到了。种子给你，天台的阿岚知道怎么种。”'},
    clinic:{name:'许宁',title:'最后一张病床',job:'medic',x:352,y:222,need:{cloth:2},reward:{kit:1,medicine:2},
      ask:'“门后还有个发烧的学生。没有干净的布，我就得带他走了。你愿意帮我找两块吗？”',
      accepted:'“球馆的更衣柜里应该还有干毛巾。我会在这儿等。”',done:'“他退烧了。这只急救包你带着。有人在码头等我们，我今晚就走。”',
      gone:'许宁扶起病人，推开了后门。病床很快就凉了。'},
    roof:{name:'阿岚',title:'雨后的第一茬',job:'scout',x:380,y:226,need:{greens:2},reward:{seed:3,filter:1},
      ask:'“我在这儿搭了个小温棚。要是能种出两把菜，我就留在这儿，替大家守着苗。”',
      accepted:'“播种要随身带菜种和水。八小时后采收，柜里的菜也可以交。”',
      done:'“菜叶上还有水珠呢。说好了，我留下。下次收菜，我帮你多留一把。”',
      gone:'阿岚把棚门钥匙留在花盆里，背起行囊下了楼。'},
    pier:{name:'老周',title:'渡船费',job:'stranger',x:365,y:226,need:{fish:2},reward:{shaft:2,water:2},
      ask:'“小船还差两条鱼做干粮。你要是肯分给我，我就把备用的鱼竿拆给你。”',
      accepted:'“等鱼影游到浮标下再提竿。没力气就歇歇，船还没开。”',done:'“伸缩节能给短矛用。雾散了我就走，你替我看好这根钓竿。”',
      gone:'船笛响了一声。老周解开缆绳，消失在海雾里。'}
  };
  const time=s=>24*(s.day-1)+s.hour;
  const person=s=>!s.search.inside&&s.life.stories[s.zone]!=='gone'?people[s.zone]:null;
  const dishes=['broth','meal','fried','stew','rollMeal'];
  function lines(s){
    const v=person(s),phase=s.life.stories[s.zone];
    return v&&(phase==='accepted'?v.accepted:phase==='done'?v.done:v.ask);
  }
  function actions(s,add,D){
    if(s.search.inside||s.threat||s.encounter||s.combat)return;
    const v=person(s),home=s.zone==='dorm',store=home?s:s.bag;
    if(v){
      const phase=s.life.stories[s.zone],group=home?'roommate':'survivor';
      if(!phase){
        add('acceptJob','接下委托 · '+v.title,D.text(v.need)+' → '+D.text(v.reward),group);
        add('deferJob','先不答应','稍后可以再来谈',group);
        if(!home)add('sendAway','让对方离开','对方会永久离开，本局无法再领取这份委托',group,'',true);
      }else if(phase==='accepted'){
        const payment=D.plan(s,v.need,home?{}:v.reward,!home);
        add('deliverJob','交付 · '+v.title,payment.source+' → '+D.text(v.reward),group,payment.reason);
      }else if(!home)add('visitJob','再聊几句',v.title+' · 已完成',group);
    }
    if(home)for(const k of dishes){
      const [name,need,out]=D.recipes[k];
      add('cook_'+k,name+'　×'+Object.values(out)[0],D.text(need)+' · 30 分钟','kitchen',D.kitchen(s,k).reason);
    }
    if(s.zone==='roof')s.life.beds.forEach((ready,i)=>{
      const left=ready-time(s),label='苗床 '+(i+1)+' · ';
      if(ready===null)add('sow'+i,label+'播种','菜种 ×1　饮水 ×1　体力 −3','garden',
        !s.bag.seed||!s.bag.water?'背包需要 1 菜种和 1 饮水':s.energy<3?'体力不足':'');
      else add('reap'+i,label+(left>0?'生长中':'收菜'),'收获鲜蔬 ×'+(s.life.stories.roof==='done'?4:3),'garden',
        left>0?'还需 '+left+' 小时':!D.fits(s,{greens:1})?'背包已满':'');
    });
  }
  function handle(s,id,D,cost,note){
    const v=person(s),l=s.life;
    if(id==='acceptJob'){l.stories[s.zone]='accepted';note(s,v.accepted,'choice');}
    else if(id==='deferJob')note(s,'“没关系，想好了再来。”');
    else if(id==='sendAway'){l.stories[s.zone]='gone';note(s,v.gone,'choice');}
    else if(id==='deliverJob'){
      const store=s.zone==='dorm'?s:s.bag;
      D.spend(s,D.plan(s,v.need,s.zone==='dorm'?{}:v.reward,s.zone!=='dorm'));D.add(store,v.reward);
      l.stories[s.zone]=['clinic','pier'].includes(s.zone)?'gone':'done';
      note(s,v.done+'　获得 '+D.text(v.reward),'good');
    }else if(id==='visitJob')note(s,v.done);
    else if(/^sow[012]$/.test(id)){
      s.bag.seed--;s.bag.water--;cost(s,.5,3);
      const hours=s.power?.id==='farm'?4:8;
      l.beds[+id[3]]=time(s)+hours;note(s,'播种完成，'+hours+' 小时后收菜。','good');
    }else if(/^reap[012]$/.test(id)){
      const n=l.stories.roof==='done'?4:3;
      l.beds[+id[4]]=null;D.add(s.bag,{greens:n});cost(s,.5,0);note(s,'收获鲜蔬 ×'+n,'good');
    }else return false;
    return true;
  }
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  function valid(s,areas,rooms,enemies){
    const l=s.life;
    if(!l||!l.books||!l.stories||!l.rolls||!count(l.cycle))return false;
    if(l.sprintMs!==undefined&&(!Number.isFinite(l.sprintMs)||l.sprintMs<0||l.sprintMs>sprint.cd))return false;
    if(!l.cooldowns||typeof l.cooldowns!=='object'||Array.isArray(l.cooldowns)||
      !Object.entries(l.cooldowns).every(([k,v])=>Object.hasOwn(skills,k)&&Number.isFinite(v)&&v>0&&v<=cooldown[k]))return false;
    if(s.appearance!==undefined&&(!s.appearance||Array.isArray(s.appearance)||Object.entries(s.appearance).some(([k,n])=>!Object.hasOwn(looks,k)||!count(n)||n>=looks[k].length-1)))return false;
    return Object.entries(l.books).every(([k,v])=>Object.hasOwn(skills,k)&&Array.isArray(v)&&v.length===5&&v.every(count))&&
      Array.isArray(l.bar)&&l.bar.length===4&&new Set(l.bar.filter(Boolean)).size===l.bar.filter(Boolean).length&&l.bar.every(k=>k===null||Object.hasOwn(skills,k)&&level(s,k)>=0)&&
      Array.isArray(l.beds)&&l.beds.length===3&&l.beds.every(t=>t===null||Number.isFinite(t)&&t>=0&&t<=time(s)+8)&&
      Object.entries(l.stories).every(([z,v])=>Object.hasOwn(people,z)&&['accepted','done','gone'].includes(v)&&!(z==='dorm'&&v==='gone'))&&
      Object.entries(l.rolls).every(([z,v])=>(Object.hasOwn(areas,z)||Object.hasOwn(rooms,z))&&(v===null||Object.hasOwn(enemies,v)));
  }
  const api={looks,intro,skills,cooldown,sprint,sprintReason,tick,migrate,fresh,level,learn,bind,move,people,time,person,lines,dishes,actions,handle,valid};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Life=api;
})(globalThis);
