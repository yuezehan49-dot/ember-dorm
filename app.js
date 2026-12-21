(() => {
  'use strict';
  const E = window.DormEngine, A = window.DormArt, C = window.Campus;
  const {D,H,F}=E;
  const $ = id => document.getElementById(id);
  const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clock = h=>String(Math.floor(h)).padStart(2,'0')+(h%1?':30':':00');
  const key = 'ember-dorm-save-v1';
  const native = window.webkit?.messageHandlers?.game;
  let saved, trial='', context='', reading=false, lastAction='', locked=0;
  const {sound}=GameAudio;
  let deathTimer,toastTimer,noticeTimer;
  const locale=window.DormLocale;
  function setLanguage(lang){
    if(!locale.select(lang))toast(locale.en?'Language changed for this session only':'本次语言选择无法保存');
    updateLanguage();
  }
  function updateLanguage(){
    $('language').textContent=locale.en?'简体中文':'English';
    if(['林晚','Lin Wan'].includes($('nameInput').value))$('nameInput').value=locale.en?'Lin Wan':'林晚';
    for(const b of document.querySelectorAll('[data-language]'))
      b.setAttribute('aria-pressed',String((b.dataset.language==='en')===locale.en));
  }
  $('language').onclick=()=>setLanguage(locale.en?'zh-CN':'en');
  updateLanguage();
  const bank=DormSaves.slots(()=>localStorage,key,E.hydrate);
  saved=bank.current.state;
  let state=saved || E.create();
  const scene=new A.Scene($('scene'),()=>state);
  const spots=()=>C.spots(state);
  const here=()=>E.AREAS[state.zone];
  const roomName=()=>F.rooms[state.search.inside]?.name;
  const isExit=id=>['door','room','other','leaveRoom'].includes(id)||id.startsWith('enter_')||here().links.includes(id);
  const homeLabel=()=>state.search.inside?'离开房间':'回宿舍';
  const running=()=>$('draft').hidden && !$('game').hidden && $('modal').hidden && $('rummage').hidden;
  function resize(){document.documentElement.style.setProperty('--zoom',Math.min(innerWidth/1280,innerHeight/800));}
  resize();window.addEventListener('resize',resize);
  function toast(str){
    $('toast').textContent=str;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2300);
  }
  let lastCheckpoint=0;
  function save(replace=false){
    if(trial)return;
    // Travel can commit before the next animation frame paints the new room.
    if(scene.scene!==state.zone||scene.interior!==F.inside(state))scene.enter(state);
    state.position=scene.position();
    lastCheckpoint=performance.now();
    saved=state;
    const warning=bank.current.save(state,replace);
    if(warning)toast(warning);
  }
  function openModal(category,content,buttons=[]){
    scene.keys={};scene.paused=true;
    $('modalEyebrow').textContent=category;$('modalContent').innerHTML=content;
    $('modalActions').replaceChildren();
    for(const b of buttons){
      const button=document.createElement('button');button.textContent=b.label;
      if(b.primary)button.className='primary';
      button.onclick=()=>{closeModal();b.run?.();};$('modalActions').append(button);
    }
    $('modal').hidden=false;$('modalContent').scrollTop=0;
  }
  function closeModal(){pendingKey='';Locker.cancel();$('modal').hidden=true;scene.paused=false;}
  $('closeModal').onclick=closeModal;
  function title(){
    closeModal();clearTimeout(deathTimer);clearTimeout(noticeTimer);
    trial='';scene.keys={};scene.path=[];scene.paused=true;
    $('game').hidden=$('creation').hidden=true;$('title').hidden=false;
    $('continueBtn').hidden=!saved;
    $('continueBtn').textContent=(saved?.dead?'最后的记录':'继续生存')+(' · 0'+(bank.active+1))+(bank.current.recovered?' 备份':'');
    $('quitBtn').hidden=!native;
    (saved?$('continueBtn'):$('newBtn')).focus();
  }
  const choice={appearance:{},look:'student',traits:['calm','helpful'],character:'engineer',weapon:'pipe'};
  const groups=[
    ['character','身份',Object.fromEntries(Object.entries(E.CHARACTERS).map(([id,d])=>[id,[d.name]]))],
    ['look','神态',{student:['学生气','更容易取得信任'],fierce:['凶相','可以震慑陌生人']}],
    ['traits','性格　/　选两项',{calm:['冷静','观察风险'],impulsive:['冲动','抢先搜索'],helpful:['互助','分享物资'],selfish:['利己','隐瞒收获']}],
    ['weapon','宿舍里留下的工具',Object.fromEntries(Object.entries(E.WEAPONS).filter(([id])=>['pipe','knife','spear','bat'].includes(id)).map(([id,w])=>[id,[w.name,w.tag]]))]
  ];
  let powerHands,handIndex,selectedPowers;
  function showPowers(){
    choice.power=selectedPowers[handIndex];
    $('powerChoices').innerHTML=powerHands[handIndex].map((id,i)=>{
      const p=E.POWERS[id];
      return '<button type="button" data-power="'+id+'" aria-pressed="'+(choice.power===id)+'" style="--ink:'+p.color+'">'+
        '<strong>'+Awakening.art(id)+p.name+'</strong><span>'+p.detail+'</span></button>';
    }).join('');
    $('swapPowers').textContent=handIndex?'上一批　↺':'换一批　↻';
  }
  function selectPower(id){
    if(!powerHands[handIndex].includes(id))return;
    selectedPowers[handIndex]=choice.power=id;
    for(const b of $('powerChoices').children)b.setAttribute('aria-pressed',b.dataset.power===id);
    summary();sound('power');
  }
  $('powerChoices').onclick=e=>{
    const target=e.target.closest('[data-power]');
    if(target)selectPower(target.dataset.power);
  };
  $('swapPowers').onclick=()=>{handIndex=1-handIndex;showPowers();summary();sound('page');};
  function summary(){
    $('alert').textContent=choice.traits.length!==2?'还需选择性格':'已选　'+E.POWERS[choice.power].name;
    $('startBtn').disabled=choice.traits.length!==2;
  }
  function setup(){
    $('choices').innerHTML=groups.map(([field,title,opts])=>'<h3>'+title+'</h3><div class="choose">'+Object.entries(opts).map(([id,[name,desc]])=>'<button type="button" data-field="'+field+'" data-id="'+id+'" aria-pressed="'+(field==='traits'?choice.traits.includes(id):choice[field]===id)+'">'+name+(desc?'<span>'+desc+'</span>':'')+'</button>').join('')+'</div>').join('');
    const hero=E.CHARACTERS[choice.character];$('job').textContent=hero.name;$('perk').textContent=(Object.keys(choice.appearance).length?'自定义外观':hero.detail)+'。'+hero.perk+'。';
    summary();
  }
  function createMenu(){
    closeModal();$('title').hidden=$('game').hidden=true;$('creation').hidden=false;
    powerHands=E.draft();handIndex=0;selectedPowers=powerHands.map(ids=>ids[0]);
    showPowers();setup();sound('page');
  }
  $('customize').onclick=()=>{
    const draft={...choice.appearance};
    let dir=0;
    openModal('新角色　/　自定义外观','<div class="wardrobe"><section><canvas id="mirror" width="120" height="150"></canvas><button id="rotate">转身</button><button id="shuffle">随机外观</button></section><div class="fittings">'+
      Object.entries(E.L.looks).map(([id,[title]])=>'<div><span>'+title+'</span><button data-dress="'+id+'" data-step="-1" aria-label="上一种'+title+'">‹</button><b id="fit-'+id+'"></b><button data-dress="'+id+'" data-step="1" aria-label="下一种'+title+'">›</button></div>').join('')+'</div></div>',
      [{label:'恢复职业外观',run:()=>{choice.appearance={};setup();}},{label:'取消'},{label:'保存外观',primary:true,run:()=>{choice.appearance=draft;setup();}}]);
    const paint=()=>{
      const c=$('mirror').getContext('2d');c.clearRect(0,0,120,150);
      A.sprite(c,60,134,choice.look,0,['down','right','up','left'][dir],false,null,2.45,choice.character,0,0,null,draft);
      for(const [id,[, ...list]] of Object.entries(E.L.looks))$('fit-'+id).textContent=list[draft[id]||0];
    };
    for(const b of document.querySelectorAll('[data-dress]'))b.onclick=()=>{
      const id=b.dataset.dress,n=E.L.looks[id].length-1;
      draft[id]=((draft[id]||0)+Number(b.dataset.step)+n)%n;paint();sound();
    };
    $('rotate').onclick=()=>{dir=(dir+1)%4;paint();};
    $('shuffle').onclick=()=>{for(const [id,list] of Object.entries(E.L.looks))draft[id]=1+Math.floor(Math.random()*(list.length-2));paint();};
    paint();
  };
  function prologue(){
    const id=state.power.id,v=E.POWERS[id];
    openModal('序章　/　暴雨回声','<section class="prologue" style="--ink:'+v.color+'"><h2>我又回到了这一天。</h2>'+
      '<p>上一世，尸潮冲上四楼。林默在门外喊我的名字，我却再也没能拧开那把锁。</p><p>再睁眼，窗外还在下雨。手机上是灾变第一天，早上八点。隔壁床传来熟悉的呼吸声。</p>'+
      '<div>'+Awakening.art(id)+'<b>'+v.name+'</b>'+E.L.intro[id]+'</div><p>这一次，先看看书桌边架里那盘不该存在的磁带。</p></section>',
      [{label:'推开床帘',primary:true,run:()=>awaken(id)}]);
  }
  $('newBtn').onclick=createMenu;
  $('quitBtn').onclick=()=>native?.postMessage('quit');
  function loadSlot(i){
    const result=bank.load(i);
    if(!result.state){toast(result.warning);return;}
    closeModal();saved=result.state;start(saved);
    if(result.warning)toast(result.warning);
  }
  function slotMenu(mode){
    const fresh=mode==='new',playing=mode==='play';
    const heading=fresh?'选择新游戏的存档位置':playing?'保存与读取':'读取存档';
    function landmark(s){
      if(!s.position)return '';
      const {x,y}=s.position;
      const close=C.spots(s).map(p=>({name:p.name,d:C.distance(p.rect,x,y)})).sort((a,b)=>a.d-b.d)[0];
      return close?.d<=53?' · '+esc(close.name):'';
    }
    const detail=s=>'<span translate="no">'+esc(s.name)+'</span>　·　第 '+s.day+' 天 '+clock(s.hour)+'　·　'+
      (F.rooms[F.inside(s)]?.name||E.AREAS[s.zone].name)+landmark(s);
    const rows=bank.list.map((slot,i)=>{
      const s=slot.state,current=i===bank.active&&s;
      const badge=slot.recovered?'备份可恢复':s?.dead?'已阵亡':current?'当前':'';
      const copy=s?'<b>'+detail(s)+'</b><small>'+E.CHARACTERS[s.character].name+'　'+
        (E.POWERS[s.power?.id]?.name||'未觉醒')+'　健康 '+s.hp+'　体力 '+s.energy+'</small>':
        '<b>'+(slot.warning?'记录无法读取':'空存档')+'</b>';
      return '<section class="saveRow'+(current?' selected':'')+'"><strong>0'+(i+1)+'<small>'+badge+'</small></strong><div>'+copy+'</div>'+
        (fresh||playing?'<button data-write="'+i+'">'+(fresh?'在此开始':current?'保存':'另存为')+'</button>':'')+
        (!fresh?'<button data-load="'+i+'" '+(!s?'disabled':'')+'>读取</button>':'')+'</section>';
    });
    openModal('生存记录　/　'+heading,'<p>'+(fresh?'新角色只会写入所选位置。':playing?'停步和行动后自动保存。另存后将切换到新位置，原档保留。':'三个存档独立保存。选择一条记录继续。')+'</p>'+rows.join(''),[{label:'返回',run:playing?menu:null}]);
    for(const b of $('modalContent').querySelectorAll('[data-load]'))b.onclick=()=>loadSlot(+b.dataset.load);
    for(const b of $('modalContent').querySelectorAll('[data-write]'))b.onclick=()=>{
      const i=+b.dataset.write,slot=bank.list[i];
      if(playing&&i===bank.active){
        save();
        if(bank.current.committed){closeModal();toast('已保存至存档 '+(i+1));}
        return;
      }
      function commit(confirmed){
        const next=fresh?E.create({...choice,name:$('nameInput').value}):state;
        const result=bank.write(i,next,confirmed);
        if(!result.state){slotMenu(mode);toast(result.warning);return;}
        closeModal();
        saved=result.state;
        if(fresh){start(saved);prologue();}
        else {state=saved;render();}
        toast(result.warning||'已切换至存档 '+(i+1));
      }
      if(!slot.state&&!slot.warning){commit(false);return;}
      openModal('确认覆盖　/　存档 0'+(i+1),'<h2>覆盖这份记录？</h2><p>'+
        (slot.state?detail(slot.state):'该位置包含无法读取的旧记录')+'</p><p class="warning">原进度及其备份将被替换。其他存档不受影响。</p>',
        [{label:'取消',run:()=>slotMenu(mode)},{label:'确认覆盖',run:()=>commit(true)}]);
    };
  }
  $('loadBtn').onclick=()=>slotMenu('load');
  $('continueBtn').onclick=()=>loadSlot(bank.active);
  $('creatorForm').onsubmit=e=>{e.preventDefault();slotMenu('new');};
  $('tryBtn').onclick=()=>openModal('章节试玩　 /　独立进度','<h2>明天的早饭</h2><p>林默和你刚吃完最后一包饼干。储物柜的隔板下，有什么在微微发亮。</p><p>退出试玩后，原存档不变。</p>',[false,true].map(late=>({label:late?'乙　第三天 23:30':'甲　第三天 08:00',run:()=>start(E.preview(late),late?'乙':'甲')})));
  const K=window.Controls;
  let bindings=K.load(),pendingKey='';
  try{bindings=K.load(localStorage.getItem('ember-controls'));}catch{}
  const fixedKeys=[['↑ ↓ ← →','移动备选'],['Esc','退出互动 / 暂停 / 取消改键'],['1–9','选择动作或搜寻格子'],['1–3','选择金手指'],['Shift + 拖动','只转移一件'],['Enter','确认数量或创建角色']];
  function englishGuide(){
    return `<h3>Three Short, One Long</h3><p>Check the desk shelf for a tape. The map shows your latest clue. Hover over a location for routes, side rooms and supplies.</p>
    <h3>Skills & loot</h3><p>Find Heartseeker on the desk shelf. Books are learned with loot and fill empty slots. Open Books in your bag to assign four skills. Fuse two matching books at a lit tier to improve effects. Hover over a skill for details. Cooldowns pause with the game.</p>
    <p>Green Common, blue Fine, purple Rare, gold Epic and red Legendary items roll at 20%, 15%, 10%, 5% and 2% per category, with a 48% miss chance. Weapons and armor require at least four slots. Fixed loot, the starter book and elite or boss rewards use separate rolls.</p>
    <h3>Neighbors & food</h3><p>Talk to Lin Mo, Xu Ning, Lan and Old Zhou for optional requests. Bring seeds and water to the roof and harvest eight hours later. Fishing at the pier costs 6 stamina and one hour per cast. Cook at the stove in 404. Quick cook for a normal yield or hit gold twice for a bonus portion. Meals go to your bag. If full, you keep the ingredients.</p>
    <h3>Escape</h3><p>The gold arrows let you dash for 10 stamina every 2.5 seconds. Obstacles stop you and you can still take damage. Dodge to evade a hit every 1.6 seconds. Stay clear until pursuit ends. Blue doors keep enemies out, but they will be waiting. Leave the room before heading home.</p>
    <h3>Stamina</h3><p>Keep satiety at 50% or above and thirst at 50% or below for 1 stamina per second during exploration and real-time combat. Meal effects use game hours. The strongest bonus of each type applies. Pausing or opening your bag stops recovery. Space only dodges in combat.</p>
    <p>Each hour costs 2% satiety and adds 4% thirst. Eat and drink manually from your bag or locker. Item use takes no time. Zero satiety and maximum thirst each cost 25 HP at midnight. Reinforce the dorm door.</p>
    <h3>Bag & locker</h3><p>You keep your bag on return. Open it by the locker in 404 or click the locker. Drag a stack, Shift-drag one item or enter an amount. Store All keeps the weapon in your hand. Change weapons, armor and clothes under Gear. The workshop repairs and modifies weapons using both inventories. Replacing a mod costs new parts.</p>
    <h3>Trade & crafting</h3><p>Zhou Lan at Gate Market refreshes stock and four jobs each day. Gear and book odds from Common to Legendary are 48%, 28%, 15%, 7% and 2%. Books are learned on purchase. Check jobs in your bag and claim rewards at the stall. Coins also pay for campus orders. Containers have a 22% chance of 1–3 coins. Normal, elite and boss bodies have a 35%, 75% and 95% chance of 2–4, 6–10 and 15–24 coins respectively.</p>
    <p>Crafting and deliveries combine both inventories. The locker is used first at home, the bag first outside. Faction dues use the locker. Quick Scrap and Quick Sell select gear by tier. Common + Fine only replaces your selection. Sell only unworn, unlocked bag gear. Lock individual gear or a supply type across both inventories. Locking prevents selling and scrapping, but allows use, crafting and delivery.</p>
    <h3>Searching</h3><p>Approach an object from any side and click it. Search 2, 4, 6 or 9 slots. Take All searches one container slot by slot. Esc stops it. After escaping pursuit, search pockets and packs on bodies. Click or drag to collect. Unclaimed items stay put.</p>
    <p>Cache carried supplies in five slots per container or body. Check the map and return to retrieve them. Take All leaves caches alone. First opening outside costs 30 minutes. Fast search adds 32 noise unless cloaked. At 60 noise you can attract pursuit in uncleared areas without protection. Enemy base damage increases by 4 at 60 noise. Empty containers restock after two days except in 402 and 403.</p>`;
  }
  function guide(){
    const rows=K.rows.map(([id,label])=>[K.name(bindings[id]),label]);
    return '<div class="keyguide">'+rows.concat(fixedKeys).map(([key,desc])=>'<div><kbd>'+esc(key)+'</kbd>'+desc+'</div>').join('')+'</div>'+(locale.en?englishGuide():'<h3>三短一长</h3><p>书桌边架里藏着一盘磁带。地图上方可回看最新线索，悬停地点查看路线、支路和物资。</p><h3>技能与战利品</h3><p>书桌边架有一本穿心箭。技能书随格内物品一起收取，自动学习并填入空槽。背包的技能书页可调整四个槽，点亮的品质能二合一。技能格的边框表示品质，悬停可查看说明和数值。非战斗时点击技能格可调整装配。技能独立冷却，图标上的倒计时结束后即可再用。暂停时冷却停止。升阶提升伤害或辅助效果，并强化施放特效。普通、精良、优秀、史诗、传说依次为绿、蓝、紫、金、红。普通容器每类独立抽取，五档概率依次为 20%、15%、10%、5%、2%，另有 48% 未掉落。技能书不限格数，武器和护甲需至少四格。固定藏品、入门书与精英、首领奖励单独计算。</p><h3>宿舍与邻居</h3><p>和林默、许宁、阿岚、老周交谈，可以选择是否接受委托。把菜种和饮水带去天台温棚播种，8 小时后回来采收。旧码头每次提竿消耗 6 体力和 1 小时。在 404 窗下小灶选菜。可快捷出锅，也可两次把握金色火候，多得一份。成品放入背包，空间不足不扣料。</p><h3>追击与避险</h3><p>金色双箭头是独立的冲刺格。冲刺消耗 10 体力，冷却 2.5 秒，沿移动方向或当前面向冲出，遇阻停下，仍会受伤。移动时闪避，短暂无伤，冷却 1.6 秒。跑远或绕过障碍，保持距离直到甩开所有追兵。青色房门可以挡住外面的追兵，回去时他们还在。先离开房间，再返回宿舍。</p><h3>吃喝与体力</h3><p>饱食度代表抗饥饿状态，水分为 100% 减去口渴度。饱食度和水分都达到 50% 时，探索和实时战斗中基础回体每秒 1 点。食物的持续效果按游戏时间计算，同类不叠加，强效果优先，也可同时获得自然回体、健康恢复和武器增伤。暂停或打开背包时停止。空格只用于战斗闪避。每游戏小时饱食度 −2%、口渴度 +4%。使用物品不推进时间。打开背包或点击宿舍储物柜，选择食物或饮品后手动吃喝。午夜饱食归零或口渴满值各扣 25 健康。</p><h3>随身背包与储物柜</h3><p>回宿舍后物品留在背包里。靠近 404 储物柜后打开背包，或直接点柜子。两栏间拖动整叠，按住 Shift 拖动一件。点「一键入库」存入全部随身物资，保留手持武器。选中一叠物资，输入数量后按回车或点存取按钮。在武器工坊可维修或改造手持、随身及柜内的武器，合计柜内和随身材料。专属路线二选一，换路线消耗新配件。背包里的「装备」可换武器、防具和衣服。制作台分为武器、防具、补给、设施与料理。校门超市收银台边的周岚每天随机发布四档委托并补货，商店武器、防具和技能书从普通到传说的概率为 48%、28%、15%、7%、2%。买书立即学习。出售随身物品或接委托可赚金币，与团购共用。背包可查委托进度，回摊位领奖。翻找时金币直接进钱包，每个容器最多一次。容器有 22% 概率获得 1–3 金币，普通、精英、首领搜身分别有 35%、75%、95% 概率获得 2–4、6–10、15–24 金币。制作和委托合计柜内和背包，宿舍优先取柜内，外出交付优先取随身。阵营配额仍用柜内物资。快速拆解和商人摊位的「快速出售」可按品质多选武器与防具。快速出售只列出随身未锁、未穿戴的装备，按单件售价合计，确认后金币进钱包。「只选普通＋精良」会清除之前的勾选。锁定后不能拆解或出售，仍可换装、使用、制作与交付。装备逐件锁，其他物资按种类锁，背包和储物柜共享。</p><h3>搜身</h3><p>击倒感染者后，脱离追击后，靠近并点击倒地的身体。分别翻找衣袋和随身包，发现物品后点取或拖入背包。没拿完的物品会留在原地。</p><h3>搜寻物资</h3><p>走近家具、房门或人物后点击，任何一侧都可以。远处可先点击地面走过去。每件家具随机有 2、4、6 或 9 格。一键搜集会逐格收取当前容器，Esc 可中止。手动时先打开一格，点开或拖走杂物，再点击物品或拖到右侧收下。可以中途离开。野外点右侧背包里的通用物品，可整叠暂存在当前容器或倒地感染者处。每处 5 格，物资刷新后仍保留，地图上可查看位置。回到原处点暂存格取回，一键搜集不会动暂存物品。野外首次开柜耗时半小时。切换到快搜后，噪音 +32，隐身时快搜无声。其他情况下快搜后达到 60 且未清场、无隐身或重生保护时会引来追击。战斗噪音达到 60 时敌人原始伤害 +4。搜空两天后补货，402、403 不补货。</p><p>午夜不自动吃喝，记得加固宿舍。暂停菜单的设置可切换全屏、窗口和声音。</p>');
  }

  function writeKeys(){
    try{localStorage.setItem('ember-controls',JSON.stringify(bindings));}
    catch{toast('无法保存按键，本次游戏内仍有效');}
  }
  function showBinding(id='',note=''){
    pendingKey=id;
    for(const b of document.querySelectorAll('[data-bind]')){
      const selected=b.dataset.bind===id;
      b.setAttribute('aria-pressed',selected);
      b.querySelector('kbd').textContent=selected?'…':K.name(bindings[b.dataset.bind]);
    }
    $('bindStatus').textContent=note||(id?'请按新键，Esc 取消。':'点击动作后按新键，空格仅用于战斗闪避。');
  }
  function captureKey(e){
    e.preventDefault();
    if(e.repeat||e.isComposing)return;
    const k=K.physical(e);
    if(k==='Escape')return showBinding();
    if(e.ctrlKey||e.metaKey||e.altKey||!K.valid(k))
      return showBinding(pendingKey,'请选择字母、Tab 或 Shift，空格仅限闪避。');
    const conflict=K.conflict(bindings,pendingKey,k);
    if(conflict)return showBinding(pendingKey,K.name(k)+' 已用于「'+conflict[1]+'」，请换一个键或按 Esc 取消。');
    const label=K.rows.find(r=>r[0]===pendingKey)[1];
    bindings[pendingKey]=k;writeKeys();showBinding('',label+' 已设为 '+K.name(k));sound();
  }
  function settings(tab='general'){
    const tabs={general:'画面与声音',keys:'按键设置',guide:'游戏指南'};
    if(!Object.hasOwn(tabs,tab))tab='general';
    pendingKey='';
    const nav='<nav class="settingsTabs">'+Object.entries(tabs).map(([id,name])=>'<button data-pref="'+id+'" aria-pressed="'+(id===tab)+'">'+name+'</button>').join('')+'</nav>';
    let pane;
    if(tab==='keys'){
      pane='<div class="bindTools"><span id="bindStatus" role="status"></span><button id="resetKeys">恢复默认按键</button></div><div class="bindGrid">'+
        K.groups.map(([title,list])=>'<section><h3>'+title+'</h3>'+list.map(([id,label])=>'<button data-bind="'+id+'">'+label+'<kbd></kbd></button>').join('')+'</section>').join('')+
        '</div><div class="bindFixed">固定操作　方向键移动 · Esc 返回 · 数字选项 · 回车确认 · Shift 拖动一件</div>';
    }else if(tab==='guide')pane=guide();
    else pane='<div class="displayOptions langOptions" translate="no"><b>语言 / Language</b><button data-language="zh-CN">简体中文</button><button data-language="en">English</button></div><div class="displayOptions"><b>显示模式</b><button data-display="full">全屏</button><button data-display="window">窗口化</button><button id="motion"></button></div><div id="mix"></div>';
    openModal('设置',nav+'<div class="prefPane">'+pane+'</div>',[{label:'完成',primary:true}]);
    for(const b of document.querySelectorAll('[data-pref]'))b.onclick=()=>settings(b.dataset.pref);
    if(tab==='guide')return;
    if(tab==='keys'){
      for(const b of document.querySelectorAll('[data-bind]'))b.onclick=()=>showBinding(pendingKey===b.dataset.bind?'':b.dataset.bind);
      $('resetKeys').onclick=()=>{bindings=K.load();writeKeys();showBinding('','已恢复默认按键');};
      showBinding();return;
    }
    for(const b of document.querySelectorAll('[data-language]'))b.onclick=()=>setLanguage(b.dataset.language);
    updateLanguage();
    const motion=()=>$('motion').textContent='打击震动　'+(reduced?'减弱（无震动）':'标准');
    $('motion').onclick=()=>{reduced=!reduced;motion();try{localStorage.setItem('ember-motion',reduced?'low':'normal');}catch{}};
    motion();
    if(native){window.setWindowMode(full);native.postMessage('displayState');}
    else displayChanged();
    for(const b of document.querySelectorAll('[data-display]'))b.onclick=()=>switchDisplay(b.dataset.display==='full');
    for(const [key,label] of Object.entries({master:'总音量',music:'背景音乐',fx:'动作音效',ambient:'环境声'})){
      const row=document.createElement('div');
      row.innerHTML='<label for="vol-'+key+'">'+label+'</label><input type="range" id="vol-'+key+'" min="0" max="100" step="1"><output></output><button aria-label="'+label+'静音"></button>';
      const slider=row.querySelector('input'),b=row.querySelector('button');
      const refresh=()=>{
        const value=GameAudio.volume(key),muted=!GameAudio.enabled(key)||!value;
        slider.value=value;slider.setAttribute('aria-valuetext',value+'%');
        row.querySelector('output').value=value+'%';
        b.textContent=muted?'已静音':'静音';b.setAttribute('aria-pressed',muted);
      };
      slider.oninput=()=>{GameAudio.volume(key,+slider.value);refresh();};
      slider.onchange=()=>{if(key==='fx'||key==='master')sound('collect');};
      b.onclick=()=>{
        if(!GameAudio.volume(key))GameAudio.volume(key,50);
        else GameAudio.toggle(key);
        refresh();if(key==='fx'||key==='master')sound();
      };
      refresh();$('mix').append(row);
    }
  }

  let full=false,reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{const value=localStorage.getItem('ember-motion');if(value!==null)reduced=value==='low';}catch{}
  window.setWindowMode=value=>{
    full=!!value;
    for(const b of document.querySelectorAll('[data-display]'))b.setAttribute('aria-pressed',String((b.dataset.display==='full')===full));
  };
  const displayChanged=()=>window.setWindowMode(document.fullscreenElement||document.webkitFullscreenElement);
  for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,displayChanged);
  async function switchDisplay(want){
    if(native){native.postMessage(want?'fullscreen':'windowed');return;}
    try{
      if(want!==full){
        const el=document.documentElement;
        if(want)await (el.requestFullscreen||el.webkitRequestFullscreen).call(el);
        else await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      }
      displayChanged();
    }catch{toast('当前浏览器无法切换，可使用 Mac 版的全屏设置');}
  }
  $('settingsBtn').onclick=()=>settings();
  function start(next,mode='',replace=false){
    state=next;recoverEnergy(null);scene.enter(state);
    scene.casts=[];scene.stopUntil=0;scene.pulse=null;scene.mobs=[];scene.fallen=[];scene.sprint=null;scene.dash=null;scene.counter=null;syncPursuit();trial=mode;locked=0;lastAction='';
    $('title').hidden=$('creation').hidden=$('death').hidden=true;$('game').hidden=false;
    scene.shield=null;scene.paused=false;scene.lastEvent=state.combatEvent;scene.hitUntil=0;
    context=state.combat?'combat':state.encounter?'encounter':'';
    reading=!!(state.breakfast && !state.dead && (state.encounter || state.log[0]?.kind==='voucher'));
    if(state.search.inside)reading=false;
    if(reading&&!state.encounter) context=state.breakfast.home?'ending':'cabinet';
    if(next!==saved||bank.current.recovered)save(replace);
    sound('move');render();if(state.dead)showDeath();

  }
  function searchAt(zone,index=0,remote=false){
    context='';reading=false;scene.keys={};scene.path=[];scene.paused=true;
    render();
    const page=E.Trail.step(state);
    Rummage.open(state,zone,index,remote,(id,payload)=>{
      const before=state,result=E.apply({...state,position:scene.position()},id,payload);
      if(!result.ok){toast(result.reason);return null;}
      state=result.state;if(!result.reborn)save();
      if(result.reborn||state.dead||state.threat){
        $('rummage').hidden=true;$('rummage').replaceChildren();scene.paused=false;
        if(result.reborn||state.dead){start(state,trial);if(result.reborn)showRewind(result.rewind);}
        else {syncPursuit(before,id);render();sound('warn');toast(state.notice);}
        return null;
      }
      if(state.day!==before.day)toast(state.notice);
      return state;
    },()=>{
      scene.paused=false;
      render();
      if(E.Trail.step(state)>page)readClue();
    });
  }
  function readClue(){
    const v=E.Trail.clue(state);
    const next=v.zone?E.AREAS[v.zone].name+'　/　'+v.target:'';
    openModal('三短一长　 /　 '+(v.zone?'雨夜录音':'回信已送达'),'<section class="tape"><div class="cassette"><i></i><b>404</b><i></i></div><h2>'+v.title+'</h2><p>'+v.body+'</p><strong>'+
      (next?'线索　'+next:v.n===4?'协助 +1　门防最高增加 20':'已存入柜内　饮水 ×2　绷带 ×2')+'</strong></section>',
      [...(v.zone?[{label:'查看地图',run:map}]:[]),{label:'收好',primary:true}]);
    sound('radio');
  }
  function screenMessage(str){
    clearTimeout(noticeTimer);$('message').textContent=str;
    noticeTimer=setTimeout(()=>$('message').textContent='',5400);
  }
  const button=(id,name)=>'<button data-ui="'+id+'">'+name+'</button>';
  function renderVitals(s){
    $('bars').innerHTML=[['健康',s.hp],['体力',s.energy],['饱食度',s.satiety],['口渴度',s.thirst]].map(([k,n])=>'<b>'+n+(k.endsWith('度')?'%':'')+'</b>'+k+'<div class="bar"><i style="width:'+n+'%"></i></div>').join('');
    $('bars').classList.toggle('hungry',s.satiety<50);
    $('bars').classList.toggle('thirsty',s.thirst>50);
    const buffs=D.mealText(s);
    $('bars').title=(E.restBlock(s)?E.restBlock(s)+'，体力恢复暂停，请先补给。':'饱食 ≥50%、口渴 ≤50%，每秒自动恢复 '+(1+D.effect(s,'regen'))+' 点体力。')+(buffs?' '+buffs:'');
    if(buffs)$('bars').insertAdjacentHTML('beforeend','<small class="foodBonus">'+['regen','attack','heal'].map((k,i)=>D.effect(s,k)?['回体','武伤','回血'][i]+' +'+D.effect(s,k):'').filter(Boolean).join('　')+'</small>');
    $('bars').classList.toggle('recovering',!s.dead&&!s.combat&&!s.encounter&&!reading&&s.energy<100&&!E.restBlock(s));
  }
  function render(){
    const s=state, b=s.breakfast,c=$('portrait').getContext('2d');
    c.clearRect(0,0,50,62);A.sprite(c,25,65,s.look,0,'down',s.hp<40,null,1.28,s.character,0,0,s.armor,s.appearance);
    renderVitals(s);
    $('place').innerHTML='<strong>'+(roomName()?here().name+' · '+roomName():here().name)+'</strong><small>DAY '+String(s.day).padStart(2,'0')+'　'+clock(s.hour)+(trial?'　试玩 '+trial:'')+'</small>';
    const rank=D.G.grade(s);
    const armor=D.G.slots.filter(k=>s.armor?.[k]!==undefined).map(k=>D.items[k][0]+' '+(s.armor[k]?s.armor[k]+'%':'已破损')).join('　');
    $('gear').innerHTML=(s.location==='dorm'?'门防 '+s.door+'　 /　'+((s.counted||s.power)?'食物 '+s.food+'　水 '+s.water:'尚未清点'):'背包 '+Object.values(s.bag).reduce((a,b)=>a+b,0)+' 件　 /　<span class="noise '+(s.noise>=60?'loud':s.noise>=45?'risk':'')+'">噪音 '+s.noise+(s.noise>=60?' · 敌伤 +4':s.noise>=45&&underAttack()?' · 撤离有险':'')+'</span>')+'<span>'+(s.equipped?'<b style="color:'+rank.color+'">'+rank.name+' · '+E.WEAPONS[s.weapon].name+'</b>　'+s.durability+'/'+rank.max:'空手')+'</span>'+(armor?'<span class="armorHud">'+armor+'</span>':'');
    $('hud').hidden=s.dead;
    const gift=$('gift'),power=E.POWERS[s.power?.id],skill=E.ability(s);
    gift.hidden=reading||!!context||(!power&&(!b||s.zone!=='dorm'));
    gift.classList.toggle('ability',!!power);
    gift.classList.toggle('spent',power?!skill.options.length:!!b&&['torn','sealed'].includes(b.ticket));
    gift.style.setProperty('--ink',power?.color||'');
    gift.innerHTML='<b>金手指 · '+(power?.name||'预领明天')+'</b><span>'+(skill?.status||giftText(s))+'</span>';
    threatHud();
    $('dock').innerHTML=button('interact','交互')+button('labels','标记')+button('map','地图')+button('bag','背包')+(s.zone==='dorm'?button('build','制作')+(D.hours(s)?button('shop','团购 '+D.hours(s)+'h'):''):'')+button('pause','休息')+(s.location==='corridor'?button('home',homeLabel()):'')+button('menu',trial?'退出试玩':'暂停');
    if(underAttack())$('dock').innerHTML=button('home',homeLabel())+button('menu','暂停');
    const busy=s.dead||s.combat||s.encounter;
    $('marks').innerHTML=spots().filter(p=>!underAttack()||isExit(p.id)).map(p=>{
      const kind=p.id.startsWith('body')?'remains'+(p.name==='已搜空'?' depleted':''):p.id.startsWith('enter_')||p.id==='leaveRoom'?'travel indoor':p.id.startsWith('cache')?'cache'+(p.name.endsWith(' · 空')?' depleted':''):['object','activity'].includes(p.id)?'resource':p.id==='enemy'?'hostile':here().links.includes(p.id)||['stairs','other','room'].includes(p.id)||p.id==='door'?'travel':'';
      const room=p.id.startsWith('enter_')?p.id.slice(6):s.zone==='hall'&&['room','other'].includes(p.id)?p.name.slice(0,3):null;
      const parked=room?E.S.deposits(s,room).length:p.name.includes('有暂存');
      const patrol=room&&!E.cloaked(s)&&s.search.patrols?.[room];
      const label=p.name+(room&&parked?' · 暂存':'')+(patrol?' · '+(E.ENEMIES[patrol.type].rank||'感染者')+(patrol.duel?' '+patrol.duel.hp:''):'');
      const [x,y,w,h]=p.rect;
      const hit='left:'+x*2+'px;top:'+y*2+'px;width:'+w*2+'px;height:'+h*2+'px';
      return '<button class="pin '+kind+(parked?' parked-pin':'')+(patrol?' danger-pin':'')+'" data-spot="'+p.id+'" aria-label="'+label+'" style="'+hit+'"><span>'+Atlas.sigil(p.id)+label+'</span></button>';
    }).join('');
    $('marks').hidden=!!busy||!!context;
    $('breakfast').hidden=!reading;
    if(reading)window.Breakfast.render(s,esc,!!trial);
    $('panel').hidden=!context||s.dead;
    screenMessage('');
    if(context&&!s.dead)renderPanel();else $('actions').replaceChildren();
  }
  function renderPanel(regen=false){
    const s=state,fight=!!s.combat, spot=spots().find(p=>p.id===context);
    let list=E.actions(s);
    if(!fight&&!s.encounter)list=list.filter(a=>{
      if(context==='enemy')return ['fight','sneakPast'].includes(a.id);
      if(context==='room')return a.group==='room'&&!['fight','sneakPast'].includes(a.id);
      if(context==='pause')return ['wait','standUp','breathe','bandage','snack'].includes(a.id);
      if(context==='cabinet'&&a.id==='showLin')return true;
      return context===a.group;
    });
    if(context==='workbench'&&!fight&&!s.encounter&&D.workshop(s).length)
      list.unshift({id:'workshop',label:'武器工坊 · 维修与改造',detail:'手持、背包和储物柜中的武器'});
    // Keep the current button under the cursor while stamina ticks.
    if(regen){
      const buttons=$('actions').querySelectorAll('[data-action]');
      if(buttons.length===list.length&&list.every((a,i)=>buttons[i].dataset.action===a.id&&buttons[i].disabled===!!a.disabled&&buttons[i].textContent===locale.text(a.label)+locale.text(a.disabled||a.detail||'')))return;
    }
    const enemy=s.threat&&E.ENEMIES[s.threat];
    let heading=spot?.name || '歇一会儿', description=(reading||['listenRadio','chat','soloStep','studentStep','securityStep','mediate','share'].includes(lastAction))&&lastAction?s.notice:'';
    if(['roommate','survivor'].includes(context)){
      const person=E.L.person(s);
      if(person){heading=person.name+' · '+person.title;description=lastAction?s.notice:E.L.lines(s);}
    }
    if(context==='garden')description='随身菜种 '+(s.bag.seed||0)+'　饮水 '+s.bag.water+' · '+(s.power?.id==='farm'?4:8)+' 小时成熟';
    if(context==='radio'&&E.Trail.step(s)===3&&!lastAction)description=E.Trail.clue(s).body;
    if(context==='kitchen')description='背包与柜内合计，优先取柜内。成品放入背包。';
    if(context==='door'&&s.location==='dorm'&&!lastAction)description='楼道里的声控灯还亮着。可以随时回来。';
    if(context==='room'&&!lastAction)description=s.search.rooms[s.room]&&E.S.count(s,s.room)<3?'还有物品留在房间。':s.looted?'房间已空。':'进屋后可逐格翻找。';

    if(context==='pause'&&!lastAction)description='吃喝需手动操作。宿舍门防 '+s.door+'。';
    if(reading)heading='明天的早饭 · 预领凭单';
    if(context==='ending'){heading='明天半小时';description=s.log.find(l=>l.kind==='voucher')?.text||'新凭单还留着墨香。';}
    if(fight){heading=enemy.name+'　'+s.combat.hp+' / '+enemy.hp;description=s.combat.distance+' 步　·　'+E.intentText(s.combat)+'　 /　'+s.notice;}
    else if(s.encounter){heading=s.breakfast?.found?'送早饭的周禾':'走廊里的陌生人';description=s.notice;}
    else if(reading&&!description)description=s.log.find(l=>l.kind==='voucher')?.text||'领用单上还留着淡淡的字迹。';
    $('panel').className=fight?'fight':!reading&&!s.encounter&&spot?.x>350?'left':'';
    if(context==='radio'&&!fight&&!s.encounter){
      $('panel').classList.add('radioPanel');
      const status=s.route?E.ROUTES[s.route]:s.contacted?'已收到联络信号':'等待接收';
      $('actionHeading').innerHTML='<header><h2>对讲机</h2><button data-close aria-label="收起对讲机">×</button></header>'+
        '<div class="receiver"><i aria-hidden="true"></i>校园频道<span>'+status+'</span></div>'+
        (description?'<p>'+esc(description)+'</p>':'');
    }else $('actionHeading').innerHTML='<header><h2>'+esc(heading)+'</h2>'+(!fight&&!s.encounter?'<button data-close>×</button>':'')+'</header>'+(description?'<p>'+esc(description)+'</p>':'');
    $('actions').innerHTML=list.map((a,i)=>'<button data-action="'+a.id+'" class="'+(a.danger?'risk':'')+'" '+(a.disabled?'disabled':'')+'>'+esc(a.label)+'<span>'+esc(a.disabled||a.detail)+'</span></button>').join('')+(!fight&&!s.encounter&&!list.length?'<button data-close>回到现场</button>':'');
  }
  function hidePanel(){
    if(state.combat||state.encounter)return;
    context='';reading=false;lastAction='';render();screenMessage('');
  }
  function act(id,confirmed=false,payload){
    if(!running()||state.dead)return;
    if(!['fuse','bindSkill','cast','power','bind','impact','firstStrike','order','use','make','buy','pack','unpack','depositAll','trade','dress','equipLoot','service','recycle','lockItem','armor','epilogue'].includes(id) && performance.now()<locked && (state.combat || ['inventory','tearTicket','sealTicket','showLin','reopen'].includes(lastAction)) && !['return','flee'].includes(id))return;
    if(id==='workshop'&&state.zone==='dorm'){hidePanel();bag('workshop');return;}
    if(id==='routes'){showRoutes();return;}
    const a=E.actions(state).find(v=>v.id===id);
    if(!a&&!['enterRoom','leaveRoom','lostContact','chooseRoute','impact','firstStrike','power','bind','use','order','pack','unpack','depositAll','trade','dress','equipLoot','service','recycle','lockItem','armor','make','buy','epilogue','fuse','bindSkill','cast','site'].includes(id))return;
    if(a?.disabled){if(id!=='dodge'||!state.hunt.cool)toast(a.disabled);return;}
    if(id.startsWith('cook_')&&!confirmed){
      Field.cook(state,id.slice(5),openModal,marks=>{
        const before=state;
        closeModal();act(id,true,{marks});
        if(state===before||state.dead||state.day<before.day||state.zone!=='dorm')return;
        const result=D.kitchen(before,id.slice(5),marks);
        hidePanel();
        openModal('小灶　 /　 已出锅','<div class="cook"><h2>'+Locker.icons[result.item]+D.text(result.out)+'</h2><p>'+
          (marks.length?'火候命中 '+result.hits+' / 2　'+(result.hits===2?'多得一份。':'保留标准份量。'):'')+
          '已放入随身背包，现有 '+state.bag[result.item]+' 份。</p></div>',
          [{label:'收好'},{label:'在背包中查看',primary:true,run:()=>bag('bag',result.item)}]);
      });
      return;
    }
    if(id==='manual'){
      Field.play(state,openModal,value=>{closeModal();act('site',true,value);});
      return;
    }
    if(a?.danger&&!confirmed){
      openModal('确认行动','<h2>'+a.label+'</h2><p class="warning">'+esc(a.detail)+'</p><p>健康 '+state.hp+'　门防 '+state.door+'　食物 '+state.food+'　水 '+state.water+'</p>',[{label:'取消'},{label:'继续',primary:true,run:()=>act(id,true)}]);return;
    }
    const before=state;
    // Include movement since the last checkpoint in the pre-action snapshot.
    const input=id==='trade'||state.power?.id==='rewind'?{...state,position:scene.position()}:state;
    const result=E.apply(input,id,payload);
    if(!result.ok){toast(result.reason);return;}
    state=result.state;
    if(result.reborn){
      start(state,trial);showRewind(result.rewind);return;
    }
    syncPursuit(before,id);lastAction=id;locked=performance.now()+215;
    const s=state;
    if(before.hp>s.hp){scene.flash=performance.now()+380;sound('hurt',id==='impact'&&s.lastClash?.damage?'counter':'');}
    if(id==='power'||id==='bind'){
      awaken(s.power.id);
      if(underAttack())toast(s.notice);
    }else if(id==='dodge')sound('dodge');
    else if(id==='listenRadio'||id==='chooseRoute')sound('radio');
    else if(['depositAll','trade','dress','equipLoot','service','recycle','lockItem','armor'].includes(id))sound('collect');
    else if(before.combat&&s.lastCombat?.damage)sound(s.kills>before.kills?'finish':['heavy','technique'].includes(id)?'heavy':'hit',id==='push'||id==='unarmed'?'fist':before.weapon,before.threat);
    else if(!['impact','firstStrike','cast'].includes(id))sound(id==='depart'||id==='return'?'door':'move');
    const moved=before.zone!==s.zone||before.search.inside!==s.search.inside;
    if(before.search.inside!==s.search.inside)sound('door');
    if(moved){scene.keys={};$('game').classList.remove('enter');void $('game').offsetWidth;$('game').classList.add('enter');}
    const b=s.breakfast, ending=b?.home&&!before.breakfast?.home;
    reading=!!(!s.dead&&b&&(ending||s.encounter||(!b.found&&['open','torn','sealed'].includes(b.ticket)&&['awaken','inventory','showLin','reopen','sealTicket','tearTicket','eat'].includes(id))));
    if(['sendAway','deferJob','deliverJob'].includes(id)){context='';openModal('幸存者　/　'+E.L.people[before.zone].name,'<p>'+esc(s.notice)+'</p>',[{label:'离开',primary:true}]);}
    if(s.dead||id==='lostContact'||id==='power'||id==='bind'||id==='site')context='';
    else if(s.combat)context='combat';
    else if(s.encounter)context='encounter';
    else if(ending)context='ending';
    else if(reading)context='cabinet';
    else if(underAttack()||moved||before.encounter||before.combat||['closeCabinet','standUp','chooseRoute','sneakPast','switchRoom'].includes(id))context='';
    else if(['lieDown','sleep','sitDown','watchRain','readBook'].includes(id))context='';
    save();render();feedback(before,s,id);
    if(['echoDoor','echoRoad'].includes(id)){hidePanel();readClue();}
    if(['technique','push','fieldHeal'].includes(id)&&!before.combat)toast(s.notice);
    if(s.nights>before.nights&&before.location==='corridor'){
      const breach=s.log.find(l=>l.day===s.day&&l.hour===0&&l.text.includes('宿舍失守，林默'));
      if(breach)toast(breach.text.slice(breach.text.indexOf('宿舍失守')));
    }
    if(id==='tearTicket'){
      $('stillLife').animate([{filter:'brightness(2.1)',transform:'translateY(-6px)'},{filter:'brightness(1)',transform:'none'}],{duration:620});
      toast('预领成功　食物 '+before.food+' → '+s.food+'　·　403 少一份');
    }
    if(!E.restBlock(before)&&E.restBlock(s)&&!s.dead)toast(E.restBlock(s)+'　·　补给后再休息');
    if(s.dead)showDeath();
    else if(id==='power'&&s.power.id==='vault'&&s.power.remote)searchAt(s.power.remote,0,true);
  }
  function interact(p){
    if(!p||!running()||state.dead||state.encounter||state.combat||scene.sprint)return;
    if(C.distance(p.rect,scene.actor.x,scene.actor.y)>53){toast('再靠近一点');return;}
    if(underAttack()&&!isExit(p.id)){toast('先拉开距离，或躲进房间');return;}
    if(context)hidePanel();
    scene.keys={};scene.path=[];lastAction='';
    if(p.id==='merchant'){bag('trade');sound('page');return;}
    if(p.id==='cabinet'){bag('home');sound('page');return;}
    context=p.id;
    if(p.id==='leaveRoom'){act('leaveRoom');return;}
    if(p.id.startsWith('enter_')){act('enterRoom',true,p.id.slice(6));return;}
    if(p.id==='other'||p.id==='room'&&(underAttack()||state.looted)){act('enterRoom',true,p.name.slice(0,3));return;}
    if(p.id.startsWith('body')){searchAt(state.search.inside||state.zone,p.id);return;}
    if(p.id.startsWith('cache')){searchAt(state.search.inside||state.zone,+p.id.slice(-1));return;}
    if(here().links.includes(p.id)&&p.id!=='dorm'){
      act(p.id==='stairs'?'stairs':'go_'+p.id);return;
    }
    if(p.id==='door'&&state.zone==='hall'){context='';act('return');return;}
    reading=false;
    render();sound(context==='radio'?'radio':'click');
  }
  function nearest(){
    const a=scene.actor;
    const list=spots().filter(p=>!underAttack()||isExit(p.id)).map(p=>({...p,d:C.distance(p.rect,a.x,a.y)})).sort((a,b)=>a.d-b.d);
    return list[0];
  }
  function frame(t){
    chase(t);
    if(!trial&&!$('game').hidden&&!state.dead&&state===saved){
      const a=scene.actor,p=state.position;
      // Save on stopping, at most once per second during continuous movement.
      if((!a.moving||t-lastCheckpoint>=1000)&&(!p||p.x!==a.x||p.y!==a.y||p.dir!==a.dir))save();
    }
    GameAudio.mode($('game').hidden?'title':state.dead?'end':running()&&underAttack()?'chase':state.zone==='dorm'?'dorm':'outside');
    if(!$('title').hidden)C.title($('splash').getContext('2d'),t);
    else if(!$('creation').hidden){
      const c=$('model').getContext('2d');c.clearRect(0,0,116,134);
      A.sprite(c,58,127,choice.look,Math.floor(t/320)%4,'down',false,null,2.4,choice.character,0,0,null,choice.appearance);
    }else if(running()){
      $('prompt').textContent='';
      if(!state.dead&&!state.combat&&!state.encounter&&!context){
        const a=scene.actor,p=nearest();
        if(p?.d<=53&&!a.moving&&state.posture==='standing'){
          $('prompt').textContent=p.name;
          $('prompt').style.left=Math.min(1140,Math.max(134,a.x*2))+'px';$('prompt').style.top=(a.y-57)*2+'px';
        }
      }
    }
    requestAnimationFrame(frame);
  }
  function showWeapons(){
    openModal('随身工具','<h2>自动迎战</h2><p>选择迎战，丧尸扑来时会自动反击。体力或耐久不足时改为空手。闪避可短暂避开攻击，跑开才能甩掉追兵。</p>'+
      Object.entries(E.WEAPONS).map(([id,w])=>'<h3>'+w.name+' · '+w.tech+(state.weapon===id&&state.equipped?'　· 已装备':'')+'</h3><p>基础伤害 '+w.damage+'　体力 −'+w.energy+'　噪音 +'+w.noise+'　耐久 −'+w.wear+'</p><p>'+w.description+'</p>').join(''));
  }
  function showRoutes(){
    if(!state.contacted||state.location!=='dorm'){toast('先收听宿舍的校园频道');return;}
    const stations={
      solo:['404　/　本地','独自守住西侧，保留全部补给。','独自值守，消耗门防和体力。'],
      students:['东翼　/　学生频道','和同学轮流守夜，参与物资分配。','值守配额　食物 ×1'],
      security:['西门　/　值班频道','轮值西门，以武器磨损换取门防。','值守配额　水 ×1、零件 ×1']
    };
    const leaving=state.route&&state.route!=='solo';
    const cards=Object.entries(E.ROUTES).map(([key,name])=>{
      const [station,description,duty]=stations[key],current=state.route===key;
      const fee=E.entryCost(state,key);
      const enough=state.food>=fee.food+Number(!!leaving)&&state.water>=fee.water&&state.scrap>=fee.scrap;
      const price=[['食物',fee.food],['水',fee.water],['零件',fee.scrap]].filter(([,n])=>n).map(([item,n])=>item+' ×'+n).join('　');
      const probation=key!=='solo'&&(state.route||state.late||state.look==='fierce');
      return `<section class="station ${current?'current':''}"><small>${station}</small><h3>${name}</h3><p>${description}</p>
        <div>${duty}</div><div class="joinPrice">${current?'已经接入':price?'加入需要<br>'+price:'无需入伙物资'}${!current&&probation?'<br>需经过观察期':''}</div>
        <button data-route="${key}" ${current||!enough?'disabled':''}>${current?'当前路线':!enough?'物资不足':key==='solo'?'保持独行':'加入'+name}</button></section>`;
    }).join('');
    const warning=leaving?'退出当前组织另扣 1 食物、10 门防，减少 1 支援，并留下追讨记录。':'';
    openModal('对讲机　/　幸存者频道',`<div class="tuner"><div class="radioStock">柜内物资　食物 ${state.food}　 水 ${state.water}　 零件 ${state.scrap}</div>
      <div class="stations">${cards}</div><div class="radioCost">${warning}${state.debt?'　追讨记录 '+state.debt+' 次':''}</div></div>`,[{label:'暂不回应'}]);
    sound('radio');
  }
  function travel(target){
    if(!Object.hasOwn(E.AREAS,target)||target===state.zone)return;
    closeModal();scene.path=[];
    const path=target==='dorm'?['dorm']:D.route(E.AREAS,state.zone,target);
    for(const to of path){
      const old=state;
      act(to==='dorm'?'return':to==='hall'&&state.zone==='dorm'?'depart':to==='stairs'?'stairs':'go_'+to);
      if(state===old||state.dead||state.zone!==to||underAttack()||state.day!==old.day||state.encounter||!running())break;
    }
  }
  function map(){Atlas.show(state,openModal,readClue);}
  function bag(tab=state.zone==='dorm'?'home':'bag',selected){
    const run=(id,payload,next,k)=>{
      const before=state;
      if(id.startsWith('cook_')){
        const stove=spots().find(p=>p.id==='kitchen');
        if(!stove||C.distance(stove.rect,scene.actor.x,scene.actor.y)>53){toast('靠近 404 窗下小灶后开火');return;}
        closeModal();act(id);return;
      }
      closeModal();act(id,true,payload);
      if(state.dead||underAttack()||state.encounter||state.combat||state.day<before.day||state.zone!==before.zone)return;
      if(!$('modal').hidden)return;
      bag(next,k);
      if((['recycle','trade','make','buy','use'].includes(id)||id==='armor'&&['make','repair'].includes(payload?.job))&&before!==state)toast(state.notice);
    };
    const access=state.zone==='dorm'&&C.distance(spots().find(p=>p.id==='cabinet').rect,scene.actor.x,scene.actor.y)<=53;
    if(state.zone==='dorm'&&!access&&tab==='home')tab='bag';
    if(['home','bag'].includes(tab)&&access&&!state.counted&&!state.encounter&&!state.combat){
      state=E.apply(state,'storage').state;save();render();
    }
    Locker.show(state,openModal,run,showWeapons,tab,selected,access);
  }
  // Show only changes and story beats on the field.
  function feedback(before,s,id){
    if(s.dead||s.encounter||reading||underAttack())return;
    if(['acceptJob','deliverJob','deferJob','sendAway','visitJob'].includes(id))return;
    if(['chat','listenRadio','chooseRoute','soloStep','studentStep','securityStep','mediate','showLin'].includes(id)){
      if(!context)screenMessage(s.notice);
      return;
    }
    if(['recycle','order','pack','unpack','depositAll','trade','dress','equipLoot','service','recycle','lockItem','armor','make','buy','use','epilogue','tearTicket','return','flee'].includes(id))return;
    const changed=[];
    for(const k of D.keys){
      const n=(s[k]||0)+(s.bag[k]||0)-(before[k]||0)-(before.bag[k]||0);
      if(n)changed.push('<span>'+Locker.icons[k]+(n>0?'+':'')+n+'</span>');
    }
    if(changed.length){
      const box=$('pickup');
      box.innerHTML=changed.join('');
      box.getAnimations().forEach(a=>a.cancel());
      box.animate([{opacity:0,transform:'translate(-50%,8px)'},{opacity:1,offset:.08},{opacity:1,offset:.74},{opacity:0,transform:'translate(-50%,-12px)'}],{duration:1850});
    }
  }
  const underAttack=()=>!!(state.threat&&!state.combat&&!state.encounter&&!state.dead);
  function giftText(s){
    const b=s.breakfast;
    if(!b)return '本局没有可用的凭单';
    if(b.home)return '林默留下了一张新凭单 · 明天半小时';
    if(b.found)return '403 实得 '+b.found+' 份 · '+(b.ticket==='torn'?'已抵扣预领':'已核对整箱');
    if(b.ticket==='sealed')return '整票在手 · 交给周禾可省 1 瓶水';
    if(b.ticket==='torn')return '已领 1 份 · 403 还剩 2 份普通搜获';
    return '现在食物 +1　 /　403 搜获 −1';
  }
  function awaken(id){
    scene.pulse={at:performance.now(),color:E.POWERS[id].color};
    sound('power');
  }
  function showRewind({day,hour,cause,full}){
    awaken('rewind');
    const when=(d,h)=>'第 '+d+' 天 '+clock(h);
    openModal('末日回档　/　旧表已碎','<div class="abilityHead" style="--ink:#f79892">'+Awakening.art('rewind')+
      '<div><h2>'+(full?'回到一小时前':'时间还不够，旧表替你挡了一次')+'</h2>'+
      '<b>'+when(day,hour)+'　'+E.CAUSES[cause][0]+'</b></div></div><h3>'+when(state.day,state.hour)+'　'+(roomName()||here().name)+'</h3>'+
      '<p>'+(full?'位置、物资、伤势与剧情已一同回溯。':'没有可用的一小时前记录。已撤销致命行动，保留行动前的位置与物资。')+
      '本局重生机会已用完。</p><p>健康 '+state.hp+'　体力 '+state.energy+'</p>',[{label:'继续生存',primary:true}]);
  }
  function farmView(s){
    const beds=E.plots(s).map(b=>{
      const crop=b.kind&&D.items[b.kind][0],ripe=b.left===0;
      const percent=crop?Math.round(100*(1-b.left/b.duration)):0;
      return '<div class="plot'+(ripe?' ripe':'')+'">'+Locker.icons[b.kind||'seed']+
        '<b>'+(b.i+1)+' 号田　'+(crop||'空地')+'</b><span>'+(crop?ripe?'成熟 · '+b.n+' 份':'还需 '+b.left+' 小时':'等待播种')+
        '</span><div><i style="width:'+percent+'%"></i></div></div>';
    });
    return '<div class="plots">'+beds.join('')+'</div><p>菜种　'+D.total(s,'seed')+'　·　自动种入第一块空地。外出收获进背包，满包送回柜内。</p>';
  }
  function powerMenu(message=''){
    if(state.combat||state.encounter||reading){toast('先结束当前互动');return;}
    const s=state,id=s.power.id,p=E.POWERS[id],{status,options}=E.ability(s);
    const point=E.rewindPoint(s);
    let desc='';
    if(id==='farm')desc=farmView(s);
    if(id==='rewind'&&!s.power.day){
      desc='<p>'+(point?'此刻回溯至第 '+point.day+' 天 '+clock(point.hour)+' · '+(F.rooms[F.inside(point)]?.name||E.AREAS[point.zone].name)+' · 健康 '+point.hp:
        '还没有一小时前的记录。濒死时至少保留 50 健康和 30 体力。')+
        '</p><p>免巡逻区　'+(E.AREAS[s.power.refuge]?.name||'404')+'　·　只保护外区，不改变回溯时间。</p>';
    }
    if(id==='hush'&&E.cloaked(s))desc='<p>噪音 '+s.noise+'　·　距离隐身结束还有 '+(24-s.hour)+' 小时。</p>';
    scene.path=[];
    const buttons=options.map(o=>{
      const item=o.value.startsWith('grow_')?o.value.slice(5):o.value;
      return '<button data-cast="'+o.value+'">'+(Locker.icons[item]||'')+esc(o.label)+'</button>';
    });
    openModal('金手指　/　'+p.tag,'<section class="abilityView" style="--ink:'+p.color+'"><div class="abilityHead">'+Awakening.art(id)+
      '<div><h2>'+p.name+'</h2><b>'+esc(status)+'</b></div></div><p>'+p.detail+'</p>'+desc+
      (message?'<strong>'+esc(message)+'</strong>':'')+'<div class="power-options">'+buttons.join('')+'</div></section>',[{label:'回到现场'}]);
    $('modalContent').querySelectorAll('[data-cast]').forEach(b=>b.onclick=()=>{
      closeModal();act('power',true,b.dataset.cast);
      if(id==='farm'&&!underAttack()&&!state.dead)powerMenu(state.notice);
    });
  }
  function gift(){
    if(!state.breakfast)return;
    if(reading){hidePanel();return;}
    if(state.zone!=='dorm'||state.combat||state.encounter){toast(giftText(state));return;}
    scene.path=[];scene.keys={};
    const b=state.breakfast;
    if(b.ticket==='hidden'){act('awaken');return;}
    if(b.ticket==='closed'){act('reopen');return;}
    context=b.home?'ending':'cabinet';lastAction='';reading=true;render();
  }
  function threatHud(){
    const active=underAttack();
    $('alarm').hidden=!active;
    $('game').classList.toggle('hunted',active);
    $('combatBooks').hidden=!!(state.dead||state.combat||state.encounter||reading);
    if(!$('combatBooks').hidden)SkillBar.render($('combatBooks'),state,active);
    if(!active)return;
    const foe=E.ENEMIES[state.threat],hp=state.duel?.hp??foe.hp;
    const v=E.I.profile(state);
    $('pack').textContent=(foe.rank||'普通')+' ×'+H.count(state);
    $('pack').style.color=foe.rank?D.G.tiers[state.threat==='boss'?4:2].color:'#ffc18e';
    $('enemySkill').textContent=v.skill+' · '+v.hint+(v.drain?'　体力 −'+v.drain:'')+(v.noise?'　噪音 +'+v.noise:'');
    $('enemyTitle').textContent=v.name+'　'+hp+' / '+foe.hp;
    $('enemyBar').firstElementChild.style.width=100*hp/foe.hp+'%';
    const engage=$('alarm').querySelector('[data-action=engage]');
    engage.disabled=!!state.duel?.ready;
    engage.innerHTML=engage.disabled?'正在自动反击':'迎战';
    liveButtons();
  }
  function liveButtons(){
    const skills=E.liveSkills(state);
    $('skills').hidden=!skills.length;
    $('skills').innerHTML=skills.map(a=>{
      const queued=state.duel?.queued===a.id;
      const text=queued?'已就绪':a.disabled||'';
      return '<button data-action="'+a.id+'" '+(a.disabled?'disabled':'')+'>'+a.label+(text?'<span>'+text+'</span>':'')+'</button>';
    }).join('');
  }
  function updateSkills(){
    if(!$('combatBooks').hidden)SkillBar.update($('combatBooks'),state,underAttack());
  }
  function sprint(){
    if(!running()||state.dead||reading||scene.sprint)return;
    const reason=E.L.sprintReason(state);
    if(reason){if(!state.life.sprintMs)toast(reason);return;}
    const path=H.sprintPath(scene.actor,scene.keys,scene.passable.bind(scene));
    if(!path){toast('前方有障碍');return;}
    const result=E.apply(state,'sprint');
    if(!result.ok)return;
    state=result.state;scene.path=[];scene.dash=null;scene.sprint={...path,reduced};
    context='';lastAction='';save();render();sound('sprint');
  }
  function useSlot(slot){
    const z=scene.mobs[0];
    if(!running()||!z||!underAttack())return;
    const before=state,t=performance.now(),a=scene.actor,targets=scene.mobs.slice();
    const id=state.life.bar[slot];
    if(!id||state.life.cooldowns[id])return;
    act('cast',true,{slot,point:{x:z.x,y:z.y,face:z.face}});
    if(state===before)return;
    const m=state.lastClash,finish=state.kills>before.kills;
    const q=E.L.level(state,m.skill);
    a.dir=z.x<a.x?'left':'right';
    scene.casts.push(SpellFX.create(m.skill,q,D.G.tiers[q].color,a,targets,
      {damage:m.damage,healing:state.hp-before.hp,energy:state.energy-before.energy,
       splash:m.splash?.map((damage,i)=>[targets[i+1],damage])},reduced));
    sound('skill',m.skill,q,finish);
    if(!m.damage)return;
    const fx={at:t,face:z.face,damage:m.damage,skill:m.skill,heavy:m.skill==='rage',finish,reduced};
    z.contact=fx;z.damage=m.damage;z.received=0;
    scene.stopUntil=Math.max(scene.stopUntil,t+Impact.profile(fx).stop);
    if(m.stun&&!finish){z.delay=0;z.phaseFor('recover',2200);z.frozen=true;z.target=null;z.origin=null;}
    if(finish)sound('finish','skill',before.threat);
  }
  function syncPursuit(before,id){
    const mobs=scene.mobs;
    if(before&&(before.zone!==state.zone||before.search.inside!==state.search.inside)){scene.fallen=[];scene.casts=[];scene.sprint=null;}
    if(id==='lostContact'){
      for(const z of mobs){z.phaseFor('evade',680);z.damage=z.received=0;scene.fallen.push(z);}
    }
    if(id==='dodge'){
      const a=scene.actor;
      const dash=H.direction(a,scene.keys,mobs,scene.passable.bind(scene));
      if(dash){
        scene.dash={...dash,at:performance.now()};
        a.x+=dash.dx*dash.reach;a.y+=dash.dy*dash.reach;
      }
      scene.path=[];scene.counter=null;scene.sprint=null;
      for(const z of mobs){
        z.path=[];z.routeIn=0;
        if(z.phase==='warn'||z.phase==='rush'){
          z.phaseFor('recover',1000);z.received=z.damage=0;z.target=null;
        }
      }
      return;
    }
    if((id==='impact'||id==='firstStrike'||id==='cast')&&state.kills>before.kills){
      const z=mobs.shift();
      if(z){z.body=state.search.bodies.at(-1);z.phaseFor('fall',620);scene.fallen.push(z);}
      return;
    }
    if(!underAttack()){scene.mobs=[];return;}
    if(!mobs.length||!before?.threat||before.zone!==state.zone||before.search.inside!==state.search.inside||id==='switchRoom'){
      scene.fallen=[];scene.mobs=Pursuit.group(state);
    }
  }
  const recoverEnergy=E.staminaTimer();
  let previousTime=0;
  function chase(t){
    const dt=Math.max(0,Math.min(40,t-previousTime));previousTime=t;
    if(t<scene.stopUntil||!running()||scene.paused||document.hidden||state.dead)return;
    if(!reading&&recoverEnergy(state,dt)){
      renderVitals(state);
      if(underAttack())liveButtons();
      else if(context)renderPanel(true);
      if(state.energy%5===0)save();
    }
    if(scene.fallen?.length)scene.fallen=scene.fallen.filter(z=>(z.time+=dt)<z.duration);
    const group=scene.mobs;
    if(!underAttack()||!group?.length){
      E.L.tick(state,dt);updateSkills();
      return;
    }
    const a=scene.actor;
    const {kind,z,slot}=Pursuit.advance(group,state,dt,a,scene.passable.bind(scene),scene.plan.bind(scene),E.liveMove(state)?.range);
    updateSkills();
    if(kind==='escaped'){
      act('lostContact',true);toast('已甩开追兵');return;
    }
    if(kind==='warn')sound('warn');
    if(kind==='hit'||kind==='firstStrike'){
      const previousKills=state.kills;
      const before=state;
      if(slot)[group[0],group[slot]]=[group[slot],group[0]];
      act(kind==='hit'?'impact':'firstStrike',true,{slot,distance:Math.hypot(a.x-z.x,a.y-z.y),point:{x:z.x,y:z.y,face:z.face}});
      if(before===state){
        if(slot)[group[0],group[slot]]=[group[slot],group[0]];
        return;
      }
      if(state.dead||scene.mobs!==group)return;
      const effect=state.lastClash;
      if(effect.absorbed)scene.shield={at:t,amount:effect.absorbed};
      if(effect.broken)toast(effect.broken.map(k=>D.items[k][0]).join('、')+'已破损，回宿舍维修');
      z.damage=effect.damage;z.received=effect.received;
      a.dir=z.x<a.x?'left':'right';
      const finish=state.kills>previousKills;
      const h=scene.counter={at:t,face:z.face,damage:z.damage,x:z.x,y:z.y,weapon:state.equipped?state.weapon:'',
        heavy:!!(effect.stun||finish||effect.knockback),ax:a.x,ay:a.y-23,cx:z.damage?z.x:a.x,cy:(z.damage?z.y:a.y)-28,finish,reduced};
      z.contact=h;scene.stopUntil=t+Impact.profile(h).stop;
      const material=['push','unarmed'].includes(effect.id)?'fist':h.weapon;
      if(z.damage)sound(finish?'finish':h.heavy||effect.id==='technique'?'heavy':'hit',material,before.threat);
      if(z.phase==='recover')z.recoilFrom(a,scene.passable.bind(scene),effect);
      if(kind==='firstStrike'&&state.threat)toast(state.notice);
    }
    if(!underAttack())return;
    const attacker=group.find(v=>v.phase==='warn'||v.phase==='rush');
    const {cool,immune,lost}=state.hunt;
    const frozen=group.find(z=>z.frozen);
    const mode=state.hunt.wind?'无伤 '+(Math.ceil(state.hunt.wind/100)/10).toFixed(1)+'s':
      immune?'闪避中':attacker?attacker.variant.skill+'！':frozen?'冻结 '+(Math.ceil((frozen.duration-frozen.time)/100)/10).toFixed(1)+'s':lost?'甩开中 '+Math.floor(100*lost/H.escape)+'%':
      group.every(v=>v.phase==='recover')?'喘息中':group.every(v=>v.delay>0)?'发现你了':'正在追你';
    const v=(attacker||group[0]).variant;
    const who=attacker&&attacker!==group[0]?v.name+' · ':'';
    const hint=who+v.skill+' · '+v.hint+(v.drain?'　体力 −'+v.drain:'')+(v.noise?'　噪音 +'+v.noise:'');
    if($('enemySkill').textContent!==locale.text(hint))$('enemySkill').textContent=hint;
    if($('warning').textContent!==locale.text(mode))$('warning').textContent=mode;
    $('alarm').classList.toggle('urgent',!!attacker);
    $('clockBar').style.transform='scaleX('+(attacker?Math.max(0,1-attacker.time/attacker.duration):lost/H.escape)+')';
    const button=$('alarm').querySelector('[data-action=dodge]');
    const label=cool?'闪避 '+(Math.ceil(cool/100)/10).toFixed(1)+'s':state.energy<H.cost(state)?'体力不足':'闪避';
    if(button.dataset.label!==label){
      button.dataset.label=label;button.disabled=!!H.reason(state);
      button.textContent=label;
    }
  }
  // Persist elapsed cooldowns when leaving active play, without writing on each frame.
  function saveTimers(){if(!trial&&!$('game').hidden&&state===saved)save();}
  window.addEventListener('pagehide',saveTimers);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)saveTimers();});
  if(native)window.saveBeforeQuit=()=>{scene.paused=true;saveTimers();};
  function menu(){
    saveTimers();
    const buttons=[{label:trial?'退出试玩':'主菜单',run:title},{label:'设置',run:settings}];
    if(!trial)buttons.unshift({label:'存档 / 读档',run:()=>slotMenu('play')});
    if(!trial&&!state.power&&!state.threat&&!state.encounter&&!state.combat&&!reading)
      buttons.push({label:'觉醒金手指',run:()=>{
        scene.paused=true;
        Awakening.open(id=>{scene.paused=false;act('bind',true,id);},menu);
      }});
    buttons.push({label:'继续',primary:true});
    openModal(trial?'独立试玩　/　不保存':'存档 0'+(bank.active+1)+'　/　停步或行动后自动存档','<h2>'+here().name+'</h2><p>第 '+state.day+' 天　'+clock(state.hour)+'　'+(trial?esc(state.name):'<span translate="no">'+esc(state.name)+'</span>')+'</p>',buttons);
  }
  function showDeath(){
    clearTimeout(deathTimer);
    scene.deathStart=performance.now();scene.keys={};scene.path=[];
    const d=state.death, cause=d?E.CAUSES[d.cause]:['生存结束','旧记录没有留下死因。'];
    $('death').hidden=false;
    $('death').innerHTML='<h1>'+cause[0]+'</h1><p>第 '+state.day+' 天　'+clock(state.hour)+'　 /　'+here().name+'　　 '+(d?d.before+' HP → 0 HP':'')+'</p><article hidden><small>最后的伤势　 /　 按时间排列</small><p>'+cause[1]+'</p>'+state.wounds.slice(0,3).reverse().map(w=>'<p>第 '+w.day+' 天 '+clock(w.hour)+'　'+E.AREAS[w.zone].name+'　'+(w.recovery?'补给 +'+w.recovery+'　':w.enemy?(E.I.profiles[w.variant]?.name||E.ENEMIES[w.enemy].name)+' · ':'')+({bite:'扑咬',claw:'抓伤',ambush:'回程遇袭',breach:'门挡失守',hunger:'饥饿',thirst:'缺水',fatigue:'体力透支',glass:'玻璃割伤',search:'搜房受伤',rubble:'坠物砸伤',watch:'值守负伤'})[w.cause]+'　'+w.before+' → '+w.after+' HP</p>').join('')+'<button id="replay">重看最后一刻</button><button data-back>主菜单</button><button id="again" class="primary">新的一局</button></article>';
    $('replay').onclick=showDeath;$('again').onclick=createMenu;
    sound('death');
    deathTimer=setTimeout(()=>{$('death').querySelector('article').hidden=false;},2160);
  }
  function ui(id){
    if(!running()||state.dead)return;
    if(id==='menu'){menu();return;}
    if(id==='gift'){if(state.power)powerMenu();else gift();return;}
    if(id==='bag'){bag('bag');return;}
    if(['build','shop'].includes(id)&&state.zone==='dorm'){bag(id);return;}
    if(state.combat||state.encounter){toast('先处理眼前的遭遇');return;}
    if(id==='interact'){if(context){hidePanel();return;}const p=nearest();if(p?.d<=53)interact(p);else toast('附近没有可交互的物品');}
    if(id==='labels')$('marks').classList.toggle('names');
    if(id==='map'){
      if(state.search.inside){toast('离开房间后可使用城区地图');return;}
      map();
    }
    if(id==='home'&&state.zone!=='dorm')act(state.search.inside?'leaveRoom':'return');
    if(id==='pause'&&underAttack()){act('dodge');return;}
    if(id==='sprint'){sprint();return;}
    if(id==='pause'){context='pause';scene.path=[];reading=false;lastAction='';render();}
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(b.hasAttribute('data-back'))title();
    if(b.hasAttribute('data-close')||b.id==='foldTicket'){
      if(state.encounter){reading=false;render();}else hidePanel();
    }
    if(d.field){
      if(d.field==='traits'){
        if(choice.traits.includes(d.id))choice.traits=choice.traits.filter(x=>x!==d.id);
        else if(choice.traits.length<2)choice.traits.push(d.id);else toast('先取消一个性格');
      }else choice[d.field]=d.id;
      setup();sound();
    }
    if(d.skill!==undefined&&running()){
      if(underAttack())useSlot(+d.skill);
      else bag('books',+d.skill);
    }
    if(d.action)act(d.action);
    if(d.spot)interact(spots().find(p=>p.id===d.spot));
    if(d.ui)ui(d.ui);
    if(d.route){closeModal();act('chooseRoute',true,d.route);}
    if(d.to)travel(d.to);
  });
  $('scene').onclick=e=>{
    const r=$('scene').getBoundingClientRect();
    const tx=(e.clientX-r.left)*640/r.width,ty=(e.clientY-r.top)*400/r.height;
    if(!running()||state.dead||state.encounter||state.combat)return;
    // Action panels hide the interaction buttons. Keep exposed furniture clickable.
    const hits=spots().filter(p=>C.distance(p.rect,tx,ty)===0);
    const target=hits.find(p=>p.id.startsWith('cache'))||hits[0];
    if(target){interact(target);return;}
    if(context){hidePanel();return;}
    if(!scene.passable(tx,ty))return;
    if(state.posture!=='standing'){state=E.apply(state,'standUp').state;save();render();}
    scene.keys={};scene.go(tx,ty);
  };
  const move=['w','a','s','d','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'];
  document.addEventListener('keydown',e=>{
    if(pendingKey)return captureKey(e);
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    const raw=K.physical(e);
    if(raw===' '){
      if(e.target.matches?.('input,textarea,[contenteditable=true]'))return;
      // Suppress browser activation of the last focused button, including the fishing modal.
      e.preventDefault();
      if(!e.repeat&&running()&&underAttack())act('dodge');
      return;
    }
    if(!$('rummage').hidden){e.preventDefault();if(!e.repeat)Rummage.key(K.translate(bindings,raw,'s'));return;}
    const k=running()?K.translate(bindings,raw,underAttack()?'c':'p'):raw;
    if(!$('draft').hidden){
      if(k==='Escape'||/^[123]$/.test(k)){e.preventDefault();if(!e.repeat)Awakening.key(k);}
      return;
    }
    if(!$('modal').hidden&&((k===bindings.bag&&$('modalContent').querySelector('.shelfTabs'))||(k===bindings.map&&$('modalContent').querySelector('.atlas')))){
      e.preventDefault();if(!e.repeat)closeModal();return;
    }
    if(!$('modal').hidden&&k===bindings.reel&&$('reel')){
      e.preventDefault();if(!e.repeat)$('reel').click();return;
    }
    if(!$('modal').hidden&&/^[1-9]$/.test(k)&&!e.repeat)$('modalContent').querySelectorAll('[data-cast]')[+k-1]?.click();
    if(k==='Escape'){
      if(e.repeat)return;
      if(!$('modal').hidden)closeModal();
      else if(!$('creation').hidden)title();
      else if(running()&&!state.dead){if(context&&!state.combat&&!state.encounter)hidePanel();else menu();}
      return;
    }
    if(!$('modal').hidden)return;
    if(!$('creation').hidden&&e.target!==$('nameInput')&&/^[123]$/.test(k)){
      e.preventDefault();if(!e.repeat)selectPower(powerHands[handIndex][Number(k)-1]);return;
    }
    if(!$('title').hidden){
      const options=[...$('intro nav').querySelectorAll('button:not([hidden])')];
      if(['ArrowUp','ArrowDown','w','s'].includes(k)){
        e.preventDefault();options[(options.indexOf(document.activeElement)+(['w','ArrowUp'].includes(k)?-1:1)+options.length)%options.length].focus();sound();
      }
      return;
    }
    if(!running()||state.dead)return;
    if(raw==='Tab')e.preventDefault();
    if(move.includes(k)){
      e.preventDefault();if(state.combat||state.encounter)return;
      if(context)hidePanel();
      if(state.posture!=='standing'){state=E.apply(state,'standUp').state;save();render();}
      scene.keys[k]=true;return;
    }
    if(e.repeat)return;
    if(k==='Shift'){e.preventDefault();sprint();return;}
    if(underAttack()&&['z','x','v','t'].includes(k)){
      e.preventDefault();useSlot(['z','x','v','t'].indexOf(k));return;
    }
    if(underAttack()&&(k==='q'||k==='h')){
      const skill=E.liveSkills(state).find(a=>a.key===k);
      if(skill){e.preventDefault();act(skill.id);}
      return;
    }
    if(underAttack()&&(k===' '||k==='f')){
      e.preventDefault();act(k===' '?'dodge':'engage');return;
    }
    const shortcut={g:'gift',e:'interact',Tab:'labels',m:'map',b:'bag',c:'build',p:'shop',r:'home'}[k];
    if(shortcut){e.preventDefault();ui(shortcut);}
    if(/^[1-9]$/.test(k)&&context)$('actions').querySelectorAll('[data-action]')[Number(k)-1]?.click();
  });
  document.addEventListener('keyup',e=>{delete scene.keys[K.translate(bindings,K.physical(e),'p')];});
  window.addEventListener('blur',()=>{scene.keys={};if(running()&&underAttack())menu();else saveTimers();});
  title();if(bank.current.warning)toast(bank.current.warning);requestAnimationFrame(frame);
})();
