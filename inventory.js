/* Original pixel icons. Item quantities come from the same stacks used by survival actions. */
window.Locker=(()=>{
  const D=window.District,E=window.DormEngine,G=D.G;
  const cream='#fff1c3',dark='#243343',gold='#ecac55',red='#d95d47',silver='#b9d2c9',blue='#62b8db',green='#7fc679';
  function icon(k){
    let a='';
    const r=(x,y,w,h,c)=>a+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
    const p=(d,c)=>a+='<path d="'+d+'" fill="'+c+'"/>';
    const cross=(x,y,c)=>{r(x+2,y,3,7,c);r(x,y+2,7,3,c);};
    const bar=(x,y,w,h,c)=>{r(x,y,w,h,c);r(x,y,w,1,'#ffffff66');r(x,y+h-2,w,2,'#10171944');r(x+w-2,y,2,h,'#10171922');};
    const leaf=(x,y,c)=>{p('M'+x+' '+y+'v-5h2v-2h5v5h-2v2Z',c);r(x+2,y-4,2,2,'#dbefa0');};
    r(3,21,18,2,'#0004');
    switch(k){
      case 'axe':
        p('M3 20L17 3l3 2L6 23Z','#bd8057');p('M9 5l4-4 10 8-6 6-3-7Z',red);bar(17,10,5,3,silver);break;
      case 'hammer':
        p('M3 19L17 4l3 3L6 22Z',gold);p('M8 5l5-5 11 11-5 5Z','#7e9998');p('M9 4l3-3 10 10-2 3Z',silver);break;
      case 'fork':
        p('M1 21L18 4l2 2L3 23Z',silver);p('M11 13l-3-4 7-7-4 7 4 4 7-4-7 7Z',blue);bar(6,14,5,4,gold);break;
      case 'helmet':
        p('M2 15V9h3V5h4V3h7v2h4v4h2v9h-6v-3Z','#68967f');bar(1,11,22,4,dark);bar(6,8,12,3,silver);bar(17,14,4,6,gold);break;
      case 'boots':
        for(const x of [1,12]){bar(x+3,4,7,14,'#955938');bar(x,15,10,6,'#bd835b');bar(x,19,10,3,dark);bar(x+3,9,7,2,cream);}break;
      case 'fried':case 'stew':case 'wrap':
        bar(2,10,20,7,k==='wrap'?green:cream);bar(5,17,14,4,k==='stew'?blue:silver);
        bar(4,7,15,6,k==='fried'?'#ec9050':k==='stew'?'#ddc89e':'#d09c57');
        for(let j=0;j<3;j++)bar(6+j*5,6+j%2,2,5,k==='stew'?green:k==='wrap'?red:'#a44d31');break;
      case 'joint':
        bar(3,7,18,11,'#669091');bar(2,5,5,15,silver);bar(17,5,5,15,silver);
        for(let x=9;x<17;x+=3)r(x,8,1,8,cream);break;
      case 'blade':
        p('M2 18L15 4h7v6L8 22H2Z',silver);p('M3 21L21 4v5L8 21Z',cream);
        for(let j=0;j<3;j++)r(7+j*4,15-j*4,2,2,dark);break;
      case 'core':
        bar(4,5,16,14,'#936951');bar(6,3,12,18,gold);bar(8,6,8,12,'#533835');
        for(let j=0;j<3;j++)r(6,7+j*4,12,2,'#ffca7f');break;
      case 'shaft':
        bar(10,1,4,13,silver);bar(8,8,8,10,'#829ca4');bar(7,13,10,10,'#57747d');
        r(7,13,10,2,gold);r(8,8,8,2,cream);r(10,16,2,5,silver);break;
      case 'bracer':
        for(const x of [2,13]){
          bar(x,4,9,17,'#496567');bar(x+1,6,6,11,'#749b99');
          r(x,5,9,3,gold);r(x,15,9,2,silver);r(x+2,10,2,4,cream);
        }break;
      case 'vest':
        p('M5 2h5v4h4V2h5v6h3v14H2V8h3Z','#61877b');
        bar(4,8,16,7,'#344d50');r(6,9,12,2,silver);r(11,7,2,14,dark);
        for(let x=3;x<20;x+=5)bar(x,15,4,6,'#b49c63');break;
      case 'pipe':
        p('M3 19L18 4l3 3L6 22Z',silver);p('M5 21L20 6l1 1L6 22Z','#637a87');
        bar(16,3,6,5,'#93b3bb');r(18,4,3,2,dark);bar(2,17,6,5,'#829197');break;
      case 'knife':
        p('M7 14L19 2h3v7L11 17Z',silver);p('M10 16L22 5v4L12 18Z',cream);
        p('M2 20l6-7 3 3-6 7Z','#a85839');p('M5 12l2-2 7 7-2 2Z',gold);r(4,18,2,2,cream);break;
      case 'bat':
        p('M4 19l6-8 6-8 4-1 3 3-1 4-8 6-8 6Z','#c67d43');
        p('M10 13L18 3h3L11 14Z','#ffcf7c');p('M2 19l6-6 3 3-6 6Z',red);r(2,20,4,3,cream);break;
      case 'spear':
        p('M1 21L16 6l2 2L3 23Z','#d8974e');p('M12 9l4-5 7-3-3 7-5 4Z',silver);
        p('M15 12l8-11-3 7Z',cream);bar(10,10,5,4,red);r(9,14,3,1,cream);break;
      case 'food':
        bar(4,3,16,18,'#c08943');r(4,4,16,3,red);r(4,17,16,2,red);bar(6,8,12,8,cream);
        for(let i=0;i<3;i++)r(8+i*3,10,1,3,'#af7743');break;
      case 'water':
        bar(9,1,6,4,'#97e5f5');r(9,5,6,2,silver);bar(6,7,12,15,'#a3d8e2');r(7,10,10,10,'#328cbe');r(6,12,12,5,'#7bdbef');r(8,8,2,11,'#edffffa0');break;
      case 'scrap':
        for(let i=0;i<2;i++){
          const x=i?2:10,y=i?10:3;
          r(x+3,y,6,12,silver);r(x,y+3,12,6,silver);r(x+1,y+1,10,10,'#799094');r(x+2,y+2,8,7,silver);r(x+4,y+4,4,4,dark);
        }break;
      case 'medicine':
        bar(3,6,18,14,'#d6c5ae');r(4,6,9,12,cream);r(8,6,1,12,silver);bar(12,5,9,14,'#efead3');cross(13,8,red);break;
      case 'rice':case 'seed':
        bar(7,2,10,4,'#b89459');r(8,6,8,2,red);bar(5,8,14,13,k==='rice'?'#e3cf9e':'#938454');
        if(k==='seed'){leaf(10,16,green);r(9,14,2,4,cream);}else for(let i=0;i<8;i++)r(7+i*3%10,10+i*5%8,2,1,cream);break;
      case 'greens':case 'herb':
        r(10,11,3,10,'#688650');leaf(11,10,green);leaf(4,14,'#599c5a');leaf(13,15,'#9fd557');leaf(8,18,'#79b33d');
        if(k==='herb'){r(7,16,9,2,red);r(4,5,4,4,'#d79be1');}else r(8,18,8,3,cream);break;
      case 'fish':
        p('M1 12h3V9h3V7h8v2h3v2h2V8h3v10h-3v-3h-3v2H6v-2H1Z',blue);r(9,5,5,3,'#5187b9');r(5,14,12,2,cream);r(6,10,2,2,dark);r(10,9,6,2,'#bce7dd');break;
      case 'soup':case 'coffee':
        r(7,2,2,5,silver);r(13,1,2,5,silver);
        if(k==='coffee'){r(16,10,6,7,gold);r(18,12,2,3,dark);bar(4,8,14,13,'#cc7843');r(6,8,10,2,'#5c3930');r(9,12,4,5,cream);}
        else{bar(2,9,20,6,cream);r(4,10,16,3,'#e88437');r(7,10,4,2,green);r(5,15,14,3,silver);r(8,18,8,2,blue);}break;
      case 'can':
        bar(5,4,14,17,silver);r(5,7,14,11,red);r(5,9,14,1,cream);r(5,15,14,1,cream);r(10,11,5,3,gold);r(8,3,7,2,'#819596');break;
      case 'kit':
        r(8,3,8,5,silver);r(10,5,4,3,dark);bar(2,7,20,14,red);r(2,12,20,2,'#912f34');cross(9,10,cream);break;
      case 'wood':
        for(let i=0;i<3;i++){bar(2+i%2*3,4+i*6,17,5,i===1?'#a46b40':'#ce925b');r(4+i*2,6+i*6,8,1,'#805437');}break;
      case 'cloth':
        bar(5,5,15,7,blue);bar(3,10,17,6,'#638d9b');bar(4,15,17,5,'#b9d7ca');r(8,5,3,15,gold);break;
      case 'wire':case 'tape':
        for(let i=0;i<2;i++){
          const y=3+i*3,c=k==='wire'?(i?gold:'#b4693c'):(i?silver:'#668889');
          r(4,y+3,16,10,c);r(7,y,10,16,c);r(9,y+4,6,8,dark);r(8,y,6,1,cream);
        }r(16,15,6,3,k==='tape'?silver:red);break;
      case 'battery':
        bar(5,5,14,16,'#627276');r(7,2,4,3,red);r(14,2,3,3,silver);p('M12 6l-5 8h4v5l6-9h-4l2-4Z',gold);break;
      case 'filter':
        bar(7,2,10,20,'#4995b2');bar(5,5,14,13,silver);for(let i=0;i<4;i++)r(7,7+2*i,10,1,'#5a8084');break;
      case 'panel':
        bar(2,4,20,16,silver);for(let i=0;i<3;i++)for(let j=0;j<3;j++)r(4+6*i,6+4*j,5,3,i===j?'#5987bc':'#345387');break;
    }
    return '<svg class="pixel" aria-hidden="true" viewBox="0 0 24 24" shape-rendering="crispEdges">'+a+'</svg>';
  }
  const icons=Object.fromEntries(D.keys.map(k=>[k,icon(k)]));
  const padlock='<svg class="padlock" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="M2 7h1V4h1V2h2V1h4v1h2v2h1v3h1v8H2zM5 7h6V4h-1V3H6v1H5zM7 9h2v4H7z"/></svg>';
  const gains=goods=>Object.entries(goods).map(([k,n])=>'<span class="piece">'+icons[k]+D.items[k][0]+' ×'+n+'</span>').join('');
  const disable=blocked=>blocked?' disabled':'';
  const count=(s,side,k)=>(side==='home'?s:s.bag)[k]||0;
  function grid(s,side,tab,selected,access=false){
    const cells=D.slots(s,side),pack=side==='bag';
    const material=cells.filter(k=>k&&!D.basic.includes(k)).length;
    const title=pack?'随身背包':'404 储物柜';
    const hint=pack?'通用 '+material+' / '+(cells.length-4)+'　补给预留 4 格':'宿舍库存';
    const deposit=pack&&access?'<button class="deposit" data-do="depositAll"'+disable(!cells.some(Boolean)||s.threat||s.encounter||s.combat)+'>一键入库 →</button>':'';
    let html='<div class="storageSide" data-store="'+side+'"><header><strong>'+title+'</strong><span>'+hint+'</span><b>'+cells.filter(Boolean).length+' / '+cells.length+'</b>'+deposit+'</header><div class="slots '+(cells.length===12?'small-pack':pack?'':'home-grid')+'">';
    cells.forEach((k,i)=>{
      const pos=' data-index="'+i+'"';
      if(!k){html+='<div class="slot empty"'+pos+'></div>';return;}
      const n=count(s,side,k),name=D.items[k][0];
      const tint=D.weapons.includes(k)||G.slots.includes(k)?' style="border-color:'+G.grade(D.nextGear(s,side,k)).color+'"':'';
      const protectedCount=D.lockCount(s,side,k);
      const marker=protectedCount&&protectedCount<n?'<i class="partialLock">'+padlock+protectedCount+'</i>':protectedCount?padlock:'';
      const lockLabel=protectedCount?'　已锁 '+protectedCount+' 件':'';
      html+='<button type="button" class="slot"'+tint+pos+' data-slot="'+k+'" aria-pressed="'+(side===tab&&selected===k)+'" aria-label="'+title+' '+name+' '+n+' 件'+lockLabel+'">'+icons[k]+marker+'<b>×'+n+'</b><span>'+name+'</span></button>';
    });
    return html+'</div></div>';
  }
  // Capture the pointer so release outside a grid cancels without changing stock.
  let cancelDrag=()=>{};
  function bindSlots(el,s,run,refresh,blocked){
    for(const button of el.querySelectorAll('[data-slot]')){
      const k=button.dataset.slot,side=button.closest('[data-store]').dataset.store;
      let moved=false;
      button.onclick=e=>{if(!moved||!e.detail)refresh(side,k);};
      if(blocked)continue;
      button.onpointerdown=e=>{
        if(e.button!==0||!e.isPrimary)return;
        cancelDrag();moved=false;
        const pointer=e.pointerId,x=e.clientX,y=e.clientY;
        let ghost,over,cell;
        button.setPointerCapture(pointer);
        function clean(){
          button.onpointermove=button.onpointerup=button.onlostpointercapture=button.onpointercancel=null;
          if(button.hasPointerCapture(pointer))button.releasePointerCapture(pointer);
          button.classList.remove('carrying');ghost?.remove();
          over?.classList.remove('accept');cell?.classList.remove('landing');
          window.removeEventListener('blur',clean);
          cancelDrag=()=>{};
        }
        function locate(ev){
          const target=document.elementFromPoint(ev.clientX,ev.clientY);
          over?.classList.remove('accept');cell?.classList.remove('landing');
          over=target?.closest('[data-store]');
          cell=target?.closest('.slot');
          if(!over)return;
          over.classList.add('accept');
          if(over.dataset.store!==side){
            const same=over.querySelector('[data-slot="'+k+'"]');
            cell=same||(cell?.classList.contains('empty')?cell:over.querySelector('.empty'));
          }
          cell?.classList.add('landing');
        }
        cancelDrag=clean;
        window.addEventListener('blur',clean);
        button.onlostpointercapture=button.onpointercancel=clean;
        button.onpointermove=ev=>{
          if(!moved&&Math.hypot(ev.clientX-x,ev.clientY-y)<5)return;
          if(!moved){
            moved=true;button.classList.add('carrying');
            ghost=document.createElement('div');ghost.className='dragStack';
            ghost.innerHTML=icons[k]+'<b></b>';document.body.append(ghost);
          }
          ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';
          ghost.lastChild.textContent='×'+(ev.shiftKey?1:count(s,side,k));
          locate(ev);
        };
        button.onpointerup=ev=>{
          if(!moved){clean();return;}
          locate(ev);
          const dst=over?.dataset.store,index=cell?Number(cell.dataset.index):undefined;
          clean();
          if(!dst)return;
          if(dst===side){
            if(cell&&cell!==button)run('order',{store:side,from:k,index},side,k);
            return;
          }
          const amount=ev.shiftKey?1:count(s,side,k);
          run(dst==='bag'?'pack':'unpack',{item:k,amount,index},dst,k);
        };
      };
    }
  }
  function quantity(side,n){
    const deposit=side==='bag';
    const action='<button class="primary" data-do="'+(deposit?'unpack':'pack')+'">'+(deposit?'存入储物柜 →':'← 装进背包');
    if(n===1)return action+' ×1</button>';
    return '<section class="quantity"><div><span>数量</span>'+
      '<button data-step="-1" aria-label="减少一件">−</button>'+
      '<input data-amount type="number" aria-label="存取数量" min="1" max="'+n+'" step="1" value="1">'+
      '<button data-step="1" aria-label="增加一件">＋</button>'+
      '<button data-step="half">一半</button><button data-step="all">全部</button></div>'+
      '<output aria-live="polite"></output></section>'+
      action+'</button>';
  }
  function bindQuantity(el,s,side,k){
    const input=el.querySelector('[data-amount]');
    if(!input)return;
    const max=Number(input.max),toBag=side==='home';
    const button=el.querySelector('[data-do="pack"],[data-do="unpack"]');
    const label=button.textContent,output=el.querySelector('.quantity output');
    const full=toBag&&!D.fits(s,{[k]:1});
    function update(){
      const n=input.valueAsNumber;
      const valid=Number.isSafeInteger(n)&&n>=1&&n<=max;
      button.disabled=!valid||full;
      button.textContent=label+(valid?' ×'+n:'');
      input.setAttribute('aria-invalid',String(!valid));
      const change=toBag?n:-n;
      output.textContent=!valid?'请输入 1 到 '+max+' 的整数':full?'背包通用格已满':
        '操作后　随身 '+(count(s,'bag',k)+change)+'　柜内 '+(count(s,'home',k)-change);
      output.classList.toggle('short',button.disabled);
      el.querySelector('[data-step="-1"]').disabled=n===1;
      el.querySelector('[data-step="1"]').disabled=n===max;
    }
    input.oninput=update;
    input.onfocus=()=>input.select();
    input.onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();if(!e.repeat&&!e.isComposing)button.click();}
    };
    for(const btn of el.querySelectorAll('[data-step]'))btn.onclick=()=>{
      const step=btn.dataset.step;
      input.value=step==='half'?Math.ceil(max/2):step==='all'?max:
        Math.min(max,Math.max(1,(Math.trunc(input.valueAsNumber)||0)+Number(step)));
      update();
    };
    update();
  }
  const locationNames={hand:'手持',bag:'背包',home:'柜内'};
  const route=(k,g)=>G.paths[k]?.find(v=>v.id===g.mod)?.name;
  const mods=(k,g)=>[route(k,g),g.upgraded?'加固':'',g.grip?'防滑':''].filter(Boolean).join(' · ');
  const rank=g=>'<b style="color:'+G.grade(g).color+'">'+G.grade(g).name+'</b>';
  const condition=g=>g.durability+'/'+G.grade(g).max;
  function armorInfo(item,g){
    const suit={armorQuality:{[item]:g.quality||0}};
    const rating=g.durability?'扑咬 −'+G.rating(suit,item,true)+'　抓伤 −'+G.rating(suit,item,false):'已损坏';
    return rating+'　耐久 '+g.durability+'%';
  }
  function materials(s,need){
    return Object.entries(need).map(([k,n])=>'<span class="'+(D.total(s,k)>=n?'':'short')+'">'+icons[k]+D.items[k][0]+' '+D.total(s,k)+'/'+n+'</span>').join('');
  }
  function workshop(s,selected){
    const rows=D.workshop(s),current=rows.find(r=>r.target===selected)||rows[0];
    if(!current)return '<div class="benchEmpty">暂无武器。去工具桌拿起第一把武器，或从外面带回武器。</div>';
    const {gear:g,item,side,target}=current,w=G.stats(E.WEAPONS[item],g);
    const list=rows.map(r=>'<button data-gear="'+r.target+'" aria-pressed="'+(target===r.target)+'">'+icons[r.item]+
      '<span>'+D.items[r.item][0]+(r.count>1?' ×'+r.count:'')+'<em>'+locationNames[r.side]+' · '+rank(r.gear)+(r.gear.mod?' · '+route(r.item,r.gear):'')+'</em></span>'+
      '<b>'+condition(r.gear)+'</b></button>').join('');
    const actions=D.jobs(s,g,item).map(job=>{
      const improve=job.id==='quality';
      const status=job.done?(job.id==='repair'?'已修好':improve?'已满级':'已安装'):
        D.plan(s,job.need).reason?'缺材料':job.id==='repair'?'维修':improve?'升品':job.special&&g.mod?'替换':'安装';
      return '<div class="job'+(job.special?' special':'')+(job.done?' complete':'')+'"><div><strong>'+job.name+'</strong><em>'+job.effect+'</em></div>'+
        '<button class="primary" aria-label="'+job.name+' · '+status+'" data-job="'+job.id+'"'+disable(job.done||D.plan(s,job.need).reason||s.combat||s.encounter||s.threat)+'>'+status+'</button>'+
        '<div class="jobCost">'+(job.done?'':materials(s,job.need)+'<small>体力 −'+job.energy+'</small>')+'</div></div>';
    }).join('');
    const part=G.parts[item];
    return '<div class="shelfLabel">每次加工一把　·　耗时 1 小时　·　柜内与背包合计<span>第 '+s.day+' 天　'+Math.floor(s.hour)+(s.hour%1?':30':':00')+'　体力 '+s.energy+'</span></div>'+
      '<section class="bench"><div><nav>'+list+'</nav><div class="source">'+icons[part]+'<strong>'+D.items[part][0]+'</strong><em>'+G.sources[part]+' · 第 2 格暗格</em></div></div>'+
      '<div class="benchMain" data-target="'+target+'"><header>'+icons[item]+'<div><h2>'+w.name+'　'+rank(g)+'</h2><span>耐久 '+condition(g)+'　'+mods(item,g)+'</span><meter min="0" max="'+G.grade(g).max+'" value="'+g.durability+'"></meter></div>'+
      (side==='hand'?'<b>使用中</b>':'<button data-wield>'+ (s.equipped?'换装':'装备')+'</button>')+'</header>'+
      '<div class="benchStats"><span>普攻　伤害 '+w.damage+'　体力 −'+w.energy+'</span><span>'+w.tech+'　伤害 '+w.techDamage+'　体力 −'+w.techEnergy+'</span></div>'+
      '<div class="jobs">'+actions+'</div><div class="modHint">下排为专属路线，二选一。替换会消耗新材料，旧配件不返还。</div></div></section>';
  }
  const wallet=s=>'<span class="wallet"><i aria-hidden="true"></i>'+s.base.credit+' 金币</span>';
  const wearSlots={weapon:'武器',helmet:'头部',vest:'躯干',bracer:'手臂',boots:'足部'};
  const shirt='<svg class="pixel" viewBox="0 0 24 24" aria-hidden="true"><path fill="#8bbab2" d="M7 2h3v2h4V2h3v2h3v2h2v6h-5v10H7V12H2V6h2V4h3z"/><path fill="#46777a" d="M7 12H5V8h2zm10 0V8h2v4zm-5-6h2v14h-2zM7 19h10v3H7z"/></svg>';
  function mannequin(s){
    const canvas=document.getElementById('kitModel');
    if(!canvas)return;
    const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
    window.DormArt.sprite(c,95,183,s.look,0,'down',false,s.equipped?s.weapon:null,2.85,s.character,0,0,s.armor,s.appearance);
  }
  function rack(s,focus){
    const rows=Object.entries(wearSlots).map(([id,label])=>{
      const hand=id==='weapon',item=hand?s.weapon:id,on=hand?s.equipped:s.armor?.[id]!==undefined;
      const tier=hand?G.grade(s):G.tiers[s.armorQuality?.[id]||0];
      const protectedGear=hand?s.locked:s.armorLocks?.[id];
      const hp=hand?condition(s):s.armor?.[id]+'%';
      return '<button data-wear="'+id+'" aria-pressed="'+(focus===id)+'" style="--rarity:'+(on?tier.color:'#435957')+'">'+
        '<i class="'+(on?'':'vacant')+'">'+icons[item]+(protectedGear?padlock:'')+'</i><span>'+label+' · '+(on?D.items[item][0]:'未装备')+'</span><small>'+(on?hp:'＋')+'</small></button>';
    }).join('');
    return '<section class="rack"><div class="rackTop"><canvas width="190" height="202" id="kitModel"></canvas>'+
      '<div><b>'+E.CHARACTERS[s.character].name+'</b><span>扑咬 −'+G.defense(s,true)+'</span><span>抓伤 −'+G.defense(s,false)+'</span>'+wallet(s)+'</div></div>'+
      rows+'<button data-wear="dress" aria-pressed="'+(focus==='dress')+'"><i>'+shirt+'</i><span>衣橱 · 更换衣服</span><small>›</small></button></section>';
  }
  function outfit(s,id,blocked){
    const locked=disable(blocked),home=s.zone==='dorm',weapon=id==='weapon';
    let detail='';
    if(id==='dress'){
      detail='<h2>随身衣橱</h2><p>服装只改变外观，防具效果照常保留。</p>'+
        ['coat','tint','pants','shoes','eyes'].map(part=>{
          const [label,...names]=E.L.looks[part];
          return '<div class="dressLine"><strong>'+label+'</strong>'+names.map((n,i)=>
            '<button data-part="'+part+'" data-value="'+i+'" aria-pressed="'+((s.appearance?.[part]||0)===i)+'"'+locked+'>'+n+'</button>').join('')+'</div>';
        }).join('');
    }else{
      const choices=[];
      if(weapon){
        for(const row of D.workshop(s)){
          const {gear:g,item,side,target,count}=row,stats=G.stats(E.WEAPONS[item],g);
          if(!home&&side==='home')continue;
          choices.push('<button data-swap="'+target+'"'+disable(blocked||side==='hand'||!home&&!g.durability)+'>'+icons[item]+
            '<div>'+(g.locked?padlock:'')+rank(g)+' · '+D.items[item][0]+(count>1?' ×'+count:'')+'<small>伤害 '+stats.damage+'　耐久 '+condition(g)+'　'+mods(item,g)+'</small></div>'+
            '<span>'+locationNames[side]+'　'+(side==='hand'?'使用中':!home&&!g.durability?'损坏':'装备')+'</span></button>');
        }
      }else{
        for(const side of home?['bag','home']:['bag']){
          D.gearRows(s,side,id).forEach(({gear:g,count},i)=>{
            choices.push('<button data-armor="'+id+'" data-side="'+side+'" data-index="'+i+'" data-op="wear"'+disable(blocked||!home&&!g.durability)+'>'+icons[id]+
              '<div>'+(g.locked?padlock:'')+rank(g)+' · '+D.items[id][0]+(count>1?' ×'+count:'')+'<small>'+armorInfo(id,g)+'</small></div>'+
              '<span>'+locationNames[side]+'　'+(!home&&!g.durability?'损坏':'穿戴')+'</span></button>');
          });
        }
      }
      const worn=s.armor?.[id]!==undefined;
      const protectedGear=weapon?s.locked:s.armorLocks?.[id];
      const protect=(weapon?s.equipped:worn)?'<button data-worn-lock aria-pressed="'+!!protectedGear+'"'+locked+'>'+padlock+(protectedGear?' 解锁当前':' 锁定当前')+'</button>':'';
      const actions=weapon?(home?'<button data-tab="workshop">维修与改造</button>':''):worn?
        '<button data-armor="'+id+'" data-op="remove" data-side="'+(home?'home':'bag')+'"'+locked+'>卸至'+(home?'柜内':'背包')+'</button>'+
        (home?'<button data-armor="'+id+'" data-op="repair" data-side="home"'+disable(blocked||s.armor[id]>=100||!D.total(s,'scrap'))+'>维修 · 1 零件 / 1 小时</button>':''):'';
      detail='<h2>'+wearSlots[id]+'装备</h2><p>'+ (weapon?'选择一把随身武器。':G.sources[id]+'可搜到这类防具。')+'换下的装备放回所选物品的来源处。</p>'+
        '<div class="chooseGear">'+(choices.join('')||'<p>暂无可换装备。回 404 制作，或去校门超市交易。</p>')+'</div>'+
        '<div class="outfitTools">'+protect+actions+'<button data-crafting="'+(weapon?'weapon':'armor')+'">查看制作配方</button></div>';
    }
    return '<section class="outfit">'+rack(s,id)+'<div class="kitChoices">'+detail+(blocked?'<p>脱离遭遇后可换装。</p>':'')+'</div></section>';
  }
  const sections={weapon:'近战武器',armor:'防具',supply:'补给与医疗',base:'宿舍设施',food:'小灶料理'};
  function crafting(s,modal,run,back,category='weapon'){
    const home=s.zone==='dorm',locked=!home||s.threat||s.combat||s.encounter;
    const recipes=category==='weapon'?D.weapons:category==='armor'?G.slots:
      category==='supply'?['tin','wrap','firstaid']:category==='base'?['patch','planter','purifier','frame','pack','solar']:E.L.dishes;
    const list=recipes.map(id=>{
      const armor=category==='armor',weapon=category==='weapon',cook=category==='food';
      const [name,need,out,info,once]=armor?[D.items[id][0],G.armor[id].need,{[id]:1}]:D.recipes[id];
      const v=armor?G.armor[id]:E.WEAPONS[id],item=Object.keys(out)[0];
      const desc=armor?'扑咬 −'+v.bite+'　抓伤 −'+v.claw:weapon?'伤害 '+v.damage+'　'+v.tech:info||D.text(out);
      const done=s.base.built.includes(id)||id==='patch'&&s.door>=100;
      const plan=cook?D.kitchen(s,id):D.plan(s,need);
      const cause=done?(id==='patch'?'门防已满':'已建成'):locked?'返回宿舍制作':plan.reason;
      const attr=armor?'data-armor="'+id+'" data-op="make" data-side="home"':'data-do="'+(cook?'cook':'make')+'" data-id="'+id+'"';
      return '<section class="recipe"'+(cook?' title="'+D.foodInfo(item)+'"':'')+'><header>'+(icons[item]||icons[Object.keys(need)[0]])+'<div><b>'+name+'</b><small>'+desc+'</small></div></header>'+
        '<div class="bill">'+materials(s,need)+'</div><footer><span>'+(weapon||armor?'1 小时 · 5 体力':once?'1 小时 · 4 体力':'30 分钟')+'</span>'+
        '<button '+attr+' class="primary" title="'+(cause||plan.source)+'"'+disable(cause)+'>'+
        (cause?(plan.reason&&!done&&!locked?(plan.reason.includes('背包')?'背包已满':'缺材料'):cause):cook?'开火':info?'施工':'制作入柜')+'</button></footer></section>';
    }).join('');
    const nav=Object.entries(sections).map(([id,name])=>'<button data-category="'+id+'" aria-pressed="'+(category===id)+'">'+name+'</button>').join('');
    modal('404　/　制作台','<div class="fabricate"><nav>'+nav+'</nav><div class="shelfLabel">'+
      (category==='food'?'靠近窗下小灶开火 · 成品进入背包':'背包与储物柜合计 · 优先用柜内材料')+'<span>健康 '+s.hp+'　体力 '+s.energy+'　门防 '+s.door+'</span></div>'+
      '<div class="plans">'+list+'</div></div>',[{label:'背包',run:back},{label:'返回现场',primary:true}]);
    const el=document.getElementById('modalContent');
    for(const b of el.querySelectorAll('[data-category]'))b.onclick=()=>crafting(s,modal,run,back,b.dataset.category);
    for(const b of el.querySelectorAll('.recipe button'))b.onclick=()=>{
      const {armor,id,do:op}=b.dataset;
      if(armor)run('armor',{item:armor,store:'home',job:'make'},'build',category);
      else if(op==='cook')run('cook_'+id,null,'build',category);
      else run('make',id,'build',category);
    };
  }
  function contractBoard(s,modal,run,back){
    const desk=!back;
    const clipboard='<svg class="pixel" viewBox="0 0 24 24" shape-rendering="crispEdges"><path fill="#97683d" d="M3 3h18v20H3z"/><path fill="#ffe7b7" d="M5 5h14v16H5z"/><path fill="#667575" d="M8 2h2V1h4v1h2v5H8zM7 10h2v2H7zm4 0h6v2h-6zm-4 5h2v2H7zm4 0h6v2h-6z"/></svg>';
    const rows=D.contractRows(s).sort((a,b)=>Number(b.active)-Number(a.active)||Number(a.paid)-Number(b.paid)).map(row=>{
      const {id,title,icon,detail,reward,need,goal,progress,ready,paid,active,payment}=row;
      const action=paid?'已结清':!active?'接取委托':!ready?'进行中':need?'交货领奖':'领取金币';
      const status=paid?'今日已结清':need?materials(s,need):'<meter min="0" max="'+goal+'" value="'+(progress||0)+'"></meter> '+(progress||0)+' / '+goal;
      const source=need&&ready?'<small>扣除　'+payment.source+'</small>':'';
      return '<section class="contractRow'+(ready?' ready':'')+'">'+(icon?icons[icon]:clipboard)+'<div><strong>'+title+'</strong><b class="difficulty" style="color:'+G.tiers[[0,1,3,4][row.tier]].color+'">'+row.difficulty+'</b>'+
        '<p>'+detail+'</p><div class="contractStatus">'+status+source+'</div></div><div><b>＋'+reward+' 金币</b>'+
        (desk?'<button data-contract="'+id+'" data-op="'+(active?'claim':'accept')+'"'+disable(paid||active&&!ready)+'>'+action+'</button>':
          '<span>'+(ready?'可回摊位领奖':active||paid?action:'未接取')+'</span>')+'</div></section>';
    }).join('');
    const banner=desk?'<button data-mode="buy">买入</button><button data-mode="sell">出售</button><button data-quick-sale>快速出售</button><button aria-pressed="true">委托</button>':'<b>校门超市 · 收银台旁接取与交付</b>';
    modal('周岚　/　商人委托','<section class="trader contracts"><header>'+banner+'<span>每日换单 · 已接跨天保留 · 同一容器只计一次</span>'+wallet(s)+'</header>'+rows+'</section>',
      [desk?{label:'离开摊位',primary:true}:{label:'返回背包',primary:true,run:back}]);
    const el=document.getElementById('modalContent');
    if(desk)el.querySelector('[data-quick-sale]').onclick=()=>quickSelect(s,modal,run,()=>contractBoard(s,modal,run),{selling:true});
    for(const b of el.querySelectorAll('[data-mode]'))b.onclick=()=>trading(s,modal,run,{mode:b.dataset.mode});
    for(const b of el.querySelectorAll('[data-contract]'))b.onclick=()=>{
      const {contract:id,op}=b.dataset;
      const commit=()=>run('trade',{mode:'contract',id,op,day:s.day},'trade',{mode:'contract'});
      const row=D.contractRows(s).find(r=>r.id===id);
      if(op==='claim'&&row.payment){
        modal('周岚　/　'+row.title,'<h2>交付物资，领取 '+row.reward+' 金币</h2><p>将扣除　'+row.payment.source+'</p>',
          [{label:'取消',run:()=>contractBoard(s,modal,run)},{label:'确认交付',primary:true,run:commit}]);
      }else commit();
    };
  }
  function trading(s,modal,run,selected={}){
    if(selected?.mode==='contract')return contractBoard(s,modal,run);
    const mode=selected?.mode||'buy',buy=mode==='buy',category=selected?.category||'supply';
    const rows=D.marketRows(s,mode).filter(v=>!buy||v.category===category);
    const categories={supply:'补给',weapon:'武器',armor:'防具',books:'技能书',parts:'稀有配件'};
    const nav=buy?'<nav class="stockTabs">'+Object.entries(categories).map(([k,v])=>'<button data-stock="'+k+'" aria-pressed="'+(k===category)+'">'+v+'</button>').join('')+'</nav>':'';
    const image=v=>v.book?'<span class="pixel skillStock">'+SkillBar.icon(v.book)+'</span>':icons[v.item];
    const title=v=>v.book?E.L.skills[v.book][0]:D.items[v.item][0];
    const i=Math.max(0,Math.min(rows.length-1,selected?.i||0)),row=rows[i];
    function brief(v){
      if(v.book)return '体耗 '+E.L.skills[v.book][4]+' · 冷却 '+E.L.cooldown[v.book]/1000+' 秒';
      if(v.category==='weapon')return '伤害 '+G.stats(E.WEAPONS[v.item],{quality:v.quality}).damage+' · 耐久 '+G.grade(v).max;
      if(v.category==='armor')return armorInfo(v.item,{quality:v.quality,durability:100}).split('　耐久')[0];
      const uses=D.weapons.filter(k=>G.parts[k]===v.item).map(k=>D.items[k][0]);
      return uses.join(' / ')||(v.item==='filter'?'雨水净化器':'太阳能窗板');
    }
    const cards=buy&&category!=='supply';
    const goods=rows.map((v,j)=>{
      const tier=v.book||D.weapons.includes(v.item)||G.slots.includes(v.item)?G.tiers[v.quality]:null;
      return '<button data-offer="'+j+'" aria-pressed="'+(i===j)+'">'+image(v)+'<div><b style="color:'+(tier?.color||'#dce8d7')+'">'+title(v)+'</b>'+
        '<small>'+(tier?tier.name+' ':'')+(buy?'余 '+v.left:v.gear?'耐久 '+v.gear.durability:'可售 '+v.max)+'</small>'+(cards?'<small>'+brief(v)+'</small>':'')+'</div><strong>'+v.price+' 金</strong></button>';
    }).join('');
    const reason=!row?'':buy?!row.left?'今日售罄':!row.book&&!D.fits(s,{[row.item]:1})?'背包已满':!row.max?'金币不足':'':!row.max?'已预留给委托':'';
    function description({item,quality,gear,book}){
      if(book){
        const move=E.L.move(s,book,quality);
        return rank({quality})+' · '+move.tip+'<br>同阶已有 '+(s.life.books[book]?.[quality]||0)+' 本'+(quality===4?' · 最高阶':' · 可合成');
      }
      if(G.slots.includes(item))return rank({quality})+' · '+armorInfo(item,gear||{quality,durability:100});
      if(D.weapons.includes(item)){
        const g=gear||{quality,durability:G.grade({quality}).max};
        return rank(g)+' · 伤害 '+G.stats(E.WEAPONS[item],g).damage+'　耐久 '+condition(g)+'　'+mods(item,g);
      }
      return D.foodInfo(item);
    }
    const detail=row?image(row)+'<h2>'+title(row)+'</h2><p>'+description(row)+'</p>'+
      '<div class="tradeQty"><button data-less>−</button><input aria-label="交易数量" type="number" value="1" min="1" max="'+row.max+'"><button data-more>＋</button></div>'+
      '<b id="quote"></b><button class="primary" data-commit>'+ (reason||(buy?(row.book?'购买并学习':'买入背包'):'确认出售'))+'</button>':'<p>随身背包没有可出售的物品。</p>';
    modal('校门超市　/　周岚的摊位','<section class="trader"><header><button data-mode="buy" aria-pressed="'+buy+'">买入</button><button data-mode="sell" aria-pressed="'+!buy+'">出售</button>'+
      '<button data-quick-sale>快速出售</button><button data-mode="contract">委托</button><span>每日补货 · 预留委托物资</span>'+wallet(s)+'</header>'+nav+'<section><div class="offers'+(cards?' stockCards':'')+'">'+goods+'</div><aside>'+detail+'</aside></section></section>',
      [{label:'离开摊位',primary:true}]);
    const el=document.getElementById('modalContent');
    el.querySelector('[data-quick-sale]').onclick=()=>quickSelect(s,modal,run,()=>trading(s,modal,run,{mode,category,i}),{selling:true});
    for(const b of el.querySelectorAll('[data-mode]'))b.onclick=()=>trading(s,modal,run,{mode:b.dataset.mode});
    for(const b of el.querySelectorAll('[data-stock]'))b.onclick=()=>trading(s,modal,run,{mode,category:b.dataset.stock});
    for(const b of el.querySelectorAll('[data-offer]'))b.onclick=()=>trading(s,modal,run,{mode,category,i:+b.dataset.offer});
    if(!row)return;
    const input=el.querySelector('input'),go=el.querySelector('[data-commit]'),list=el.querySelector('.offers');
    list.scrollTop=Math.max(0,list.children[i].offsetTop-120);
    function quote(){
      const amount=input.valueAsNumber,price=row.price*amount;
      go.disabled=!!reason||!Number.isSafeInteger(amount)||amount<1||amount>row.max;
      el.querySelector('#quote').textContent=reason||(go.disabled?'请输入 1 至 '+row.max+' 的整数':'合计 '+price+' 金币　结余 '+(s.base.credit+(buy?-price:price)));
    }
    input.oninput=quote;
    el.querySelector('[data-less]').onclick=()=>{input.stepDown();quote();};
    el.querySelector('[data-more]').onclick=()=>{input.stepUp();quote();};
    quote();
    go.onclick=()=>{
      const amount=input.valueAsNumber;
      const commit=()=>run('trade',{mode,token:row.token,amount},'trade',{mode,i,category});
      if(!buy&&row.gear)modal('出售装备','<h2>'+rank(row.gear)+' '+D.items[row.item][0]+' ×'+amount+'</h2><p>耐久 '+row.gear.durability+'　'+mods(row.item,row.gear)+'</p><p>可得 '+row.price*amount+' 金币，售出后无法赎回。</p>',
        [{label:'取消',run:()=>trading(s,modal,run,{mode,i})},{label:'确认出售',run:commit}]);
      else commit();
    };
  }
  function library(s,selected,blocked){
    const {L}=E,slot=Number.isInteger(selected)?selected:Math.max(0,s.life.bar.indexOf(null));
    return '<div class="shelfLabel">先选技能槽，再点已学技能。重复点击可卸下。<span>同名同阶两本合成一本，自动使用最高阶。</span></div>'+
      '<div class="loadout">'+s.life.bar.map((id,i)=>'<button data-skill-slot="'+i+'" title="'+(id?SkillBar.glyphs[id][1]+' '+L.move(s,id).detail:'选择一个已学技能')+'" aria-pressed="'+(slot===i)+'">'+
        (id?'<span class="bookIcon" style="--tier:'+G.tiers[L.level(s,id)].color+'">'+SkillBar.icon(id)+'</span>'+L.skills[id][0]:'＋　空槽')+'</button>').join('')+'</div>'+
      '<section class="library">'+Object.keys(L.skills).map(id=>{
        const q=L.level(s,id),m=L.move(s,id),n=s.life.books[id]||[],equipped=s.life.bar.indexOf(id);
        return '<div><button class="learned" title="'+SkillBar.glyphs[id][1]+' '+m.detail+'" data-learn="'+id+'" data-slot-index="'+slot+'" '+disable(blocked||q<0)+'>'+
          SkillBar.icon(id)+'<b style="color:'+(G.tiers[q]?.color||'#98afa5')+'">'+m.name+'</b>　'+(q<0?'未学会':equipped>=0?'槽位 '+(equipped+1):'装入 '+(slot+1))+
          '<span>'+m.detail+'</span></button><footer>'+G.tiers.map((v,i)=>
          '<button style="color:'+v.color+'" data-fuse="'+id+'" data-q="'+i+'" data-slot-index="'+slot+'" '+disable(blocked||i===4||!(n[i]>=2))+'>'+v.name+' ×'+(n[i]||0)+(i!==4&&n[i]>=2?' ↑':'')+'</button>').join('')+'</footer></div>';
      }).join('')+'</section><div class="shelfLabel">冷却结束即可再用。书桌边架有一本入门技能书。<span>亮起的品质按钮可直接合成</span></div>';
  }
  function staples(s){
    return '<div class="reserves">'+['food','water','medicine'].map(k=>{
      const hint=s[k]<=1&&E.Trail.supply(s,k);
      return '<span>'+icons[k]+D.items[k][0]+' ×'+s[k]+(s[k]<=1?'<em>偏低 · '+(hint?E.AREAS[hint.zone].name+' / '+hint.name:'留意补货')+'</em>':'')+'</span>';
    }).join('')+'</div>';
  }
  function manageLock(s,side,item,modal,run,back){
    const rows=D.gearRows(s,side,item),equip=D.equipment(item);
    const toggle=row=>run('lockItem',{side,item,token:row.token,locked:equip?!row.gear.locked:!D.lockCount(s,side,item)},side,item);
    if(!equip||count(s,side,item)===1)return toggle(rows[0]);
    const list=rows.map(({gear:g,count:n},i)=>
      '<button data-lock-copy="'+i+'" aria-pressed="'+!!g.locked+'">'+icons[item]+
      '<div>'+rank(g)+' · '+D.items[item][0]+' ×'+n+'<small>耐久 '+(G.slots.includes(item)?g.durability+'%':condition(g))+'　'+mods(item,g)+'</small></div>'+
      '<strong>'+(g.locked?padlock+' 解锁':n>1?'锁定一件':'锁定')+'</strong></button>').join('');
    modal(locationNames[side]+'　/　装备锁定','<p>锁定后不能拆解或出售。换装、改造和存取都会保留锁定。</p><div class="chooseGear lockList">'+list+'</div>',
      [{label:'返回',run:back}]);
    for(const b of document.querySelectorAll('[data-lock-copy]'))b.onclick=()=>toggle(rows[+b.dataset.lockCopy]);
  }
  function quickSelect(s,modal,run,back,{side='bag',access=false,selling=false}){
    const {rows,byQuality}=selling?D.saleOptions(s):D.salvageOptions(s,side);
    const action=selling?'出售':'拆解';
    const quantities=rows.map(()=>0);
    const list=rows.map(({item,gear:g,count,price},i)=>{
      const info=D.equipment(item)?rank(g)+' · 耐久 '+g.durability+' '+mods(item,g):'材料回收';
      const quote=selling?'<em>'+price+' 金币 / 件</em>':'';
      return '<div class="salvageRow"><button data-pick="'+i+'" aria-pressed="false">'+icons[item]+
        '<span>'+D.items[item][0]+' ×'+count+'<small>'+info+'</small>'+quote+'</span><b>＋</b></button>'+
        (count>1?'<input type="number" min="0" max="'+count+'" value="0" aria-label="'+D.items[item][0]+action+'数量" data-qty="'+i+'">':'')+'</div>';
    }).join('');
    const filters=G.tiers.map(({name,color},q)=>'<button data-tier="'+q+'" style="--q:'+color+'"'+disable(!byQuality[q].length)+'>'+name+'</button>').join('');
    const confirm={label:'确认'+action,primary:true,run:()=>selling
      ?run('trade',{mode:'sellGear',picks:chosen()},'trade',{mode:'sell'})
      :run('recycle',{side,picks:chosen()},side)};
    function chosen(){
      return rows.flatMap(({item,token},i)=>quantities[i]?[{item,token,amount:quantities[i]}]:[]);
    }
    const change=access?'<button data-switch>切到'+locationNames[side==='bag'?'home':'bag']+'</button>':'';
    const hint=selling?'仅限随身装备 · 已排除锁定及穿戴中的装备 · 数量可调':'点选整叠 · 数量可调 · 已锁定和穿戴的物品已排除';
    const empty=selling?'背包里没有可出售的装备。':'没有可拆解的物品。已锁定的物品可在背包中解锁。';
    modal((selling?'周岚的摊位':locationNames[side])+'　/　快速'+action,
      '<section class="salvage"><div class="shelfLabel">'+hint+change+'<button data-clear>清空选择</button></div>'+
      '<nav class="salvageTiers"><b>武器与防具</b><button data-low'+disable(!byQuality[0].length&&!byQuality[1].length)+'>只选普通＋精良</button>'+filters+'<button data-picked>只看已选</button></nav>'+
      '<div class="salvageGrid">'+(list||'<p>'+empty+'</p>')+'</div><div class="salvagePreview" aria-live="polite"></div></section>',
      [{label:'取消',run:back},confirm]);
    const el=document.getElementById('modalContent'),submit=document.querySelector('#modalActions button:last-child');
    let onlySelected=false;
    function update(){
      const plan=selling?D.salePlan(s,chosen()):D.recyclePlan(s,side,chosen());
      const invalid=el.querySelector('input:invalid');
      const warning=invalid?'请输入不超过该叠数量的非负整数。':plan.reason||
        (plan.valuable?'包含优秀及以上品质或改造装备，':'')+(selling?'售出后无法赎回。':'拆解后无法还原。');
      const sum=invalid?0:plan.sum||0;
      const preview=selling?'<strong class="saleTotal">可得 +'+sum+' 金币</strong>　钱包 '+s.base.credit+' → '+(s.base.credit+sum):
        '<strong>返还至'+locationNames[side]+'</strong>　'+(plan.out?gains(plan.out):'');
      el.querySelector('.salvagePreview').innerHTML=preview+'<small>'+warning+'</small>';
      submit.disabled=!!invalid||!!plan.reason;
      submit.textContent='确认'+action+(!invalid&&plan.quantity?' ×'+plan.quantity:'');
      const hasSelection=quantities.some(Boolean);
      if(!hasSelection)onlySelected=false;
      const filter=el.querySelector('[data-picked]');
      filter.disabled=!hasSelection;
      filter.setAttribute('aria-pressed',String(onlySelected));
      filter.textContent=onlySelected?'显示全部':'只看已选';
      for(const b of el.querySelectorAll('[data-tier]')){
        const indices=byQuality[b.dataset.tier];
        b.setAttribute('aria-pressed',String(!!indices.length&&indices.every(i=>quantities[i]===rows[i].count)));
      }
      for(const b of el.querySelectorAll('[data-pick]')){
        const n=quantities[b.dataset.pick];
        b.parentElement.hidden=onlySelected&&!n;
        b.setAttribute('aria-pressed',String(n>0));b.lastElementChild.textContent=n?'✓':'＋';
      }
    }
    function select(i,n){
      quantities[i]=n;
      const input=el.querySelector('[data-qty="'+i+'"]');
      if(input)input.value=n;
      update();
    }
    for(const b of el.querySelectorAll('[data-pick]')){
      const i=+b.dataset.pick;
      b.onclick=()=>select(i,quantities[i]?0:rows[i].count);
    }
    for(const input of el.querySelectorAll('[data-qty]')){
      const i=+input.dataset.qty;
      input.oninput=()=>{quantities[i]=input.validity.valid?input.valueAsNumber:0;update();};
      input.onchange=()=>{if(input.validity.valid)select(i,quantities[i]||0);};
    }
    if(access)el.querySelector('[data-switch]').onclick=()=>quickSelect(s,modal,run,back,{side:side==='bag'?'home':'bag',access:true});
    function sync(){
      for(const input of el.querySelectorAll('[data-qty]'))input.value=quantities[input.dataset.qty];
      update();
    }
    el.querySelector('[data-picked]').onclick=()=>{onlySelected=!onlySelected;update();};
    el.querySelector('[data-low]').onclick=()=>{
      quantities.fill(0);
      for(const i of [...byQuality[0],...byQuality[1]])quantities[i]=rows[i].count;
      sync();
    };
    for(const b of el.querySelectorAll('[data-tier]'))b.onclick=()=>{
      const all=b.getAttribute('aria-pressed')==='true';
      for(const i of byQuality[b.dataset.tier])quantities[i]=all?0:rows[i].count;
      sync();
    };
    el.querySelector('[data-clear]').onclick=()=>{quantities.fill(0);sync();};
    update();
  }
  function scrapDialog(s,side,k,modal,run,back){
    const rows=D.recycleRows(s,side,k);
    const weapon=D.weapons.includes(k),armor=G.slots.includes(k);
    const value=r=>(r.gear.quality||0)*1000+(r.gear.mod||r.gear.upgraded||r.gear.grip?500:0)+r.gear.durability;
    rows.sort((a,b)=>value(a)-value(b));
    let row=rows[0],amount=1;
    function paint(){
      const gear=row.gear;
      const list=rows.map((r,i)=>'<button data-copy="'+i+'" aria-pressed="'+(r===row)+'">'+
        (weapon||armor?rank(r.gear)+'　耐久 '+(weapon?condition(r.gear):r.gear.durability+'%'):'普通物资')+
        (weapon?'　'+mods(k,r.gear):'')+'　×'+r.count+'</button>').join('');
      const out=Object.fromEntries(Object.entries(row.out).map(([id,n])=>[id,n*amount]));
      const full=D.recyclePlan(s,side,[{item:k,token:row.token,amount}]).reason;
      modal(locationNames[side]+'　/　拆解　·　已装备和任务物品受保护',
        '<section class="scrap"><h2>'+icons[k]+D.items[k][0]+'</h2><nav>'+list+'</nav>'+
        '<div class="split"><button data-less'+disable(amount<=1)+'>−</button><b>'+amount+' / '+row.count+'</b><button data-more'+disable(amount>=row.count)+'>＋</button><button data-all>整叠</button></div>'+
        '<div class="returns">'+(side==='bag'?'放入背包':'放入储物柜')+'　'+Object.entries(out).map(([id,n])=>icons[id]+D.items[id][0]+' ×'+n).join('　')+'</div>'+
        '<p>'+(full?full:(gear.quality>=2||gear.mod||gear.upgraded||gear.grip?'将失去高品质或改造装备。':'')+'拆解后无法还原。')+'</p></section>',
        [{label:'取消',run:back},...full?[]:[{label:'确认拆解 ×'+amount,primary:true,run:()=>run('recycle',{side,item:k,token:row.token,amount},side,k)}]]);
      const root=document.getElementById('modalContent');
      root.querySelectorAll('[data-copy]').forEach((b,i)=>b.onclick=()=>{row=rows[i];amount=1;paint();});
      root.querySelector('[data-more]').onclick=()=>{amount++;paint();};
      root.querySelector('[data-less]').onclick=()=>{amount--;paint();};
      root.querySelector('[data-all]').onclick=()=>{amount=row.count;paint();};
    }
    paint();
  }
  function show(s,modal,run,tools,tab,selected,access=s.zone==='dorm'){
    cancelDrag();
    const home=s.zone==='dorm',b=s.base,store=tab==='home'?s:s.bag;
    const blocked=s.combat||s.encounter||s.threat;
    if(tab==='trade')return trading(s,modal,run,selected);
    if(tab==='build')return crafting(s,modal,run,()=>show(s,modal,run,tools,'bag',null,access),selected||'weapon');
    const inventory=tab==='home'||tab==='bag';
    const tabs=[...(access?[['home','背包与储物柜']]:[['bag','随身背包'],...(home?[]:[['home','宿舍库存']])]),['outfit','装备'],['books','技能书'],...(home?[['workshop','武器工坊']]:[]),['build','制作台 ↗'],['shop','校园团购'],['end','幸存者电台']];
    const active=access&&inventory?'home':tab;
    let body='<div class="shelfTabs">'+tabs.map(([id,name])=>'<button data-tab="'+id+'" aria-pressed="'+(active===id)+'">'+name+'</button>').join('')+'</div>';
    if(inventory){
      const cells=D.slots(s,tab);
      const k=selected&&cells.includes(selected)?selected:cells.find(Boolean),n=store[k];
      const available=access||tab==='bag';
      const stats='健康 '+s.hp+'　体力 '+s.energy+(access?'　':'<br>')+'饱食 '+s.satiety+'%　口渴 '+s.thirst+'%';
      if(D.mealText(s))body+='<div class="buffStrip">'+D.mealText(s)+'</div>';
      if(access){
        body+=staples(s)+'<section class="twins">'+grid(s,'bag',tab,k,true)+grid(s,'home',tab,k)+'</section>'+
          '<div class="transferTips"><span>拖动整叠存取　·　选中后可调整数量</span>'+stats+'</div><aside class="transferDetail">';
      }else body+='<section class="locker'+(tab==='bag'?' carry':'')+'">'+(tab==='bag'?rack(s):'')+grid(s,tab,tab,k)+'<aside class="inspect">';
      if(k){
        const gear=D.weapons.includes(k)?D.nextGear(s,tab,k):null;
        const info=gear?rank(gear)+' · '+condition(gear)+(mods(k,gear)?' · '+mods(k,gear):''):'';
        const armor=G.slots.includes(k)&&D.nextGear(s,tab,k);
        const description=armor?rank(armor)+' · '+armorInfo(k,armor):D.foodInfo(k);
        body+=icons[k]+'<div><h2>'+(home?(tab==='bag'?'随身　':'柜内　'):'')+D.items[k][0]+' ×'+n+'</h2>'+
          (home&&gear?'<p class="gearInfo">'+info+'</p>':'<p>'+description+'</p>')+'</div>';
        if(gear&&!home)body+='<strong class="gearInfo">'+info+'</strong>';
        if(gear&&home&&!blocked)body+='<button data-tune>维修 / 改造</button>';
        if(blocked)body+='<p>脱离遭遇后才能操作。</p>';
        else if(!available)body+='<p>回到 404 后可取用。</p>';
        else{
          if(G.slots.includes(k))body+='<button data-armor="'+k+'" data-op="wear" data-side="'+tab+'">'+(s.armor?.[k]!==undefined?'替换':'穿戴')+' '+D.nextGear(s,tab,k).durability+'%</button>';
          if(D.weapons.includes(k))body+='<button data-do="equipLoot">'+(s.equipped?'换装':'装备')+'</button>';
          if(D.items[k].length>2)body+='<button data-do="use">'+(D.drinks[k]?'喝一份':D.nutrition[k]?'吃一份':'使用一份')+'</button>';
          const locks=D.lockCount(s,tab,k),equipment=D.equipment(k);
          const label=equipment&&n>1?'锁定管理 '+locks+'/'+n:(equipment?'':'同类')+(locks?'解锁':'锁定');
          const hint=equipment?'锁定的装备不会被拆解或出售':'同类物资在背包、储物柜中统一保护，不能拆解或出售，仍可使用、制作和交付';
          body+='<div class="protectTools"><button data-lock title="'+hint+'" aria-pressed="'+!!locks+'">'+padlock+label+'</button>'+
            (D.recycleRows(s,tab,k).length?'<button data-scrap>拆解</button>':'')+'</div>';
          if(access)body+=quantity(tab,n);
        }
      }else body+='<p>'+(tab==='bag'?'背包是空的。':'储物柜是空的。')+(access?'从另一栏拖动物品到这里。':'')+'</p>';
      if(!access)body+='<div class="statusLine">'+(home?'靠近储物柜后可存取物品。<br>':'')+stats+'</div>';
      body+=access?'</aside>':'</aside></section>';
      selected=k;
    }else if(tab==='books'){
      body+=library(s,selected,blocked);
    }else if(tab==='outfit'){
      selected||='weapon';
      body+=outfit(s,selected,blocked);
    }else if(tab==='workshop'){
      body+=workshop(s,selected);
    }else if(tab==='shop'){
      const until=D.hours(s);
      body+='<div class="shelfLabel">'+wallet(s)+'　 ／　 '+(until?'封校前剩 '+until+' 小时 · 每组限购一次':'团购已关闭，可去校门超市找周岚交易')+'<span>'+(home?'送至 404 仓库':'回到 404 可下单')+'</span></div><div class="deals">';
      D.deals.forEach(([price,out],i)=>{
        const sold=b.bought.includes(i);
        body+='<button data-do="buy" data-id="'+i+'"'+disable(sold||price>b.credit||!until||!home)+'>'+gains(out)+'<em>'+(sold?'已送达':price+' 金币')+'</em></button>';
      });
      body+='</div>';
    }else{
      body+='<div class="shelfLabel">'+(b.ending?'已收录 · '+D.endings[b.ending][0]:'第四天起可在宿舍选择尾声，可继续自由生存')+'</div><div class="finals">';
      const hints={beacon:'广播塔接通应急广播',neighbours:'河岸营地帮忙两次　'+b.help+'/2',haven:'建好菜箱、净水器与内层门架'};
      for(const [id,[name,story]] of Object.entries(D.endings)){
        const got=id===b.ending;
        body+='<button data-do="epilogue" data-id="'+id+'"'+disable(!D.endingReady(s,id))+'><h2>'+name+'</h2><p>'+(got?story:hints[id])+'</p><em>'+(got?'已收录':D.endingReady(s,id)?'收听尾声 →':'')+'</em></button>';
      }
      body+='</div>';
    }
    const ready=D.contractRows(s).filter(r=>r.ready).length;
    const fast={label:'快速拆解',run:()=>quickSelect(s,modal,run,()=>refresh(),{side:access?tab:'bag',access})};
    const board={label:'周岚委托'+(ready?' · 可领 '+ready:''),run:()=>contractBoard(s,modal,run,()=>refresh())};
    modal('第 '+s.day+' 天　 /　 '+E.AREAS[s.zone].name+(home&&inventory?'　 /　 '+E.CHARACTERS[s.character].name+'　'+(s.equipped?G.grade(s).name+' · '+E.WEAPONS[s.weapon].name+' '+condition(s):'空手')+'　 ·　 '+(E.ROUTES[s.route]||'未加入阵营')+'　情报 '+s.info+'　协助 '+s.support:''),body,[...(inventory&&!blocked&&(access||tab==='bag')?[fast]:[]),...(inventory?[board]:[]),{label:'工具手册',run:tools},{label:'返回现场',primary:true}]);
    const el=document.getElementById('modalContent');
    const refresh=(t=tab,k=selected)=>show(s,modal,run,tools,t,k,access);
    const scrap=el.querySelector('[data-scrap]');
    const lock=el.querySelector('[data-lock]');
    const worn=el.querySelector('[data-worn-lock]');
    if(worn)worn.onclick=()=>run('lockItem',{side:'worn',item:selected==='weapon'?s.weapon:selected,locked:worn.getAttribute('aria-pressed')!=='true'},tab,selected);
    if(lock)lock.onclick=()=>manageLock(s,tab,selected,modal,run,()=>refresh());
    if(scrap)scrap.onclick=()=>scrapDialog(s,tab,selected,modal,run,()=>refresh());
    for(const button of el.querySelectorAll('[data-tab]'))button.onclick=()=>refresh(button.dataset.tab,null);
    for(const btn of el.querySelectorAll('[data-skill-slot]'))btn.onclick=()=>refresh('books',+btn.dataset.skillSlot);
    for(const btn of el.querySelectorAll('[data-learn],[data-fuse]'))btn.onclick=()=>{
      const {fuse,learn,slotIndex,q}=btn.dataset;
      run(fuse?'fuse':'bindSkill',{id:fuse||learn,i:fuse?+q:+slotIndex},'books',+slotIndex);
    };
    bindQuantity(el,s,tab,selected);
    mannequin(s);
    for(const btn of el.querySelectorAll('[data-wear]'))btn.onclick=()=>refresh('outfit',btn.dataset.wear);
    for(const btn of el.querySelectorAll('[data-part]'))btn.onclick=()=>run('dress',{part:btn.dataset.part,value:+btn.dataset.value},'outfit','dress');
    for(const btn of el.querySelectorAll('[data-crafting]'))btn.onclick=()=>refresh('build',btn.dataset.crafting);
    for(const btn of el.querySelectorAll('[data-swap]'))btn.onclick=()=>{
      const {item,side,target}=D.workshop(s).find(r=>r.target===btn.dataset.swap);
      run('equipLoot',{item,store:side,target},'outfit','weapon');
    };
    for(const btn of el.querySelectorAll('[data-armor]'))btn.onclick=()=>{
      const {armor:item,side:store,op:job,index}=btn.dataset;
      const token=index===undefined?undefined:D.gearRows(s,store,item)[+index].token;
      run('armor',{item,store,job,token},tab,selected);
    };
    const tune=el.querySelector('[data-tune]');
    if(tune)tune.onclick=()=>{
      const stack=D.workshop(s).filter(r=>r.side===tab&&r.item===selected);
      refresh('workshop',(stack.find(r=>r.gear.durability<G.grade(r.gear).max)||stack[0]).target);
    };
    for(const btn of el.querySelectorAll('[data-gear]'))btn.onclick=()=>refresh('workshop',btn.dataset.gear);
    const bench=el.querySelector('[data-target]');
    if(bench){
      const target=bench.dataset.target;
      for(const btn of bench.querySelectorAll('[data-job]'))btn.onclick=()=>run('service',{target,job:btn.dataset.job},tab,target);
      const wield=bench.querySelector('[data-wield]');
      if(wield)wield.onclick=()=>{
        const {side,item}=D.workshop(s).find(r=>r.target===target);
        run('equipLoot',{item,store:side,target},tab,'hand');
      };
      const nav=el.querySelector('.bench nav'),row=nav.querySelector('[aria-pressed=true]');
      nav.scrollTop=row.offsetTop-(nav.clientHeight-row.offsetHeight)/2;
    }
    for(const button of el.querySelectorAll('[data-do]'))button.onclick=()=>{
      const {do:id,id:key}=button.dataset;
      const payload=id==='use'||id==='equipLoot'?{item:selected,store:tab}:id==='buy'?+key:key||selected;
      if(id==='pack'||id==='unpack'){
        const amount=el.querySelector('[data-amount]')?.valueAsNumber??1;
        return run(id,{item:selected,amount},tab,selected);
      }
      if(id==='depositAll')return run(id,null,'home',D.slots(s,'bag').find(Boolean));
      run(id,payload,tab,selected);
    };
    if(inventory)bindSlots(el,s,run,refresh,blocked);
  }
  return {show,icons,gains,cancel:()=>cancelDrag()};
})();
