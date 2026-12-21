// Pixel silhouettes are shared by the field bar and the skill book.
(function(root){
  'use strict';
  const E=typeof module!=='undefined'?require('./engine'):root.DormEngine;
  const {L,D}=E;
  const glyphs={
    bolt:['#63dbff','凝弓射出光箭，远程命中当前目标。',
      '<path d="M4 20L20 4M3 15L9 9M10 21L16 15" stroke="currentColor" stroke-width="2"/><path d="M11 4L21 3L20 13L17 8Z M2 17L7 14L10 17L5 22L5 19Z"/><path d="M7 16L18 5" stroke="#fff" stroke-width="2"/>'],
    wave:['#ffbc59','震击地面，波及所有追兵。侧翼敌人至少保留 1 点生命。',
      '<path d="M3 5L9 11V15L3 10Z M21 5L15 11V15L21 10Z M10 2H14V13L12 16L10 13Z"/><path d="M7 14L2 16V18L8 20H16L22 18V16L17 14M6 22H18" fill="none" stroke="currentColor" stroke-width="1.6"/><path fill="#fff6d5" d="M4 15L11 16L12 11L13 16L20 15L13 18H11Z"/>'],
    frost:['#85caff','打断扑击，冰冻目标 2.2 秒。',
      [0,60,120,180,240,300].map(a=>'<path transform="rotate('+a+' 12 12)" d="M11 12V8L8 5V3L11 5V1H13V5L16 3V5L13 8V12Z"/>').join('')+'<path d="M12 8L16 12L12 16L8 12Z" fill="#f4ffff"/>'],
    blood:['#ff587b','从目标身上吸取生命，回复实际伤害的一半，向下取整。',
      '<path d="M12 1L19 12V17L15 21H9L5 17V12Z"/><path d="M12 5L17 13V17L13 19H10L13 15Z" fill="#a31e49"/><path d="M8 12V16L11 18M2 13L2 9L6 5M22 11V16L19 20" stroke="#ffcddd" stroke-width="1.7" fill="none"/>'],
    aid:['#60ec99','快速处理伤口，立即恢复生命。满血时无法施放。',
      '<path d="M3 5L12 2L21 5V14L18 18L12 22L6 18L3 14Z"/><path d="M5 7L12 4L19 7V14L12 19L5 14Z" fill="#237455"/><path fill="#f8ffe4" d="M10 7H14V10H17V14H14V17H10V14H7V10H10Z"/>'],
    wind:['#72eddf','借风避开攻击，持续期间免受扑咬和抓伤。可同时移动。',
      '<path d="M2 16L7 7L21 2L18 7L11 10L18 9L15 13L8 15L13 16L9 19H4Z"/><path d="M2 22L14 9M13 21H19L22 17" stroke="#e7fffc" stroke-width="1.7" fill="none"/>'],
    breath:['#7cafff','聚气恢复体力。体力已满时无法施放。',
      '<path d="M3 19L12 13L21 19V22L12 17L3 22Z M3 12L12 6L21 12V15L12 10L3 15Z"/><path d="M5 6L12 1L19 6L12 4Z M10 20H14V23H10Z" fill="#eefcff"/>'],
    rage:['#ff8842','消耗 8 点生命跃起重劈。生命不足时无法施放。',
      '<path d="M2 2L8 4L20 18L18 20L4 8Z M22 2L20 8L6 20L4 18L16 4Z"/><path d="M4 4L12 14L20 4L12 11Z M2 16L8 22M16 22L22 16" stroke="#fff2b1" stroke-width="2"/>'],
    sprint:['#ffd288','沿移动方向快速冲出一段距离，静止时沿面向冲刺。遇阻停下，期间仍会受伤。',
      '<path d="M4 4H9L15 12L9 20H4L10 12Z M13 4H17L23 12L17 20H13L19 12Z"/><path fill="#fff6d2" d="M1 8H6V10H1ZM0 12H8V14H0ZM3 16H6V17H3Z"/>']
  };
  function icon(id){
    const [color,,paths]=glyphs[id];
    return '<svg viewBox="0 0 24 24" fill="currentColor" style="color:'+color+'" aria-hidden="true" shape-rendering="crispEdges">'+paths+'</svg>';
  }
  function info(s,id){
    if(id==='sprint')return {name:'冲刺',grade:'移动',color:'#d6b775',detail:'位移上限 '+L.sprint.distance+' 像素',...L.sprint};
    const m=L.move(s,id),tier=D.G.tiers[m.q];
    const stat={aid:'恢复生命',wind:'无伤时长',breath:'恢复体力',wave:'每个目标伤害'}[id]||'伤害';
    return {name:m.name,grade:tier.name,color:tier.color,detail:stat+' '+m.value+(id==='wind'?' 秒':''),energy:m.energy,cd:m.cd};
  }
  function slot(s,id,i,combat){
    const sprint=id==='sprint',attr=sprint?'data-ui="sprint"':'data-skill="'+i+'"';
    if(!id)return '<button class="skillCell vacant" '+attr+' aria-label="空技能槽 '+(i+1)+'" '+(combat?'disabled':'')+'><span aria-hidden="true">＋</span><span class="skillTip">空技能槽 · 在背包的技能书页装配</span></button>';
    const {name,grade,color,detail,energy,cd}=info(s,id);
    const description=glyphs[id][1],cost='体力 '+energy+'　冷却 '+cd/1000+' 秒';
    return '<button class="skillCell" '+attr+' style="--tier:'+color+'" aria-label="'+name+' · '+grade+' · '+detail+' · '+cost+'">'+
      icon(id)+'<span class="coolMask"></span><strong class="clockText"></strong>'+
      '<span class="skillTip" role="tooltip"><b>'+name+'<em>'+grade+'</em></b><span>'+description+'</span><strong>'+detail+'</strong><small>'+cost+
      (!sprint&&!combat?'　·　点击调整技能':'')+'</small><i></i></span></button>';
  }
  function render(el,s,combat){
    const key=s.life.bar.map(id=>id?id+L.level(s,id):'-').join('/')+combat;
    if(el.dataset.layout!==key){
      el.dataset.layout=key;
      el.innerHTML=[...s.life.bar,'sprint'].map((id,i)=>slot(s,id,i,combat)).join('');
    }
    update(el,s,combat);
  }
  function update(el,s,combat){
    for(let i=0;i<el.children.length;i++){
      const id=i===4?'sprint':s.life.bar[i];
      if(!id)continue;
      const sprint=id==='sprint',button=el.children[i];
      const ms=sprint?s.life.sprintMs||0:s.life.cooldowns[id]||0;
      const cd=sprint?L.sprint.cd:L.cooldown[id];
      const time=ms?(Math.ceil(ms/100)/10).toFixed(1):'';
      const reason=ms?'冷却中':sprint?L.sprintReason(s):combat?L.move(s,id).reason:'';
      const key=time+reason;
      if(button.dataset.status===key)continue;
      button.dataset.status=key;
      button.classList.toggle('cooling',!!ms);
      button.classList.toggle('unavailable',!!reason&&!ms);
      button.setAttribute('aria-disabled',String(!!reason&&(sprint||combat)));
      button.querySelector('.clockText').textContent=time;
      button.style.setProperty('--remaining',100*ms/cd+'%');
      button.querySelector('.skillTip i').textContent=ms?'冷却剩余 '+time+' 秒':reason;
    }
  }
  const api={icon,info,render,update,glyphs};
  if(typeof module!=='undefined')module.exports=api;else root.SkillBar=api;
})(globalThis);
