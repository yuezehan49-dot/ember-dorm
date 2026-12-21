// Close-up interaction. All changes go through the same saved rules as the world.
(()=>{
  'use strict';
  const {S,D,AREAS}=DormEngine, root=document.getElementById('rummage');
  const {icons}=Locker;
  const names={locker:'拉开柜门',shelf:'移开挡板',drawer:'拉出抽屉',case:'掀开箱盖'};
  let sweeping=false,summary='',picked={},earned=0;
  let s,zone,index,remote,advance,leave,drag,focus,lock,fast,timer;
  function draw(c,state){
    const place=state.search.inside||state.zone;
    if(!S.catalog[place])return;
    c.save();
    for(const [i,{x,y,kind}] of S.catalog[place].entries()){
      const b=S.box(state,place,i),steel=kind==='locker',rack=kind==='shelf';
      const h=S.height(kind),base=steel?'#486463':rack?'#6d5038':'#744d35';
      const face=steel?'#708a81':'#996845',dark='#1e2928';
      const rect=(a,d,w,l,color)=>{c.fillStyle=color;c.fillRect(x+a,y+d,w,l);};
      rect(-27,h/2-2,56,7,'#08131b84');rect(-24,-h/2,48,h+2,dark);
      rect(-22,-h/2+2,44,h-2,base);rect(-24,-h/2,48,3,steel?'#a0b2a1':'#d2a76c');
      for(let j=0;j<2;j++){
        const half=steel||kind==='case',a=half?j*21-20:-20,d=5-h/2+(half?0:j*(h-5)/2|0);
        const w=half?19:40,l=half?h-7:Math.floor((h-7)/2);
        rect(a,d,w,l,dark);
        if(b.steps.every((v,k)=>k%2!==j||v===3))continue;
        if(rack||b.steps[j]){
          rect(a+3,d+l-9,8,8,'#92714c');rect(a+5,d+l-11,4,3,'#b89c70');
          rect(a+12,d+l-6,w-14,6,'#746551');rect(a+12,d+l-6,w-14,2,'#c8ae7d');
        }else{
          rect(a,d,w,l-2,face);rect(a,d,w,2,steel?'#8ba39a':'#bb895b');
          if(steel)for(let k=0;k<3;k++)rect(a+4,d+5+k*4,11,2,base);
          rect(a+(steel?(j?2:14):w/2-4),d+Math.floor(l/2),steel?3:8,steel?9:3,'#eac686');
        }
      }
      // Story props are part of the furniture, with no floating marker.
      if(place==='dorm'&&i===2&&Trail.step(state)===0){
        rect(-9,-9,19,12,'#141b1d');rect(-8,-8,17,4,'#d9ae69');
        rect(-6,-3,3,3,'#efe1ad');rect(4,-3,3,3,'#efe1ad');
      }
      if(place==='roof'&&i===0){
        rect(-20,-26,2,52,'#211b1d');rect(-19,-26,6,2,'#49302a');rect(-15,-26,2,5,'#372629');
        rect(-23,-20,9,31,'#8e2925');rect(-21,-20,4,29,'#e04d3b');rect(-24,-20,11,3,'#fa7c59');
        rect(-23,-7,9,3,'#f2b779');rect(-21,11,5,7,'#af4432');
      }
      if(place==='tower'&&i===1){
        rect(-10,-15,20,19,'#18272a');rect(-9,-14,18,15,'#e9b03a');
        for(let j=0;j<5;j++){rect(1-j,-13+j,4,1,'#1c2024');rect(1-j,-8+j,4,1,'#1c2024');}
        rect(-5,-9,9,2,'#1c2024');
      }
    }
    c.restore();
  }
  function inventory(){
    const home=remote||zone==='dorm',store=home?s:s.bag;
    const cap=home?D.keys.length:D.limit(s),list=D.slots(s,home?'home':'bag');
    const parked=S.stash(s,zone,index),keys=Object.keys(parked);
    function slot(k,retrieve=false){
      if(!k)return '<div></div>';
      const n=retrieve?parked[k].n:store[k],movable=!home&&!D.basic.includes(k);
      const records=retrieve?parked[k].gear:s.base.gear?.[home?'home':'bag'][k]||[];
      const tier=(D.weapons.includes(k)||D.G.slots.includes(k))&&D.G.tiers[Math.max(0,...records.map(v=>v.quality||0))];
      const label=(movable?(retrieve?'取回 ':'暂存 '):'')+D.items[k][0]+' ×'+n+(tier?' · '+tier.name:'');
      const tag=movable?'button':'div';
      return '<'+tag+' '+(retrieve?'data-retrieve':'data-stack')+'="'+k+'" title="'+label+'" aria-label="'+label+'"'+
        (tier?' style="border-color:'+tier.color+'"':'')+(movable&&(timer||sweeping)?' disabled':'')+'>'+icons[k]+'<b>'+n+'</b></'+tag+'>';
    }
    const used=D.keys.slice(4).filter(k=>store[k]).length;
    return '<h3>'+(home?'404 仓库':'随身背包')+'<small>'+(home?list.filter(Boolean).length+' / '+cap:'通用格 '+used+' / '+(cap-4))+'</small></h3>'+
      '<div class="stash '+(home?'home-grid':'')+'">'+list.map(k=>slot(k)).join('')+'</div>'+
      (home?'<p>取出后直接入库</p>':'<h4>原地暂存 <small>仅限此处 · '+keys.length+' / 5</small></h4>'+
      '<div class="stash parked">'+Array.from({length:5},(_,i)=>slot(keys[i],true)).join('')+'</div>'+
      '<p>点通用物品整叠暂存，点下排取回。</p>');
  }
  function transfer(k,put){
    if(timer||sweeping||drag)return;
    const n=put?s.bag[k]:S.stash(s,zone,index)[k].n;
    const next=advance(put?'stow':'retrieve',{zone,box:index,part:0,item:k,remote});
    if(!next)return;
    s=next;summary=(put?'已暂存 ':'已取回 ')+D.items[k][0]+' ×'+n;
    GameAudio.sound(put?'rustle':'collect');render();
  }
  function definition(){
    if(typeof index!=='string')return S.catalog[zone][index];
    const body=S.box(s,zone,index),v=DormEngine.I.profiles[body.variant];
    return {kind:'pockets',name:(body.rank==='boss'?'首领 · ':body.rank?'精英 · ':'')+v.name+' · 搜身',color:v.color};
  }
  function compartment(j){
    const {kind}=definition(),b=S.box(s,zone,index),n=b.steps[j];
    const pockets=kind==='pockets',clutter=pockets?j%3:(index+j+zone.length)%3;
    const hidden=b.pocket?.part===j&&b.pocket.exposed;
    const label=pockets?(j?'旧布片':'纸团'):hidden?'暗格':['旧报纸','旧衣物','纸盒'][clutter];
    const [key,num]=S.loot(s,zone,index,j);
    const rank=D.weapons.includes(key)?D.G.grade(b):D.G.slots.includes(key)?D.G.tiers[j>=2?b.armorRank||0:0]:null;
    const book=b.book?.part===j&&!hidden?b.book:null;
    const compact=b.steps.length>2;
    const what=[pockets?(j>1?'打开战利品袋':j?'拉开随身包':'解开外衣口袋'):names[kind],'翻开'+label,rank?rank.name+' '+D.items[key][0]:(compact?'':'取走 ')+D.items[key][0]+' ×'+num,'已取空'][n];
    const tint=n===2&&rank?' style="--rank:'+rank.color+'"':'';
    return '<button class="compartment step'+n+'"'+tint+' data-part="'+j+'" '+(n===3?'disabled':'')+'>'+
      '<span class="cavity">'+(n===2?'<span class="found'+(rank?' rare':'')+'">'+icons[key]+'<b>×'+num+'</b></span>':'')+
      (n<=1?'<span class="debris stuff'+clutter+'"><i></i><i></i><i></i></span>':'')+
      '<span class="front"><i></i><b></b><i></i></span></span>'+
      (book&&n===2?'<b class="foundBook" style="color:'+D.G.tiers[book.q].color+'">附书 · '+DormEngine.L.skills[book.id][0]+'</b>':'')+'<span class="instruction">'+what+'</span></button>';
  }
  function render(changed=-1){
    const defs=S.catalog[zone],def=definition(),b=S.box(s,zone,index);
    const location=AREAS[zone]?.name||Floors.rooms[zone].name;
    const tabs=remote;
    const options=def.kind!=='pockets'&&!tabs&&!S.room(zone)&&zone!=='dorm'&&!b.steps.some(Boolean);
    const clues=S.room(zone)||def.kind==='pockets'?[]:Trail.contents(s,zone,index);
    const risk=DormEngine.alerts(s);
    const forecast='噪音 '+s.noise+' → '+S.fastNoise(s)+(risk?' · 将引来追击':' · 不引来追击');
    const info=options?'<button data-fast aria-pressed="'+fast+'">'+(fast?(DormEngine.cloaked(s)?'快搜 · 无声':'快搜 · 噪音 +32'):'轻搜 · 30 分钟')+'</button><small class="'+(risk?'loud':'')+'">快搜　'+forecast+'</small>':'';
    const total=b.steps.length,done=b.steps.filter(n=>n===3).length;
    const status=S.empty(b)?b.day?'第 '+b.day+' 天补货':'已经搜空':'已取 '+done+' / '+total+' 格';
    const likely=clues.length?'　·　可能有 '+clues.map(k=>D.items[k][0]).join('、'):'';
    const coins='<span class="wallet" aria-live="polite"><i></i>'+s.base.credit+' 金币'+(earned?'　本次 +'+earned:'')+'</span>';
    const gains=Object.entries(picked).map(([k,n])=>'<span title="'+D.items[k][0]+'">'+icons[k]+' ×'+n+'</span>').join('');
    root.innerHTML='<article><header><div><small>'+(remote?'隔空收仓　/　':'')+location+'　·　'+String(Math.floor(s.hour)).padStart(2,'0')+(s.hour%1?':30':':00')+'　'+coins+'</small><h2>'+def.name+'<small>'+likely+'</small></h2></div>'+
      info+(tabs?'<nav>'+defs.map((d,i)=>'<button data-unit="'+i+'" aria-pressed="'+(i===index)+'">'+d.name+(S.empty(S.box(s,zone,i))?' · 空':'')+'</button>').join('')+'</nav>':'')+
      '<button data-leave>'+'收起'+'</button></header>'+
      '<section><div class="furniture '+def.kind+' size'+total+(sweeping?' sweeping':'')+'" style="--coat:'+(def.color||'#536960')+'">'+b.steps.map((_,j)=>compartment(j)).join('')+'</div>'+
      '<aside>'+inventory()+'</aside></section>'+
      '<footer><div>'+status+'</div><div class="got">'+gains+'</div><span aria-live="polite">'+(summary||(sweeping?'正在翻找…':'点击或拖动翻找'))+'</span>'+
      '<button data-collect'+(S.empty(b)?' disabled':'')+'>'+(sweeping?'停止搜集':'一键搜集')+'</button></footer></article>';
    if(changed>=0)root.querySelector('[data-part="'+changed+'"]').classList.add('changed');
  }
  function take(j){
    if(performance.now()<lock||root.hidden||timer)return;
    const b=S.box(s,zone,index),step=b.steps[j];
    if(sweeping||step===undefined||step===3)return;
    summary='';
    if(step===1){
      const el=root.querySelector('[data-part="'+j+'"]');
      const duration=fast?230:s.character==='scout'?480:760;
      el.style.setProperty('--delay',duration+'ms');
      el.classList.add('digging');
      GameAudio.sound('rustle');
      timer=setTimeout(()=>{timer=null;commit(j,step);},duration);return;
    }
    commit(j,step);
  }
  function commit(j,step){
    const [key,num]=S.loot(s,zone,index,j);
    const from=root.querySelector('[data-part="'+j+'"] .found')?.getBoundingClientRect();
    const next=advance(['unseal','uncover','pick'][step],{zone,box:index,part:j,remote,fast});
    if(!next)return;
    const gain=next.base.credit-s.base.credit;
    earned+=gain;
    const {book,pocket}=S.box(s,zone,index);
    if(step===2&&book?.part===j&&!(pocket?.part===j&&pocket.exposed)){
      summary='习得 '+D.G.tiers[book.q].name+' · '+DormEngine.L.skills[book.id][0];
      GameAudio.sound('power');
    }
    if(step===2&&(S.box(next,zone,index).steps[j]!==2))picked[key]=(picked[key]||0)+num;
    s=next;
    const steps=S.box(s,zone,index).steps;
    focus=steps[j]===3?steps.findIndex(n=>n!==3):j;
    lock=step===2?performance.now()+125:0;
    GameAudio.sound(gain?'coin':[definition().kind==='pockets'?'rustle':definition().kind,'click','collect'][step]);
    render(j);
    if(gain){
      const rect=root.querySelector('[data-part="'+j+'"]').getBoundingClientRect();
      const coin=document.createElement('b');
      coin.className='wallet coinDrop';coin.innerHTML='<i></i> +'+gain;
      coin.style.left=rect.left+rect.width/2+'px';coin.style.top=rect.top+rect.height/2+'px';
      document.body.append(coin);
      const fly=coin.animate([{transform:'translate(-50%,0)'},{transform:'translate(-50%,-45px)',offset:.65},{transform:'translate(-50%,-65px)',opacity:0}],{duration:870,easing:'ease-out'});
      fly.onfinish=()=>coin.remove();
    }
    if(!from)return;
    const target=root.querySelector('[data-stack="'+key+'"]');
    if(!target){
      if(!sweeping){summary+=' · 物品留在原处';render();}
      return;
    }
    const to=target.getBoundingClientRect();
    const icon=target.querySelector('svg').cloneNode(true);
    icon.style.cssText='position:fixed;pointer-events:none;z-index:100;width:60px;height:60px;left:'+(from.x+from.width/2-30)+'px;top:'+(from.y+from.height/2-30)+'px';
    document.body.append(icon);
    const x=to.x+to.width/2-from.x-from.width/2,y=to.y+to.height/2-from.y-from.height/2;
    const flight=icon.animate([{transform:'none'},{transform:'translate('+x*.45+'px,'+(y*.5-68)+'px) scale(1.35)'},{transform:'translate('+x+'px,'+y+'px) scale(.68)'}],{duration:360,easing:'ease-in-out'});
    flight.onfinish=()=>icon.remove();
    target.animate([{background:'#ba985c',transform:'scale(1.13)'},{background:'#111e23',transform:'none'}],{delay:280,duration:350});
  }
  function stop(){
    clearTimeout(timer);timer=null;sweeping=false;drag=null;summary='';
  }
  function sweep(){
    if(!sweeping||root.hidden)return;
    timer=null;
    const j=S.nextPart(s,zone,index,remote||zone==='dorm',D);
    if(j<0){
      const learned=summary;stop();
      summary=S.empty(S.box(s,zone,index))?(learned||'已全部收取'):(learned?learned+' · ':'')+'通用格已满，可原地暂存';
      render();return;
    }
    const step=S.box(s,zone,index).steps[j],before=s;
    commit(j,step);
    if(root.hidden||before===s){stop();if(!root.hidden)render();return;}
    const steps=S.box(s,zone,index).steps;
    const delay=step===0?80:step===1?(steps.includes(1)?95:390):140;
    timer=setTimeout(sweep,delay);
  }
  function toggleSweep(){
    if(sweeping){stop();render();return;}
    if(timer||drag||S.empty(S.box(s,zone,index)))return;
    summary='';sweeping=true;sweep();
  }
  function change(i){
    stop();picked={};earned=0;fast=false;index=i;lock=0;
    if(typeof i==='number'){
      const next=advance('inspectBox',{zone,box:i,part:0,remote});
      if(!next){close();return;}
      s=next;
    }
    focus=S.box(s,zone,i).steps.findIndex(n=>n!==3);
    render();GameAudio.sound('page');
  }
  function close(){stop();root.hidden=true;root.replaceChildren();leave();}
  function open(state,z,i,far,step,done){
    s=state;zone=z;remote=far;advance=step;leave=done;lock=0;
    root.hidden=false;change(i);
  }
  function key(k){
    if(k==='Escape')return close();
    if(k==='Shift')return root.querySelector('[data-fast]')?.click();
    if(k==='Tab'&&(remote))return change((index+1)%3);
    if(k==='f')return toggleSweep();
    if(/^[1-9]$/.test(k)||k==='e')take(k==='e'?focus:+k-1);
  }
  root.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn||btn.disabled)return;
    if(btn.dataset.stack)return transfer(btn.dataset.stack,true);
    if(btn.dataset.retrieve)return transfer(btn.dataset.retrieve,false);
    if(btn.hasAttribute('data-collect'))return toggleSweep();
    if(btn.hasAttribute('data-fast')){fast=!fast;render();GameAudio.sound('click');return;}
    if(btn.hasAttribute('data-leave'))return close();
    if(btn.dataset.unit!==undefined)return change(+btn.dataset.unit);
    if(btn.dataset.part!==undefined)take(+btn.dataset.part);
  };
  root.onpointerdown=e=>{
    const part=e.target.closest('[data-part]');
    const obj=e.target.closest('.step1 .debris,.found');
    if(sweeping||timer||!part||!obj||e.button!==0)return;
    drag={j:+part.dataset.part,obj,x:e.clientX,y:e.clientY};
    obj.setPointerCapture(e.pointerId);
  };
  root.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y,zoom=root.getBoundingClientRect().width/1280;
    drag.obj.style.transform='translate('+dx/zoom+'px,'+dy/zoom+'px) rotate('+dx*.035+'deg)';
    drag.obj.classList.add('moving');
  };
  root.onpointercancel=()=>{if(drag){drag.obj.removeAttribute('style');drag.obj.classList.remove('moving');drag=null;}};
  root.onpointerup=e=>{
    if(!drag)return;
    const {j,obj,x,y}=drag;
    const moved=Math.hypot(e.clientX-x,e.clientY-y)>22;
    const inside=document.elementFromPoint(e.clientX,e.clientY)?.closest('#rummage aside');
    root.onpointercancel();
    if(!moved)return;
    if(obj.classList.contains('debris')||inside)take(j);
    else lock=performance.now()+150;
  };
  window.Rummage={key,open,draw};
})();
