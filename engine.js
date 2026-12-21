/* 余烬宿舍 — original deterministic survival rules. No third-party runtime. */
(function (root) {
  'use strict';
  const D=typeof module!=='undefined'&&module.exports?require('./district.js'):root.District;
  const L=typeof module!=='undefined'&&module.exports?require('./life.js'):root.Life;
  const G=D.G;
  const weaponStats=s=>G.stats(WEAPONS[s.weapon],s);
  const S=typeof module!=='undefined'&&module.exports?require('./search.js'):root.Search;
  const Trail=typeof module!=='undefined'&&module.exports?require('./trail.js'):root.Trail;
  const I=typeof module!=='undefined'&&module.exports?require('./infected.js'):root.Infected;
  const H=typeof module!=='undefined'&&module.exports?require('./hunt.js'):root.Hunt;
  const F=typeof module!=='undefined'&&module.exports?require('./floors.js'):root.Floors;
  const TRAITS = { calm: '冷静', impulsive: '冲动', selfish: '利己', helpful: '互助' };
  const ROUTES = { solo: '独自行动', students: '学生自救会', security: '残留保安' };
  const CHARACTERS = {
    engineer: { name: '工科生', detail: '圆框眼镜、绿色工装与工具挎包', perk: '修理体力只耗 2；加固武器只需 1 零件' },
    athlete: { name: '校队生', detail: '高个、橙色球衣、护膝与运动鞋', perk: '推开敌人只耗 4 体力，并造成 6 点伤害' },
    medic: { name: '护理生', detail: '短发、米白开衫、红色急救腰包', perk: '包扎恢复 44 健康；战斗中可快速包扎' },
    scout: { name: '摄影社学生', detail: '兜帽、长马尾、相机与斜挎包', perk: '绕行只耗 2 体力；撤离近身敌人不受伤' }
  };
  const WEAPONS = {
    axe:{name:'消防斧',tag:'劈砍 / 爆发',damage:31,heavy:49,reach:1,energy:12,noise:21,wear:6,block:5,tech:'断筋重劈',techDamage:45,techEnergy:15,techNoise:24,techWear:8,knockback:0,stun:0,description:'重劈爆发高，适合快速结束战斗。'},
    hammer:{name:'破拆锤',tag:'重击 / 震慑',damage:27,heavy:48,reach:1,energy:11,noise:26,wear:4,block:9,tech:'震地',techDamage:28,techEnergy:13,techNoise:32,techWear:7,knockback:2,stun:1,description:'护住身前，一锤将敌人震退并击晕。'},
    fork:{name:'三股鱼叉',tag:'长柄 / 穿刺',damage:17,heavy:31,reach:2,energy:6,noise:8,wear:4,block:4,tech:'回马叉',techDamage:26,techEnergy:11,techNoise:10,techWear:6,knockback:2,stun:0,description:'隔两步抢先出手，消耗较低。'},
    pipe: { name: '床架钢管', tag: '钝击 / 撬门', damage: 22, heavy: 38, reach: 1, energy: 8, noise: 14, wear: 4, block: 8, tech: '横扫逼退', techDamage: 16, techEnergy: 12, techNoise: 22, techWear: 6, knockback: 2, stun: 1, description: '握持稳定，能挡住大半冲击。横扫把敌人推远，撬门声却很大。' },
    knife: { name: '缠柄利器', tag: '切割 / 安静', damage: 18, heavy: 28, reach: 1, energy: 5, noise: 4, wear: 3, block: 3, tech: '贴身连刺', techDamage: 34, techEnergy: 10, techNoise: 8, techWear: 7, knockback: 0, stun: 0, description: '轻快省力，连刺可绕过护具。必须近身，格挡能力很弱。' },
    bat: { name: '训练球棒', tag: '钝击 / 击倒', damage: 26, heavy: 44, reach: 1, energy: 10, noise: 18, wear: 5, block: 6, tech: '蓄力击倒', techDamage: 34, techEnergy: 15, techNoise: 26, techWear: 8, knockback: 0, stun: 1, description: '宽阔的挥击与沉重的击倒。体力和耐久消耗都较高。' },
    spear: { name: '拖把短矛', tag: '长柄 / 控距', damage: 20, heavy: 32, reach: 2, energy: 9, noise: 10, wear: 4, block: 5, tech: '撑杆推刺', techDamage: 18, techEnergy: 12, techNoise: 15, techWear: 6, knockback: 3, stun: 0, description: '用拖把杆固定的尖头，可隔两步突刺。撑杆推刺能拉开距离。' }
  };
  const ENEMIES = {
    elite:{name:'精英感染者',hp:112,damage:18,armor:5,speed:2,rank:'精英'},
    boss:{name:'首领感染者',hp:175,damage:23,armor:7,speed:2,rank:'首领'},
    walker: { name: '蹒跚感染者', hp: 62, damage: 12, armor: 0, speed: 1, detail: '破损校服、歪斜肩膀；行动迟缓，抬起双臂时会猛扑。' },
    runner: { name: '护具感染者', hp: 80, damage: 15, armor: 4, speed: 2, detail: '残破运动服、护肩与低伏的身体；移动快，护具抵消 4 点伤害。' }
  };
  const intent = c => c.turn % 3 === 1 ? 'lunge' : c.turn % 3 === 2 ? 'recover' : 'claw';
  const intentText = c => ({ claw: '逼近 / 抓挠', lunge: '蓄势猛扑 · 伤害 +6', recover: '失衡喘息 · 不反击' })[intent(c)];
  const clamp = (n, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));
  const AREAS = {
    dorm: { name:'404 宿舍', links:['hall'] },
    hall: { name:'四楼西廊', links:['dorm','stairs'] },
    stairs: { name:'西侧楼梯间', links:['hall','roof','yard'], object:'值班室抽屉', loot:{scrap:2}, story:'一串旧钥匙和两枚完好的螺母。墙上的疏散图还看得清。' },
    roof: { name:'天台花园', links:['stairs'], object:'蓄水架', loot:{water:3}, story:'花架下藏着三瓶密封的矿泉水。远处，广播塔上闪了一下红灯。' },
    yard: { name:'银杏庭院', links:['stairs','clinic','canteen','library'], object:'长椅上的书包', loot:{food:1,water:1}, story:'书包里有一包牛奶饼干和水。夹层里，返乡车票已经过期。' },
    clinic: { name:'校医室', links:['yard','library'], object:'护理柜', loot:{medicine:3}, story:'白纱布压在登记表上。最后一次接诊记录停在周一凌晨。' },
    canteen: { name:'第二食堂', links:['yard','library'], object:'留餐台', loot:{food:4,water:1}, enemy:'walker', story:'保温箱早就凉了。你找到四包压缩饼干和一瓶水。' },
    library: { name:'旧图书馆', links:['yard','clinic','canteen'], object:'读者寄存柜', loot:{scrap:2,food:1}, enemy:'runner', story:'寄存柜没上锁，里面有两枚零件和一包苏打饼。' }
  };
  D.expand(AREAS);
  const CAUSES = {
    bite:['被丧尸咬死','扑击时被咬住肩膀，没能挣脱。'],
    claw:['被丧尸抓伤致死','近身时被抓伤，伤势过重。'],
    ambush:['撤离时遭丧尸袭击','搜房声引来了追兵，在回程被扑倒。'],
    breach:['宿舍失守','午夜门挡被撞开，闯入的丧尸将你扑倒。'],
    hunger:['饥饿致死','午夜时饱食度降至 0%。'],
    thirst:['脱水致死','午夜时口渴度达到 100%。'],
    fatigue:['体力透支','体力已经耗尽，继续行动时倒下了。'],
    glass:['碎玻璃割伤','绕行时被玻璃割伤，失血过多。'],
    search:['搜房受伤','进入房间时被破损的窗框划伤。'],
    rubble:['坠物砸伤','翻动倒塌的书架时被落下的木板砸中。'],
    watch:['值守负伤','值守时西侧挡板倒塌，没能撑到换班。']
  };
  const area = s => s.zone || (s.location === 'dorm' ? 'dorm' : 'hall');
  const enemyKey = s => F.inside(s)||(area(s)==='hall'?s.room:area(s));
  // Each hand includes a stockpiling ability. The unused half forms the redraw.
  const POWERS = {
    vault: { name:'隔空收仓', color:'#f6bd77', tag:'空间囤货', relic:'一把能打开整座校园的柜门钥匙。', detail:'预览各区尚未拿走的物资，每天选一地隔空翻找。取出的物品直达 404，当天可重复进入同一地点。' },
    clone: { name:'万物复刻', color:'#81e2e5', tag:'物资翻倍', relic:'一张永远印着两联的食堂小票。', detail:'每天复刻一种现有物资。基础补给最多增加 5 件，食材、熟食和工坊材料最多增加 2 件。在宿舍优先复刻柜内样品。' },
    farm: { name:'随身农场', color:'#b6e689', tag:'自给自足', relic:'窗台的麦穗，在掌心里又长了一茬。', detail:'每日领口粮、饮水和菜种各 2，最多积攒 3 天。每块田用 1 颗菜种，自带雨水。天台温棚生长时间减半。' },
    gate: { name:'任意门', color:'#c2acff', tag:'空间穿梭', relic:'宿舍门牌上，浮现出第二个地址。', detail:'每天直达一个区域，落点可能有感染者。当天额外开启一次返程门，可从外区带着背包直接回 404，免去伏击。' },
    rewind: { name:'末日回档', color:'#f79892', tag:'濒死重生', relic:'停在八点的旧表，秒针开始倒转。', detail:'首次死亡自动回溯 1 个游戏小时，位置、物资和剧情一起回退。历史不足时撤销致命行动，原地救回。每局一次。' },
    hush: { name:'气息消隐', color:'#82dcb9', tag:'隐身搜刮', relic:'镜子里，雨从你的轮廓中穿过。', detail:'立即清空噪音、甩掉追兵。午夜前快搜不增加噪音，感染者无法察觉你。每天一次。' }
  };
  const stock = { food:'食物',water:'饮水',scrap:'零件',medicine:'绷带' };
  function draft(random = Math.random) {
    const shuffle = list => {
      for (let i=list.length-1;i>0;i--) {
        const j=Math.floor(random()*(i+1));
        [list[i],list[j]]=[list[j],list[i]];
      }
      return list;
    };
    const [a,b,c]=shuffle(['vault','clone','farm']), [d,e,f]=shuffle(['gate','rewind','hush']);
    return shuffle([shuffle([a,b,d]),shuffle([c,e,f])]);
  }
  function anchor(s) {
    const {power,...snapshot}=s;
    return JSON.parse(JSON.stringify(snapshot));
  }
  // Each turn leaves at most two non-recursive snapshots, stored inside this slot.
  // A long action can span both timestamps. Advance only passive clock effects,
  // never grant rewards for an action that would not have finished yet.
  function rewindHistory(before,now){
    const from=L.time(before),history=before.power.history||[],points=[];
    for(const time of [now-1,now-.5]){
      if(time<=8)continue;
      if(time<from){
        const prior=history.find(v=>L.time(v)===time);
        if(prior)points.push(prior);
      }else{
        const point=anchor(before);
        if(time>from){
          try{cost(point,time-from,0);finish(point);}
          catch(err){if(err===fatal)continue;throw err;}
        }
        points.push(point);
      }
    }
    return points;
  }
  const rewindPoint=s=>s.power?.history?.find(v=>L.time(v)===L.time(s)-1);
  function revive(before,dead){
    const now=L.time(dead);
    const point=rewindHistory(before,now).find(v=>L.time(v)===now-1);
    const back=point?anchor(point):anchor(before);
    if(!point){
      back.hp=Math.max(50,back.hp);
      back.energy=Math.max(30,back.energy);
    }
    back.power={id:'rewind',day:back.day};
    back.threat=null;back.combat=null;H.reset(back);
    const place=F.rooms[F.inside(back)]?.name||AREAS[back.zone].name;
    const when=String(Math.floor(back.hour)).padStart(2,'0')+(back.hour%1?':30':':00');
    note(back,CAUSES[dead.death.cause][0]+' · '+(point?'回档 1 小时':'历史不足，撤销致命行动，原地救回')+
      ' · 第 '+back.day+' 天 '+when+'　'+place+'。旧表碎了。','info');
    return {state:back,ok:true,reborn:true,rewind:{day:dead.day,hour:dead.hour,cause:dead.death.cause,full:!!point}};
  }
  function bindPower(s,id) {
    s.power={id,day:0};
    if(id==='rewind')s.power.refuge=s.zone;
    note(s,'觉醒 · '+POWERS[id].name+'。','good');
  }
  const cloaked=s=>s.power?.id==='hush' && s.power.day===s.day;
  const crops={greens:[4,3],herb:[6,2],rice:[8,3]};
  function plots(s){
    return (s.power.crops||[null,null,null]).map((bed,i)=>{
      if(!bed)return {i};
      const {kind,ready}=bed,[duration,n]=crops[kind];
      return {i,kind,n,duration,left:Math.max(0,ready-L.time(s))};
    });
  }
  function farmChoices(s,add){
    const p=s.power,beds=plots(s),open=beds.find(b=>!b.kind),days=Math.min(3,s.day-p.day);
    if(days)add('pick','领取露水和粮食 · 各 '+2*days+'　菜种入柜 +'+2*days);
    const ripe=beds.filter(b=>b.left===0);
    for(const {i,kind,n} of ripe){
      const dest=s.zone==='dorm'||!D.fits(s,{[kind]:n})?'储物柜':'背包';
      add('reap'+i,'收获 '+(i+1)+' 号田 · '+D.text({[kind]:n})+' → '+dest);
    }
    if(open&&D.total(s,'seed'))for(const [k,[duration,n]] of Object.entries(crops)){
      add('grow_'+k,'播种 '+D.items[k][0]+' · '+duration+' 小时收 '+n+' 份');
    }
    if(ripe.length)return ripe.length+' 块田可收获';
    if(days)return days+' 天补给待领';
    const next=Math.min(...beds.filter(b=>b.kind).map(b=>b.left));
    return Number.isFinite(next)?'下次收获 · '+next+' 小时':D.total(s,'seed')?'空田可播种':'午夜补给刷新';
  }
  function cultivate(s,value){
    const p=s.power,home=s.zone==='dorm',beds=p.crops??=[null,null,null];
    if(value==='pick'){
      const n=2*Math.min(3,s.day-p.day);
      D.add(home?s:s.bag,{food:n,water:n});D.add(s,{seed:n});p.day=s.day;
      return (home?'柜内':'背包')+'口粮和饮水各 +'+n+'，柜内菜种 +'+n;
    }
    if(value.startsWith('grow_')){
      const kind=value.slice(5),i=beds.indexOf(null);
      const payment=D.plan(s,{seed:1},{},!home);
      D.spend(s,payment);
      beds[i]={kind,ready:L.time(s)+crops[kind][0]};
      return payment.source+' → '+(i+1)+' 号田 · '+D.items[kind][0]+' 已播种';
    }
    const i=Number(value.slice(4)),{kind,n}=plots(s)[i],out={[kind]:n};
    const cabinet=home||!D.fits(s,out);
    D.add(cabinet?s:s.bag,out);beds[i]=null;
    return D.text(out)+' 已收入'+(cabinet?'储物柜':'背包');
  }
  const samples=D.keys.filter(k=>!D.weapons.includes(k)&&!D.G.slots.includes(k));
  const cloneStore=(s,k)=>s.zone==='dorm'&&s[k]?s:s.bag;
  const copies=(s,k)=>Math.min(Object.hasOwn(stock,k)?5:2,cloneStore(s,k)[k]||0);
  const vaultHints=(s,z)=>[...new Set(S.catalog[z].flatMap((_,i)=>Trail.contents(s,z,i)))].slice(0,3).map(k=>D.items[k][0]);
  function ability(s) {
    const p=s.power, options=[];
    if(!p)return null;
    if(F.inside(s)&&!['hush','farm','clone','rewind'].includes(p.id))return {status:'出门后可用',options:[]};
    const add=(value,label)=>options.push({value,label});
    const room=s.zone==='dorm';
    let status='今日可用', blocked=s.dead||s.combat||s.encounter;
    if (p.id==='rewind') {
      status=p.day?'重生已消耗':rewindPoint(s)?'濒死回溯 1 小时':'历史积累中 · 原地救回';
      if(!p.day&&!s.threat&&!F.inside(s))add('mark','设为免巡逻区 · '+AREAS[s.zone].name);
    } else if(p.id==='vault'&&s.threat)status='脱险后可搜寻';
    else if(p.id==='vault'&&p.day===s.day&&p.remote){
      status=AREAS[p.remote].name+' · 继续翻找';
      add(p.remote,status);
    } else if(p.id==='farm')status=farmChoices(s,add);
    else if(p.id==='gate'&&p.day===s.day&&p.ticket&&!room){
      status='返程门已开启';add('back','穿过返程门 · 直达 404');
    } else if (p.day===s.day) status=cloaked(s)?'隐身 · 快搜无声':'已使用 · 午夜恢复';
    else if(p.id==='vault'){
      for(const [zone,place] of Object.entries(AREAS))
        if(place.loot&&!s.taken.includes(zone))add(zone,place.name+'　'+(3-S.count(s,zone))+' 处可搜 · '+vaultHints(s,zone).join(' / '));
      if(!options.length)for(const [key,name] of Object.entries(stock))add(key,'打捞'+name+' +1');
    } else if(p.id==='clone'){
      for(const k of samples){
        const source=cloneStore(s,k),n=copies(s,k);
        if(n)add(k,(source===s?'柜内 ':'背包 ')+D.items[k][0]+'　'+source[k]+' → '+(source[k]+n));
      }
      if(!options.length)status='背包或库存里需要样品';
    } else if(p.id==='gate'){
      for(const [zone,place] of Object.entries(AREAS))
        if(zone!=='dorm'&&zone!==s.zone)add(zone,place.name+(place.loot&&!s.taken.includes(zone)?'　可搜寻':''));
    } else add('hide','隐身至午夜');
    return {status,options:blocked?[]:options};
  }
  function activate(s,value) {
    const choice=ability(s)?.options.find(o=>o.value===value);
    if(!choice)return false;
    const p=s.power, room=s.zone==='dorm';
    if(p.id==='farm'){
      note(s,'随身农场 · '+cultivate(s,value),'good');return true;
    }
    if(p.id==='gate'&&value==='back'){
      delete p.ticket;arriveHome(s);return true;
    }
    if(p.id==='rewind')p.refuge=s.zone;
    else {
      if(p.id==='vault'){
        if(Object.hasOwn(stock,value)){s[value]++;delete p.remote;}
        else p.remote=value;
      }
      if(p.id==='clone')cloneStore(s,value)[value]+=copies(s,value);
      if(p.id==='gate'){
        p.ticket=true;
        if(room)depart(s);
        s.zone=value;
        if(!s.visited.includes(value))s.visited.push(value);
        setThreat(s);
      }
      if(p.id==='hush'){s.noise=0;s.threat=null;H.reset(s);delete s.search.guard;}
      p.day=s.day;
    }
    const result=p.id==='gate'?'抵达'+AREAS[value].name+(s.threat?'，有感染者！':'。'):choice.label;
    note(s,POWERS[p.id].name+' · '+result,'good');
    return true;
  }
  function arriveHome(s,portal=true,fleeing=false,carried=false,escapeDamage=0,ambush=0){
    H.reset(s); s.threat = null; s.location = s.zone = 'dorm';
    const added=D.keys.some(k=>(s.bag[k]||0)>(s.base.loadout?.[k]||0));
    delete s.base.loadout;
    if (added) { s.returns++; s.info++; s.counted = true; s.contacted = true; }
    s.noise = 0;
    if(portal)note(s,'返程门在身后合上。你带着背包回到了 404。','good');
    else note(s, fleeing ? '你退回 404，关上房门，背包里的东西都在。' + (escapeDamage ? '撤离时被抓伤，健康 −'+escapeDamage+'。' : '这次没有被追上。') : carried ? `你回到 404，物资仍在背包里。${ambush ? '破门声引来的游荡者堵住归路，健康再 −'+ambush+'。' : '没有东西跟过来。'}熟悉的床、书桌和窗帘，让你稍微放松了一点。` : '你回到了宿舍。门轻轻合上，房间里的东西仍在原处。', 'good');
    if (s.breakfast?.found && !s.breakfast.home && s.hp > 0) {
      s.breakfast.home = true;
      note(s, (s.breakfast.told ? '林默终于摊开旧账本。好几个星期，404 的早餐钱都记在周禾名下。“他说，等咱们有钱再还。”' : '隔着门缝，你看见林默把私藏的半包饼干挂上了 403 的门把。柜里的公粮一包没动。') + '一张新单子从隔板缝里滑出来。借用人是林默，借的是“明天半小时”。', 'voucher');
    }
  }
  function depart(s) {
    s.location='corridor';s.posture='standing';s.trips++;
    s.room=['403','402'].find(r=>!s.searchedRooms.includes(r))||'403';
    s.looted=s.searchedRooms.includes(s.room);s.peeked=false;s.noise=0;
    s.base.loadout={...s.bag};
    if(s.returns>0&&s.rested&&s.repaired)s.cycle=true;
  }
  // A cleared patrol stays down until the next day. A room has its own patrol.
  function patrolKey(s){return F.inside(s)||s.zone;}
  function spawnSafe(s){
    return s.zone==='dorm'||cloaked(s)||(s.power?.id==='rewind'&&s.power.refuge===s.zone&&!F.inside(s));
  }
  // Only enemies stay in the room. Lose sight progress, queued attacks and player buffs.
  function alerts(s,noise=S.fastNoise(s)){
    return !spawnSafe(s)&&noise>=60&&!s.clearedRooms.includes(enemyKey(s));
  }
  function parkPatrol(s){
    const room=F.inside(s);
    if(!room||!s.threat)return;
    const hunt={...H.fresh(),lead:s.hunt.lead,wings:s.hunt.wings};
    const duel=s.duel?{...s.duel,ready:false}:null;
    if(duel)delete duel.queued;
    (s.search.patrols??={})[room]={type:s.threat,hunt,duel};
  }
  function setThreat(s,visiting=true) {
    const z=area(s),interior=F.inside(s),key=patrolKey(s),l=s.life;
    const fixed=interior?null:z==='hall'?(s.room==='403'?'walker':'runner'):AREAS[z].enemy;
    if(l.cycle!==s.day){l.cycle=s.day;l.rolls={};}
    const clear=s.clearedRooms.includes(enemyKey(s));
    const starter=z==='hall'&&!interior&&!clear&&s.trips<=2;
    if(spawnSafe(s))s.threat=null;
    else if(interior&&s.search.patrols?.[key]){
      const g=s.search.patrols[key];
      delete s.search.patrols[key];
      H.reset(s);
      s.threat=g.type;s.hunt=g.hunt;
      if(g.duel)s.duel=g.duel;
      return;
    }
    else if(starter||!visiting||s.day===1&&s.trips<=1&&!s.kills){
      s.threat=clear?null:fixed||null;
    }else{
      if(!Object.hasOwn(l.rolls,key)){
        const high=['garage','metro','lab','tower'].includes(z);
        const chance=interior?.29:fixed?.74:.44;
        const roll=Math.random();
        const boss=high?.13:.045;
        l.rolls[key]=roll>=chance?null:roll<boss?'boss':roll<boss+.11?'elite':fixed||'walker';
      }
      s.threat=l.rolls[key];
      if(s.threat&&!interior)s.clearedRooms=s.clearedRooms.filter(k=>k!==enemyKey(s));
    }
    H.begin(s,ENEMIES);
  }
  function cast(s,i,point){
    const id=s.life.bar[i];
    if(!Number.isInteger(i)||!s.threat||s.combat||s.encounter||!id)return '当前无法施放';
    const {value,energy,reason,name,cd}=L.move(s,id);
    if(reason)return reason;
    s.life.cooldowns[id]=cd;
    s.energy-=energy;
    const c=s.duel??={hp:ENEMIES[s.threat].hp,turn:0,ready:false};
    const effect=s.lastClash={damage:0,received:0,skill:id};
    if(id==='wind')s.hunt.wind=s.hunt.immune=value*1000;
    else if(id==='breath')s.energy=clamp(s.energy+value);
    else if(id==='aid')s.hp=clamp(s.hp+value);
    else {
      if(id==='rage')s.hp-=8;
      if(id==='frost')effect.stun=1;
      if(id==='blood')s.hp=clamp(s.hp+Math.floor(Math.min(c.hp,value)/2));
      if(id==='wave')effect.splash=s.hunt.wings.map(wing=>{
        const damage=Math.min(wing.hp-1,value);wing.hp-=damage;return damage;
      });
      effect.damage=Math.min(value,c.hp);c.hp-=effect.damage;
      if(!c.hp){victory(s,point);return '';}
    }
    note(s,name+' · '+value,'good');return '';
  }
  function create(options = {}) {
    const traits = [...new Set(options.traits || ['calm', 'helpful'])].filter(t => TRAITS[t]);
    if (traits.length !== 2) throw new Error('请选择两个性格标签');
    const s = {
      life:L.fresh(),appearance:{...options.appearance},hunt:H.fresh(),search:S.fresh(),base:D.fresh(),zone: 'dorm', visited: ['dorm'], taken: [], wounds: [], death: null,
      version: 3, name: String(options.name || '林晚').trim().slice(0, 12) || '林晚',
      look: options.look === 'fierce' ? 'fierce' : 'student', traits,
      weapon: Object.hasOwn(WEAPONS, options.weapon) ? options.weapon : 'pipe',
      character: Object.hasOwn(CHARACTERS, options.character) ? options.character : 'engineer',
      upgraded: false, threat: null, combat: null, clearedRooms: [], kills: 0, combatEvent: 0, lastCombat: null,
      day: 1, hour: 8, nights: 0, hp: 100, energy: 85, satiety:85, thirst:15, door: 35, noise: 0,
      food: 3, water: 4, scrap: 3, medicine: 1, durability: 100, equipped: false,
      counted: false, fortified: false, observed: false, talked: false, support: 0,
      info: 0, location: 'dorm', trips: 0, returns: 0, looted: false, peeked: false,
      posture: 'standing', contacted: false, searchedRooms: [], room: '403',
      // Only a new game gets the cabinet event. Missing in older saves by design.
      breakfast: { ticket: 'hidden', told: false, found: 0, redeemed: false, home: false },
      bag: { food: 0, water: 0, scrap: 0, medicine: 0 }, encounter: false,
      route: null, routeSteps: 0, switches: 0, late: false, debt: 0,
      rested: false, repaired: false, cycle: false, stash: false, dead: false,
      completed: false, notice: '雨水敲着窗玻璃，手机没有信号。林默蜷在床角，门外偶尔传来脚步声。你坐起身，熟悉的宿舍仍在眼前。',
      log: [{ day: 1, hour: 8, text: '停电后的第一天。404 宿舍，仍然安全。', kind: 'story' }]
    };
    if(Object.hasOwn(POWERS,options.power)){
      D.add(s,{rice:1,greens:1,coffee:1,wood:1,cloth:1,can:1});
      bindPower(s,options.power);
    }
    return s;
  }
  const has = (s, t) => s.traits.includes(t);
  function roomFood(s, rush = false, ticket = s.breakfast?.ticket) {
    const advance = s.room === '403' && ticket === 'torn';
    return (s.room === '403' ? 3 : 2) + Number(rush) - Number(advance);
  }
  function validBreakfast(s) {
    const b = s.breakfast;
    if (b === undefined) return true;
    if (!b || !['hidden', 'open', 'closed', 'torn', 'sealed'].includes(b.ticket) ||
        ['told', 'redeemed', 'home'].some(k => typeof b[k] !== 'boolean')) return false;
    if (b.ticket === 'hidden' ? b.told : !s.counted) return false;
    if (!s.searchedRooms.includes('403')) return b.found === 0 && !b.home && !b.redeemed;
    if (!['torn', 'sealed'].includes(b.ticket) ||
        !(b.ticket === 'torn' ? [2, 3] : [3, 4]).includes(b.found)) return false;
    if (b.redeemed && (b.ticket !== 'sealed' || s.encounter)) return false;
    return b.home ? !s.encounter : s.location === 'corridor';
  }
  function note(s, text, kind = 'story') {
    s.notice = text;
    s.log.unshift({ day: s.day, hour: s.hour, text, kind });
    s.log = s.log.slice(0, 70);
  }
  function needsAfter(s,hours){
    return {satiety:Math.max(0,s.satiety-hours*2),thirst:Math.min(100,s.thirst+hours*4)};
  }
  function restBlock(s){
    return [s.satiety<50?'饱食不足 50%':'',s.thirst>50?'口渴超过 50%':''].filter(Boolean).join('、');
  }
  // Elapsed time belongs to active play, never to the in-game calendar or to a save.
  function staminaTimer(){
    let elapsed=0;
    return (s,ms)=>{
      if(!s||s.dead||s.hp<=0||s.combat||s.encounter||s.energy>=100||restBlock(s)){
        elapsed=0;return false;
      }
      if(!Number.isFinite(ms)||ms<=0)return false;
      elapsed+=ms;
      if(elapsed<1000)return false;
      s.energy=clamp(s.energy+Math.floor(elapsed/1000)*(1+D.effect(s,'regen')));
      elapsed=s.energy===100?0:elapsed%1000;
      return true;
    };
  }
  function cost(s, hours = 0.5, energy = 4) {
    s.hp = clamp(s.hp);
    s.energy = clamp(s.energy - energy);
    let remaining = hours;
    while (remaining > 0 && s.hp > 0) {
      const step = Math.min(remaining, 24 - s.hour);
      D.digest(s,step);
      s.hour += step; remaining -= step;
      Object.assign(s,needsAfter(s,step));
      if (s.hour >= 24) {
        s.hour = 0; s.day++; s.nights++;delete s.search.patrols;D.dawn(s);S.dawn(s);
        const lack=s.satiety===0||s.thirst===100;
        if(!s.satiety)hurt(s,25,'hunger');
        if(s.thirst===100)hurt(s,25,'thirst');
        const recovery = lack ? 0 : Math.min(5,100 - s.hp);
        s.hp += recovery;
        const impact = doorImpact(s,s.nights-1);
        s.door -= impact; s.noise = 0;
        const breached = s.door <= 0;
        let breachNotice = '门挡被撞开，你负伤把它重新顶住。';
        if (breached) {
          s.door = 5;
          if (s.location === 'dorm') hurt(s, 70, 'breach', null, recovery);
          else {
            const lost = breachLoss(s);
            if (lost) s[lost]--;
            breachNotice = '宿舍失守，林默负伤。' + (lost ? '损失 1 个零件。' : '没有多余零件。')
              + (s.support ? '协助 −1。' : '暂时无人协助。') + '门防只剩 5。';
            s.support = Math.max(0,s.support-1);
          }
        }
        note(s, `午夜。${lack ? '饥饿或脱水导致健康下降。' : ''}门外的撞击消耗 ${impact} 门防。${breached ? breachNotice : '撞击声终于停了。'}`, lack || breached ? 'danger' : 'story');
      }
    }
    if (energy > 0 && s.energy === 0) hurt(s, 10, 'fatigue');
  }
  const fatal = Symbol('fatal');
  function hurt(s, amount, cause, enemy = null, recovery = 0) {
    if (!amount) return;
    const before = s.hp;
    s.hp = clamp(before - amount);
    const hit = { cause, enemy, recovery, zone: area(s), day:s.day, hour:s.hour, before, after:s.hp, amount };
    if(enemy)hit.variant=I.profile(s).key;
    s.wounds = [hit, ...(s.wounds || [])].slice(0, 5);
    if (!s.hp) {
      s.death = hit; s.dead = true;
      note(s, AREAS[hit.zone].name + ' · ' + CAUSES[cause][0] + '。' + CAUSES[cause][1], 'danger');
      throw fatal; // Stop this turn before any later healing, rewards or transfer home.
    }
  }
  function wear(s, amount) { s.durability = clamp(s.durability - amount,0,G.grade(s).max); }
  function finish(s) {
    for (const key of ['hp', 'energy', 'door', 'noise']) s[key] = clamp(s[key]);
    for (const key of ['food', 'water', 'scrap', 'medicine']) s[key] = Math.max(0, s[key]);
    if (s.completed && s.cycle) s.milestone = true;
  }
  function entryCost(s, route) {
    if (route === 'solo') return { food: 0, water: 0, scrap: 0 };
    const late = s.route !== null || s.late;
    if (route === 'students') return { food: (s.look === 'student' ? 1 : 2) + (s.stash ? 1 : 0) + (late ? 1 : 0), water: s.look === 'fierce' ? 1 : 0, scrap: 0 };
    return { food: 1 + (late ? 1 : 0), water: s.look === 'fierce' ? 1 : 0, scrap: 1 };
  }
  const afford = (s, c) => Object.entries(c).every(([key, n]) => s[key] >= n);
  function pay(s, c) { for (const key in c) s[key] -= c[key]; }
// Both saved turn encounters and live encounters use these move costs and effects.
  function moveStats(s,id) {
    const w=weaponStats(s), enemy=ENEMIES[s.threat];
    const move={id,damage:0,energy:0,noise:0,wear:0,knockback:0,stun:0,heal:0};
    if(id==='fieldHeal') return {...move,heal:24};
    if(id==='push') return {...move,damage:s.character==='athlete'?6:0,energy:s.character==='athlete'?4:8,knockback:3,stun:1};
    if(id==='unarmed') return {...move,energy:4,damage:(s.character==='athlete'?19:14)-enemy.armor};
    const tech=id==='technique',heavy=id==='heavy';
    const armor=(tech&&s.weapon==='knife')||(id==='strike'&&s.mod==='silent')?0:enemy.armor;
    return {...move,
      damage:Math.max(1,(tech?w.techDamage:heavy?w.heavy:w.damage)+D.effect(s,'attack')-armor),
      energy:tech?w.techEnergy:w.energy+(heavy?6:0)-(heavy&&s.mod==='slug'?2:0),
      noise:s.mod==='silent'?0:tech?w.techNoise:w.noise+(heavy?8:0),
      wear:tech?w.techWear:w.wear+(heavy?4:0),
      knockback:tech?w.knockback:id==='strike'&&s.mod==='hook'?2:0,stun:tech?w.stun:0};
  }
  function unavailable(s,m) {
    if(m.heal) return s.character!=='medic'?'仅护理生可用':
      !s.bag.medicine&&!s.medicine?'没有绷带':s.hp>=100?'没有伤口':'';
    if(m.wear&&!s.equipped)return '未装备工具';
    if(m.wear>s.durability)return '耐久不足';
    return m.energy>s.energy?'体力不足':'';
  }
  function perform(s,c,m) {
    if(m.heal){
      if(s.bag.medicine)s.bag.medicine--;else s.medicine--;
      s.hp=clamp(s.hp+m.heal);
    }
    s.energy=clamp(s.energy-m.energy);wear(s,m.wear);s.noise=clamp(s.noise+m.noise);
    c.hp=Math.max(0,c.hp-m.damage);
    if(m.knockback&&c.distance)c.distance=Math.max(c.distance,m.knockback);
  }
  function victory(s,point) {
    const {name,key}=I.profile(s);
    s.kills++;
    D.advanceContract(s,'clear');
    if(['elite','boss'].includes(s.threat))D.advanceContract(s,'elite');
    if(s.threat==='boss')D.advanceContract(s,'boss');
    S.drop(s,key,point,D);
    if(H.promote(s)){
      note(s,name+'倒下了，还有 '+H.count(s)+' 只。','good');
      return;
    }
    if(!s.clearedRooms.includes(enemyKey(s)))s.clearedRooms.push(enemyKey(s));
    if(s.life.cycle!==s.day){s.life.cycle=s.day;s.life.rolls={};}
    s.life.rolls[patrolKey(s)]=null;
    H.reset(s);
    s.combat=null;s.threat=null;delete s.duel;
    note(s,name+'倒下了。可以翻找它的随身物品。','good');
  }
  function combatActions(s) {
    const c=s.combat,w=weaponStats(s);
    const action=(id,label)=>{
      const m=moveStats(s,id);
      const range=id==='push'?1:w.reach;
      const detail=m.heal?'健康 +24 · 绷带 −1': '伤害 '+m.damage+' · 体力 −'+m.energy+
        (m.wear?' · 噪音 +'+m.noise+' · 耐久 −'+m.wear:' · 推开并使其失衡');
      return {id,label,group:'combat',detail,disabled:!m.heal&&c.distance>range?'距离 '+c.distance+' 步，射程 '+range+' 步':unavailable(s,m)};
    };
    return [
      action('strike','普通攻击'),action('heavy','全力一击'),action('technique',w.tech),
      {id:'advance',label:'谨慎靠近',detail:'缩短 1 步 · 体力 −2',group:'combat',disabled:c.distance<=1?'已经贴近':s.energy<2?'体力不足':''},
      {id:'guard',label:'防守并喘息',detail:'体力 +9 · 减伤 '+(s.durability?w.block:0),group:'combat'},
      action('push','推开并后撤'),
      ...(s.character==='medic'?[action('fieldHeal','快速包扎')]:[]),
      {id:'flee',label:'撤回 404',detail:c.distance===1&&s.character!=='scout'?'健康 −'+Math.max(0,8-G.defense(s,false))+' · 保留背包':'保留背包，安全撤离',group:'combat'}
    ];
  }
  function resolveCombat(s,id) {
    const c=s.combat,w=weaponStats(s),enemy=ENEMIES[c.enemy];
    let received=0,message='',m={damage:0};
    if(id==='advance'){c.distance--;s.energy-=2;message='你向前挪了一步。';}
    else if(id==='guard'){s.energy=clamp(s.energy+9);message='你稳住呼吸。';}
    else{
      m=moveStats(s,id);perform(s,c,m);
      message=m.heal?'你压住伤口，健康 +24。':id==='push'?'你把它推开了。':w.name+'命中，造成 '+m.damage+' 点伤害。';
    }
    s.combatEvent++;s.lastCombat={id,damage:m.damage,received:0,enemy:c.enemy,distance:c.distance};
    if(!c.hp){victory(s,{x:205+75*c.distance,y:252});return;}
    if(m.stun)message+='它失去平衡，这回合无法反击。';
    else if (intent(c) === 'recover') message += '它正在喘息，没有反击。';
    else {
      if (c.distance > 1) { c.distance = Math.max(1, c.distance - enemy.speed); message += '它逼近到 ' + c.distance + ' 步。'; }
      else {
        received = Math.max(0, enemy.damage + (intent(c) === 'lunge' ? 6 : 0) + (s.noise >= 60 ? 4 : 0) - (id === 'guard' && s.durability > 0 ? w.block : 0));
        const bite = intent(c) === 'lunge'; received=G.absorb(s,received,bite,s.lastCombat); I.onHit(s,received); hurt(s, received, bite ? 'bite' : 'claw', c.enemy); message += (bite ? '扑咬造成 ' : '抓挠造成 ') + received + ' 点伤害。';
      }
    }
    c.turn++; s.lastCombat.received = received;
    note(s, message + (s.noise >= 60 ? '响动让它更加狂躁。' : ''), received ? 'danger' : 'story');
  }
function liveMove(s) {
    if(!s.duel?.ready||s.duel.spent)return null;
    const id=s.duel.queued||(WEAPONS[s.weapon].reach===2?'strike':null);
    if(!id)return null;
    const m=moveStats(s,id);
    if(unavailable(s,m))return null;
    return {...m,range:id==='push'?63:weaponStats(s).range};
  }
  function firstStrike(s,m,point) {
    const c=s.duel;
    perform(s,c,m);
    c.spent=true;delete c.queued;
    s.lastClash={...m,received:0};
    if(!c.hp){victory(s,point);return;}
    const name=m.id==='push'?'校队推开':m.id==='strike'?'长柄先手':WEAPONS[s.weapon].tech;
    note(s,name+'命中，伤害 '+m.damage+(m.stun?'，对方失衡。':'。'),'good');
  }
  // Enemy attack lands first unless the player interrupted it at range.
  function clash(s,point) {
    const enemy=ENEMIES[s.threat],w=weaponStats(s);
    const c=s.duel??={hp:enemy.hp,turn:0,ready:false};
    const bite=c.turn++%2===0;
    const strike=moveStats(s,'strike'),armed=!unavailable(s,strike);
    const block=c.ready?(armed?8+w.block:6):0;
    const raw=Math.max(0,enemy.damage+(bite?4:0)+(s.noise>=60?4:0)-block);
    s.lastClash={damage:0,bite};
    const received=s.lastClash.received=G.absorb(s,raw,bite,s.lastClash);
    I.onHit(s,received);
    hurt(s,received,bite?'bite':'claw',s.threat);
    if(c.ready){
      const m=armed?strike:moveStats(s,'unarmed');
      perform(s,c,m);s.lastClash.damage=m.damage;s.lastClash.id=m.id;
      if(m.knockback)s.lastClash.knockback=m.knockback;
    }
    delete c.spent;delete c.healed;
    if(!c.hp){victory(s,point);return;}
    note(s,I.profile(s).name+(bite?'扑咬':'抓伤')+' · 健康 −'+received+(c.ready?'，反击造成 '+s.lastClash.damage+' 点伤害。':'。'),'danger');
  }
  function liveSkills(s) {
    if(!s.threat||s.combat||s.encounter||s.dead)return [];
    const c=s.duel;
    const skill=(id,label,key)=>{
      const heal=id==='fieldHeal';
      const reason=unavailable(s,moveStats(s,id));
      const disabled=heal?(c?.healed?'本轮已包扎':reason):
        (c?.spent?'下一次交锋后可用':c?.queued?'已准备出招':reason);
      return {id,label,key,group:'pursuit',disabled};
    };
    const list=[];
    if(s.equipped)list.push(skill('technique',WEAPONS[s.weapon].tech,'q'));
    if(s.character==='athlete')list.push(skill('push','推开',s.equipped?'h':'q'));
    if(s.character==='medic')list.push(skill('fieldHeal','快速包扎','h'));
    return list;
  }
  const doorImpact=(s,nights)=>Math.max(5,Math.max(8,(nights===0?32:26)-s.support*5)-(s.base.built.includes('frame')?12:0));
  const breachLoss=s=>s.scrap>0?'scrap':null;
  function forecast(s) {
    const outside=s.location==='corridor';
    const bonus=D.bonus(s),food=s.food+bonus.food+s.bag.food,water=s.water+bonus.water+s.bag.water;
    const impact=doorImpact(s,s.nights);
    const {satiety,thirst}=needsAfter(s,24-s.hour);
    const lack=Number(!satiety)+Number(thirst===100), breach=s.door<=impact;
    const hp=clamp(clamp(s.hp+(lack?-25*lack:5))-(breach&&!outside?70:0));
    const loss=breach&&outside?breachLoss(s):null;
    return {food,water,impact,breach,hp,loss};
  }
  function supplies(items) {
    const names = {food:'食物',water:'水',medicine:'绷带',scrap:'零件'};
    return Object.entries(items).map(([key,n]) => (names[key]||D.items[key][0]) + ' +' + n).join('，');
  }
  function restGain(s,id){
    const amount={sleep:30,rest:30,breathe:16,readBook:10,watchRain:3,bench:25,lookout:12,
      wait:s.posture==='lying'?8:s.posture==='sitting'?5:2}[id];
    return !restBlock(s)?Math.min(100-s.energy,amount||0):0;
  }
  function actions(s, context = 'all') {
    if (s.dead) return [];

    if (s.combat) return combatActions(s);
    const a = [], b = s.breakfast;
    const recovery=id=>restBlock(s)?restBlock(s)+'，体力 +0':'体力 +'+restGain(s,id);
    const add = (id, label, detail, group, disabled = '', danger = false, trait = '') => {
      if (context === 'all' || context === group || s.encounter) a.push({ id, label, detail, group, disabled, danger, trait });
    };
    L.actions(s,add,D);
    if(!s.encounter&&(s.zone==='dorm'||s.search.inside&&!s.threat))
      add('breathe','原地休息','30 分钟 · '+recovery('breathe'),'pause');
    if(s.search.inside){
      add('leaveRoom','离开房间','回到外区','door');
      if(!s.threat)return a;
    }
    if (s.encounter) {
      if (s.room === '403' && b?.found && b.ticket === 'sealed' && !b.redeemed)
        add('presentTicket', '向周禾出示整张凭单', '西侧情报 +1 · 不交水，不增加噪音', 'encounter', '', false, '整票');
      if (s.look === 'fierce') add('intimidate', '压低声音，逼他让路', '凶相：保住全部物资；噪音 +8', 'encounter', '', false, '外貌 · 凶相');
      else add('negotiate', '递出学生证，谈一笔交换', '学生气：交出 1 瓶水，换来西侧情报', 'encounter', s.bag.water < 1 ? '背包里没有水' : '', false, '外貌 · 学生气');
      if (has(s, 'helpful')) add('helpStranger', '分一份食物，互相照应', '食物 −1；健康 +6，情报 +1', 'encounter', s.bag.food < 1 ? '没有食物可分享' : '', false, '互助');
      if (has(s, 'selfish')) add('hideLoot', '藏起战利品，假装一无所获', '多留 2 份食物；被自救会记下，入伙配额 +1', 'encounter', '', false, '利己');
      add('backAway', '绕开他，沿墙撤离', '健康 −8，体力 −8；保住战利品', 'encounter');
      return a;
    }
    if (s.location === 'corridor') {
      const zone = area(s), place = AREAS[zone];
      for (const dest of place.links) if (dest !== 'dorm') {
        add(dest === 'stairs' ? 'stairs' : 'go_' + dest, '前往' + AREAS[dest].name, '30 分钟 · 可自由往返', dest);
      }
      if (!s.threat && s.bag.medicine && s.hp < 100) add('bandage', '使用背包绷带', '健康 +32 · 绷带 −1', 'pause');
      if (!s.threat && s.bag.food) add('snack', '吃掉随身口粮', '饱食 +35% · 体力 +25 · 背包食物 −1', 'pause');
      add('breathe', '靠墙休息', '30 分钟 · '+recovery('breathe'), 'pause');
      if (zone !== 'hall') {
        const activity=D.activity(s);
        if(activity){
          if(zone==='pier')add('manual','海边抛竿','每竿 1 小时 · 体力 −6 · 鲜鱼 2–4 条','activity',activity.reason);
          else{
            add('site',activity.name,'1 小时 · 体力 −6　'+D.text(activity.need)+' → '+D.text(activity.gain),'activity',activity.reason);
            if(D.circuits.includes(zone))add('manual','调试终端','点亮指示灯，额外获得一份物资','activity',activity.reason);
          }
        }
        if (zone === 'roof') add('lookout', '眺望校园', '30 分钟 · '+recovery('lookout')+'，辨认附近建筑', 'object');
        if (zone === 'yard') add('bench', '坐下听雨', '1 小时 · '+recovery('bench'), 'object');
        if (zone === 'clinic') add('treat', '使用病床休养', '1 小时 · 恢复 20 健康，一次', 'object', s.taken.includes('bed') ? '床铺已被雨水打湿' : '');
        if (zone === 'library' && !s.threat) add('salvage', '翻动倾倒的书架', '木板摇摇欲坠 · 受伤 18，零件 +3', 'object', s.taken.includes('shelf') ? '已搬空' : '', true);
        if (zone === 'canteen' && !s.threat) add('meal', '在窗旁用餐', '消耗背包食物 1 · 饱食 +45% · 体力 +40，健康 +8', 'object', !s.bag.food ? '背包里没有食物' : '');
      }
      if (s.threat) {
        if(context==='all'||context==='pursuit')a.push(...liveSkills(s));
        add('dodge','闪避','短暂无伤 · 体力 −'+H.cost(s),'pursuit',H.reason(s));
        if (!s.duel?.ready) add('engage','迎战','接住扑击后连续反击，随时可闪避','pursuit');
        if (s.equipped && s.durability > 0&&!s.hunt.wings.length) add('fight', '迎向' + ENEMIES[s.threat].name, '进入回合战斗；从 3 步外开始，随时可以撤回宿舍', 'room');
        add('sneakPast', '借掩体绕开感染者', '避开这次战斗 · 体力 −' + (s.character === 'scout' ? 2 : 6) + '；下次出门仍可能遇见它', 'room', s.energy <= (s.character === 'scout' ? 2 : 6) ? '体力不足' : '');
      }
      add('wait', '在原地等半小时', '时间 +30 分钟 · 体力 −2' + (s.energy<=2?'，透支健康 −10':''), 'pause', '', s.energy<=2);
      if (zone === 'hall') {
      const other = s.room === '403' ? '402' : '403';
      add('switchRoom', '走到 ' + other + ' 门前', '切换目标 · 保留背包', 'other');
      if(s.search.rooms[s.room]&&!s.threat&&S.count(s,s.room)<3)add('reenter','继续翻找 '+s.room,'门已经打开 · 保留上次进度','room');
      if (!s.looted && !s.peeked && has(s, 'calm')) add('peek', '先听门后的动静', '预判风险；本次搜索受伤减少，+30 分钟', 'room', '', false, '冷静');
      if (!s.looted && !s.searchedRooms.includes(s.room)) {
        const broken = !s.equipped ? '空手时可走连廊，绕开感染者再搜房' : s.durability <= 0 ? '工具已损坏，先回宿舍修理' : '';
        if (!s.threat) add('careful', '从连廊进入', '不需工具 · 无损伤 · 2 小时，可搜食物 +' + roomFood(s) + ' / 水 +2', 'room');
        const loot = rush => `可搜食物 +${roomFood(s, rush)} / 水 +2 / 零件 +2${s.room === '403' && b?.ticket === 'torn' ? '（已扣预领）' : ''} · `;
        if (s.weapon === 'pipe') add('pry', '用钢管撬开房门', loot(false) + '高噪音、耐久 −35', 'room', broken);
        else if (s.weapon === 'knife') add('quiet', '割开纱窗，从侧窗进入', loot(false) + '低噪音、耐久 −25', 'room', broken);
        if (!['pipe','knife'].includes(s.weapon)) add('forceEntry', '用工具拨开侧窗挡板', loot(false) + '噪音 +24、耐久 −20', 'room', broken);
        if (has(s, 'impulsive')) add('rushLoot', '抢在脚步声之前冲进去', loot(true) + '健康 −24，耐久 −40', 'room', broken, true, '冲动');
      }
      }
      const carried = Object.values(s.bag).some(n => n > 0);
      const ambush = s.threat && s.noise >= 45;
      add('return', carried ? '带上战利品，返回 404' : '回到 404 宿舍', ambush ? '追兵已靠近，撤离会受伤 '+Math.max(0,12-G.defense(s,false))+'。也可先绕开感染者。' : '30 分钟 · 保留随身背包', 'door', '', !!ambush);
      return a;
    }
    if (s.posture !== 'standing') add('standUp', s.posture === 'lying' ? '掀开被子，起床' : s.posture === 'sitting' ? '放下书，站起来' : '离开窗边', '随时起身，回到房间里活动', s.posture === 'lying' ? 'bed' : s.posture === 'sitting' ? 'chair' : 'window');
    if (s.posture !== 'lying') add('lieDown', '上床躺下', '钻进被窝；保持躺着，直到你起身', 'bed');
    if (s.posture !== 'sitting') add('sitDown', '拉开椅子坐下', '在自己的书桌前坐一会', 'chair');
    const waitLabel = s.posture === 'lying' ? '躺着等半小时' : s.posture === 'sitting' ? '坐着等半小时' : s.posture === 'window' ? '在窗边等半小时' : '静静待半小时';
    add('wait', waitLabel, '时间 +30 分钟 · '+recovery('wait'), s.posture === 'lying' ? 'bed' : s.posture === 'sitting' ? 'chair' : s.posture === 'window' ? 'window' : 'pause');
    add('readBook', '翻一会儿桌上的书', '坐着看书 1 小时 · '+recovery('readBook'), 'chair');
    add('watchRain', '靠在窗边看雨', '时间 +30 分钟 · '+recovery('watchRain'), 'window');
    add('chat', '和林默随便聊聊', '不谈计划，只聊聊从前；+30 分钟', 'roommate');
    if(Trail.step(s)===3){
      add('echoDoor','三短一长 · 接他们上楼','协助 +1，门防 +20（上限 100）','radio');
      add('echoRoad','广播西梯路线 · 引他们出楼','柜内饮水 +2，绷带 +2','radio');
    }
    add('listenRadio', '收听校园频道', '耗时 30 分钟，接收附近的联络信号', 'radio');
    if (b && !s.searchedRooms.includes('403')) {
      if (b.ticket === 'hidden') add('awaken','唤醒预领明天','看清这份口粮的来源，不消耗时间','gift');
      if (b.ticket === 'open') {
        add('tearTicket', '撕票预领', '现在食物 +1，搜 403 时少 1 份', 'cabinet');
        add('sealTicket', '封存整张票', '保留 403 的口粮，遇见失主时可出示', 'cabinet');
        add('closeCabinet', '先关上柜门', '不耗时，搜 403 前都能再来', 'cabinet');
      } else if (b.ticket === 'closed') add('reopen', '再看那张领用单', '夹在隔板缝里，仍然可以取出', 'cabinet');
      if (b.ticket !== 'hidden' && !b.told)
        add('showLin', b.ticket === 'torn' ? '给林默看半张票' : '给林默看凭单', '问问背面的名字，不占聊天或分享机会', context === 'cabinet' ? 'cabinet' : 'roommate');
    }
    add('eat', '拆一包食物慢慢吃', '食物 −1 · 饱食 +35% · 体力 +18、健康 +3', 'cabinet', !s.counted ? '储物柜还没有清点' : s.food < 1 ? '没有食物了' : '');
    if (!s.counted || b?.ticket === 'hidden') add('inventory', '清点储物柜', '看看柜子里还剩多少食物、饮水和日用品', 'cabinet');
    if (!s.equipped) add('equip', '拿上' + WEAPONS[s.weapon].name, '第一件工具；+30 分钟', 'workbench');
    if (!s.fortified) add('fortify', '把书桌抵在门后', '门防 +50；零件 −1，耗时 1 小时', 'door', !s.counted ? '先清点储物柜' : D.total(s,'scrap') < 1 ? '需要 1 个零件' : '');
    if (s.fortified && s.door < 80) add('mendDoor', '补牢松动的门挡', '门防 +30；零件 −1', 'door', D.total(s,'scrap') < 1 ? '需要 1 个零件' : '');
    if (!s.observed) add('observe', '从门缝观察走廊', '情报 +1；确认脚步声与侧窗位置', 'window');
    if (!s.talked) {
      add('talk', '问问室友林默的情况', '情报 +1，获得值守帮助；+30 分钟', 'roommate');
      if (has(s, 'helpful')) add('share', '和林默分一份食物', '食物 −1；协助 +2、绷带 +1、情报 +2', 'roommate', !s.counted ? '先清点储物柜' : s.food < 1 ? '需要 1 份食物' : '', false, '互助');
    }
    if (s.equipped && s.durability < G.grade(s).max) add('repair', '修理手中的工具', '耐久恢复至 '+G.grade(s).max+'；零件 −1，体力 −' + (s.character === 'engineer' ? 2 : 5) + '，耗时 1 小时', 'workbench', D.total(s,'scrap') < 1 ? '需要 1 个零件' : '');
    if (s.equipped) for (const [key, w] of Object.entries(WEAPONS)) {
      if (key !== s.weapon) add('craft_' + key, '改制成' + w.name, '拆下当前工具，消耗 2 零件；新工具为普通品质，原改造清除，耗时 1 小时', 'workbench', D.total(s,'scrap') < 2 ? '需要 2 个零件' : '');
    }
    if (s.equipped && !s.upgraded) add('upgrade', '加固手中武器的接头', '全部攻击伤害 +4；零件 −' + (s.character === 'engineer' ? 1 : 2) + '，耗时 1 小时', 'workbench', D.total(s,'scrap') < (s.character === 'engineer' ? 1 : 2) ? '零件不足' : '');
    if (s.hp < 100) add('heal', '清洗伤口并包扎', '健康 +' + (s.character === 'medic' ? 44 : 32) + '；绷带 −1', 'bed', s.medicine < 1 ? '没有绷带' : '');
    add('rest','靠床休整','健康 +16 / '+recovery('rest')+' · 耗时 2 小时','bed');
    const duration=s.hour<8?8-s.hour:32-s.hour, waking=needsAfter(s,duration);
    const warning=s.hour>=8&&forecast(s).hp<s.hp?' · 午夜预计健康 '+forecast(s).hp:'';
    add('sleep','躺下睡到早上八点',`睡眠 ${duration} 小时 · ${recovery('sleep')}。醒来饱食 ${waking.satiety}% / 口渴 ${waking.thirst}%${warning}`,'bed','',true);
    add('depart', '推门去走廊', '30 分钟 · 可以空手出门、绕行或直接返回', 'door');
    if (s.contacted) {
      if (s.route === null) add('routes', '查看幸存者频道', '独行、学生自救会、残留保安', 'radio');
      else {
        if (s.routeSteps === 0) {
          if (s.route === 'solo') add('soloStep', '独自守住西侧缺口', '所有补给归自己；门防 −20，体力 −20', 'radio', '', true);
          if (s.route === 'students') {
            add('studentStep', '交配额，参加物资分配', '食物 −1；值守庇护 +15 门防，分配不公损失 1 水', 'radio', s.food < 1 ? '每日配额需要 1 份食物' : '');
            if (has(s, 'helpful')) add('mediate', '公开配额，调解争执', '食物 −1；保住饮水，额外获得 1 卷绷带', 'radio', s.food < 1 ? '每日配额需要 1 份食物' : '', false, '互助');
          }
          if (s.route === 'security') add('securityStep', '交配额，轮值西门', '水 −1 / 零件 −1；门防 +25，工具耐久 −15', 'radio', s.water < 1 || s.scrap < 1 ? '需要 1 瓶水和 1 个零件' : '');
        }
        add('routes', '切换频道', s.route === 'solo' ? '晚加入需额外交物资，并进入观察期' : '退出损失 1 食物和 10 门防，并被记下一笔', 'radio');
      }
    }
    return a;
  }
  function apply(state, id, payload) {
    const s = JSON.parse(JSON.stringify(state));
    try {
      const result=resolve(state,s,id,payload);
      if(result.ok&&state.power?.id==='rewind'&&!state.power.day&&L.time(s)>L.time(state)){
        s.power.history=rewindHistory(state,L.time(s));
      }
      if(result.ok&&(s.zone!==state.zone||F.inside(s)!==F.inside(state)))delete s.position;
      if(result.ok&&s.search.inside&&state.search.inside!==s.search.inside)setThreat(s);
      if(result.ok&&cloaked(state)&&s.day!==state.day&&s.location==='corridor'&&!s.search.inside){
        setThreat(s,false);
        if(s.threat)note(s,'午夜，隐身消散了。附近的感染者闻到了你的气息。','danger');
      }
      return result;
    }
    catch (error) {
      if (error !== fatal) throw error;
      if(s.power?.id==='rewind'&&!s.power.day)return revive(state,s);
      finish(s);
      return { state:s, ok:true };
    }
  }
  function shelter(s){
    if(s.threat)s.search.guard={type:s.threat,duel:s.duel||null,hunt:s.hunt,room:s.room};
    s.threat=null;H.reset(s);
  }
  function outside(s){
    const g=s.search.guard;
    s.search.inside='';s.threat=null;H.reset(s);
    if(!g)return;
    delete s.search.guard;
    if(cloaked(s))return;
    s.threat=g.type;s.hunt=g.hunt;
    if(g.duel)s.duel=g.duel;
    if(s.zone==='hall'){s.room=g.room;s.looted=s.searchedRooms.includes(s.room);}
  }
  function resolve(state, s, id, payload) {
    if (s.dead) return { state, ok: false, reason: '本次生存已结束' };
    if(id==='sprint'){
      const reason=L.sprintReason(s);
      if(reason)return {state,ok:false,reason};
      s.energy-=L.sprint.energy;s.life.sprintMs=L.sprint.cd;
      return {state:s,ok:true};
    }
    if(id==='cast'||id==='fuse'||id==='bindSkill'){
      const reason=id==='cast'?cast(s,payload?.slot,payload?.point):L.bind(s,payload,id==='fuse');
      return reason?{state,ok:false,reason}:{state:s,ok:true};
    }
    if(id==='storage'&&s.zone==='dorm'&&!s.encounter&&!s.combat){
      s.counted=true;
      return {state:s,ok:true};
    }
    if(['inspectBox','unseal','uncover','pick','stow','retrieve'].includes(id)){
      const unopened=id==='unseal'&&Number.isInteger(payload?.box)&&!s.search.boxes[(s.search.inside||s.zone)+'_'+payload.box]?.steps.some(Boolean);
      const reason=S.handle(s,id,payload,D,cost);
      if(reason)return {state,ok:false,reason};
      if(['inspectBox','uncover','pick'].includes(id))Trail.find(s,payload);
      if(id==='inspectBox')return {state:s,ok:true};
      if(unopened&&payload.fast===true&&!payload.remote&&!S.room(s.search.inside)&&s.zone!=='dorm'&&
          alerts(s,s.noise)){
        s.threat=AREAS[s.zone].enemy||(I.profile(s).speed>=110?'runner':'walker');
        H.begin(s,ENEMIES);
        note(s,'响动引来了'+I.profile(s).name+'！','danger');
      }
      finish(s);return {state:s,ok:true};
    }
    if(id==='lostContact'&&s.threat&&!s.combat&&!s.encounter&&s.hunt.lost>=H.escape){
      parkPatrol(s);s.threat=null;H.reset(s);return {state:s,ok:true};
    }
    if(id==='enterRoom'){
      if(s.combat||s.encounter||typeof payload!=='string'||F.rooms[payload]?.parent!==s.zone||
          s.search.inside===payload||s.search.inside&&s.zone==='hall')return {state,ok:false,reason:'这里没有这扇门'};
      if(!s.search.inside)shelter(s);else parkPatrol(s);
      if(s.zone==='hall'){
        s.room=payload;s.looted=s.searchedRooms.includes(payload);
        if(!s.looted)return resolve(state,s,'careful');
        if(!s.search.rooms[payload]){
          // Already-looted pre-0.9 rooms have no remaining supplies.
          s.search.rooms[payload]=roomFood(s);
          for(let i=0;i<3;i++)s.search.boxes[payload+'_'+i]={steps:[3,3],day:0};
          if(payload==='403')s.search.met=true;
        }
      }
      s.search.inside=payload;
      return {state:s,ok:true};
    }
    if(s.search.inside&&id==='leaveRoom'){
      const room=s.search.inside;
      parkPatrol(s);outside(s);
      if(room==='403'&&!s.search.met){
        s.search.met=true;s.encounter=true;
        const torn=s.breakfast?.ticket==='torn';
        note(s,s.breakfast?.found?(torn?'箱子里空了一格，底下压着另一半票根。':'箱盖上也写着“404”。')+'楼梯间响起拖行声。“我叫周禾。你是 404 的？”'+(torn?'他瞥见断口，合上了簿子。“另一半呢？”':''):'一个陌生学生挡住了归路。','choice');
      }
      return {state:s,ok:true};
    }
    if(s.search.inside&&!['breathe','power','dress','order','use','recycle','lockItem','armor','equipLoot','dodge','engage','firstStrike','impact','push','technique','fieldHeal'].includes(id))
      return {state,ok:false,reason:'先离开房间'};
    if(['site','trade','dress','order','service','recycle','lockItem','armor','equipLoot','depositAll','pack','unpack','buy','epilogue','use','make'].includes(id)){
      const reason=D.handle(s,id,payload,{cost,note});
      if(reason)return {state,ok:false,reason};
      finish(s);return {state:s,ok:true};
    }
    if(id==='manual')return {state,ok:false,reason:'请在场景中操作'};
    if (id==='power') return activate(s,payload)?{state:s,ok:true}:{state,ok:false,reason:'此刻无法发动这项能力'};
    if (id==='bind'&&!s.power&&!s.combat&&!s.encounter&&!s.threat&&Object.hasOwn(POWERS,payload)) {
      bindPower(s,payload);return {state:s,ok:true};
    }
    if (id === 'chooseRoute') {
      if (s.location !== 'dorm' || !s.contacted || !ROUTES[payload]) return { state, ok: false, reason: '还没听到校园频道里的联系方式' };
      if (s.route === payload) return { state, ok: false, reason: '你已经在这条路线上' };
      const fee = entryCost(s, payload);
      const exitFood = s.route && s.route !== 'solo' ? 1 : 0;
      if (!afford(s, { ...fee, food: fee.food + exitFood })) return { state, ok: false, reason: '补给不足，暂时无法承担入伙或退出代价' };
      if (s.route) {
        s.switches++;
        s.late = true;
        if (s.route !== 'solo') { s.food--; s.door -= 10; s.debt++; s.support = Math.max(0, s.support - 1); }
      }
      pay(s, fee);
      s.route = payload; s.routeSteps = 0;
      if (payload === 'solo') note(s, '你关掉了对讲机。物资都归自己，但走廊两头的门，不可能永远由一个人守住。', 'choice');
      else {
        s.support++; s.door += 10;
        const probation = s.late || s.look === 'fierce';
        note(s, `你加入了${ROUTES[payload]}，交出 ${fee.food} 食物、${fee.water} 水、${fee.scrap} 零件。${probation ? '对方要求先过观察期，今晚不能免值守。' : '学生证让对方放下戒心，为你安排了轮班。'}${exitFood ? '旧组织收走最后一份配额，并记下了你的离开。' : ''}`, 'choice');
      }
      finish(s); return { state: s, ok: true };
    }
    const point=payload?.point;
    if(['impact','firstStrike'].includes(id)&&s.threat){
      const slot=typeof payload==='object'&&payload?payload.slot:0;
      if(!Number.isInteger(slot)||slot<0||slot>=H.count(s))return {state,ok:false,reason:'追兵已离开'};
      if(id==='impact'&&s.hunt.immune>0)return {state,ok:false,reason:'闪避中'};
      H.focus(s,slot,ENEMIES);
      if(typeof payload==='object'&&payload)payload=payload.distance;
    }
    if (id==='firstStrike' && s.threat && !s.encounter && !s.combat) {
      const move=liveMove(s);
      if(!move||!Number.isFinite(payload)||payload<0||payload>move.range)return {state,ok:false,reason:'尚未进入范围'};
      firstStrike(s,move,point);finish(s);return {state:s,ok:true};
    }
    if (id === 'impact' && s.threat && !s.encounter && !s.combat) {
      clash(s,point);finish(s);return {state:s,ok:true};
    }
    const allowed = actions(s).find(a => a.id === id);
    if (!allowed || allowed.disabled) return { state, ok: false, reason: allowed?.disabled || '当前无法进行这个行动' };
    if(L.handle(s,id,D,cost,note)){finish(s);return {state:s,ok:true};}
    if(id.startsWith('cook_')){
      const reason=D.handle(s,'make',id.slice(5),{cost,note,marks:payload?.marks});
      return reason?{state,ok:false,reason}:{state:s,ok:true};
    }
    if (id === 'routes') return { state, ok: true, modal: 'routes' };
    if (!['breathe', 'lieDown', 'sitDown', 'standUp', 'wait', 'readBook', 'watchRain', 'sleep', 'heal', 'rest'].includes(id)) s.posture = 'standing';
    if (s.combat && id !== 'flee') { resolveCombat(s, id); finish(s); return { state: s, ok: true }; }
    if (id.startsWith('craft_')) {
      D.spend(s,D.plan(s,{scrap:2})); s.weapon = id.slice(6); s.durability = 100; s.upgraded = false; delete s.grip; delete s.quality; delete s.mod;
      cost(s, 1, 6); note(s, '拆下旧工具上的绑带和接头，你用房间里的材料改制出' + WEAPONS[s.weapon].name + '。' + WEAPONS[s.weapon].description, 'good');
      finish(s); return { state: s, ok: true };
    }
    if (id === 'stairs' || id.startsWith('go_')) {
      s.zone = id === 'stairs' ? 'stairs' : id.slice(3);
      if (!s.visited.includes(s.zone)) s.visited.push(s.zone);
      setThreat(s); cost(s, .5, 0);
      note(s, '抵达' + AREAS[s.zone].name + (s.threat ? '。丧尸发现了你，正在逼近！' : '。附近很安静。'));
      finish(s); return {state:s,ok:true};
    }
    switch (id) {
      case 'fieldHeal':
        s.duel??={hp:ENEMIES[s.threat].hp,turn:0,ready:false};
        perform(s,s.duel,moveStats(s,id));s.duel.healed=true;
        note(s,'快速包扎，健康恢复 '+(s.hp-state.hp)+'。','good');break;
      case 'technique':case 'push':
        s.duel??={hp:ENEMIES[s.threat].hp,turn:0};
        s.duel.ready=true;s.duel.queued=id;
        note(s,'已准备'+allowed.label+'，进入范围后自动出招。');break;
      case 'engage':
        s.duel ??= {hp:ENEMIES[s.threat].hp,turn:0};
        s.duel.ready=true;
        note(s,'你准备迎击。丧尸扑到身前时会自动反击。');break;
      case 'dodge': {
        H.dodge(s);break;
      }
      case 'fight': delete s.duel; s.combat = { enemy: s.threat, hp: ENEMIES[s.threat].hp, distance: 3, turn: 0 }; note(s, '你握紧' + WEAPONS[s.weapon].name + '，与' + ENEMIES[s.threat].name + '对峙。观察距离和它的动作，再决定靠近、攻击或撤离。'); break;
      case 'sneakPast': H.reset(s); cost(s, .5, s.character === 'scout' ? 2 : 6); s.threat = null; note(s, '你借阴影挡住身影，绕开了它。它还留在这层楼，但没有追过来。'); break;
      case 'upgrade': case 'repair': {
        const reason=D.handle(s,'service',{target:'hand',job:id},{cost,note});
        if(reason)return {state,ok:false,reason};
        break;
      }
      case 'lieDown': s.posture = 'lying'; note(s, `你爬上自己的床，${s.equipped ? '把工具放在床边，' : ''}拉过有些潮的薄被。雨声隔着窗帘传来。你可以就这样躺着。`); break;
      case 'sitDown': s.posture = 'sitting'; note(s, '椅子轻轻响了一声。你坐到桌前，电脑早已熄灭，摊开的书还停在昨天那一页。'); break;
      case 'standUp': s.posture = 'standing'; note(s, '你撑起身，重新站在房间里。'); break;
      case 'wait': {
        cost(s, 0.5, s.location === 'corridor' ? 2 : 0);
        if (s.location === 'dorm' && s.hp > 0) s.energy += restGain(state,id);
        note(s, s.hp <= 0 ? '等待中，门外的危险与饥渴终于压垮了你。' : s.posture === 'lying' ? '半小时过去。你仍躺在被窝里，盯着床板上的一道旧划痕。身体慢慢放松下来。' : s.posture === 'sitting' ? '你没有起身。半小时里，雨声和椅脚偶尔的轻响填满了房间。' : '你安静地待了半小时。远处的声音时近时远。'); break;
      }
      case 'readBook': s.posture = 'sitting'; cost(s, 1, 0); if (s.hp > 0) s.energy += restGain(state,id); note(s, '你坐在椅子上翻书。有些句子读了好几遍也没记住，但这一小时没有那么难熬。'); break;
      case 'watchRain': s.posture = 'window'; cost(s, 0.5, 0); if (s.hp > 0) s.energy += restGain(state,id); note(s, '你靠在窗边。雨滴沿玻璃滑落，楼下有一把被风吹翻的伞。你没有急着离开。'); break;
      case 'chat': cost(s, 0.5, 0); note(s, ['林默提起食堂难吃的面条，说着说着笑了一下。屋里短暂地像从前一样。', '“停电前，我还在赶论文。”林默低声说。你们沉默了一会儿，听着窗外的雨。', '你们聊到以前总是响错时间的闹钟。林默靠在床边，声音比刚才轻松了一些。'][(s.day + Math.floor(s.hour)) % 3]); break;
      case 'echoDoor':case 'echoRoad':Trail.reply(s,id,note);break;
      case 'listenRadio': if (!s.contacted) s.info++; s.contacted = true; cost(s, 0.5, 0); note(s, '电流声里传来两路呼叫。东翼的学生自救会和西门的保安都留下了联络方式。', 'info'); break;
      case 'eat': s.food--; D.feed(s,D.nutrition.food); D.savor(s,'food'); s.energy += 18; s.hp += 3; note(s, '你慢慢吃完一份食物，把空包装折好。胃里暖了一点。食物 −1，体力 +18。', 'good'); break;
      case 'awaken': case 'inventory':
        s.counted = true; if (id === 'inventory') cost(s, 1, 3);
        note(s, `柜子里剩下 ${s.food} 份食物、${s.water} 瓶水、${s.scrap} 个修理零件和 ${s.medicine} 卷绷带。你记下了这些数量。`, 'good');
        if (s.breakfast && !s.searchedRooms.includes('403')) {
          s.breakfast.ticket = 'open';
          note(s, `“${s.food ? '只有 ' + s.food + ' 包。' : '一包也没了。'}”林默刚数过，你也数过。再拉开柜门，隔板上却浮出一包饼干的影子。底下那张领用单，写着你的名字。`, 'voucher');
        }
        break;
      case 'tearTicket':
        s.breakfast.ticket = 'torn'; s.food++;
        note(s, '嗤啦。饼干落在架上，包装纸还温热。食物 +1，另一半票根不见了。403 的箱子里会少一份。', 'voucher'); break;
      case 'sealTicket':
        s.breakfast.ticket = 'sealed';
        note(s, '你收好整张凭单。那道影子淡了，403 的口粮还在原处。', 'voucher'); break;
      case 'closeCabinet':
        s.breakfast.ticket = 'closed';
        note(s, s.breakfast.told ? '林默替你合上柜门。那张单子还在原处。' : '你掩上柜门。林默抬头看了一眼。“怎么又数了一遍？”'); break;
      case 'reopen':
        s.breakfast.ticket = 'open';
        note(s, '拉开柜门，指尖穿过那包饼干。纸条却能拿起来。', 'voucher'); break;
      case 'showLin': {
        s.breakfast.told = true;
        if (s.breakfast.ticket === 'closed') s.breakfast.ticket = 'open';
        const reaction = { torn: '林默把半张票对着光。', sealed: '林默抚平票上的折痕。', open: '林默按住你的手。“先别撕。”' };
        note(s, reaction[s.breakfast.ticket] + '“周禾？他昨天还问我有没有吃的。以前他替整层楼带早饭，自己总拿最后剩下的那份。”', 'voucher'); break;
      }
      case 'equip': s.equipped = true; cost(s); note(s, '拿起' + WEAPONS[s.weapon].name + '。' + WEAPONS[s.weapon].description, 'good'); break;
      case 'fortify': D.spend(s,D.plan(s,{scrap:1})); s.door += 50; s.fortified = true; cost(s, 1, 10); note(s, '书桌卡住门把，床架顶住门板。门防 +50。现在有了一道真正的屏障。', 'good'); break;
      case 'mendDoor': D.spend(s,D.plan(s,{scrap:1})); s.door += 30; cost(s, 1, 8); note(s, '重新楔紧门挡。门防 +30，零件 −1。', 'good'); break;
      case 'observe': s.observed = true; s.info++; cost(s); note(s, '楼梯下有拖行声。403 房门锁着，但连通阳台的纱窗可以割开。楼梯间还有一条通向天台的路。', 'info'); break;
      case 'talk': s.talked = true; s.support++; s.info++; cost(s); note(s, '林默说：自救会在东翼，几名保安守着西门。“我帮你盯门，你别一个人冲下去。”', 'info'); break;
      case 'share': s.talked = true; s.food--; s.medicine++; s.support += 2; s.info += 2; cost(s); note(s, '你把饼干分成两半。林默拿出一卷绷带，答应帮忙守夜，还画出了侧窗的位置。互助让今晚的冲击减少。', 'good'); break;
      case 'heal': s.medicine--; s.hp += s.character === 'medic' ? 44 : 32; note(s, '消毒、压住伤口，再缠紧绷带。健康 +' + (s.character === 'medic' ? 44 : 32) + '。', 'good'); break;
      case 'rest': cost(s, 2, 0); if (s.hp > 0) { s.hp += 16; s.energy += restGain(state,id); } s.rested = s.returns > 0 || s.rested; note(s, '在床边休整了两小时。健康 +16，体力 +'+restGain(state,id)+'。窗外的天依旧是灰色的。', 'good'); break;
      case 'sleep': {
        s.posture = 'lying'; cost(s, s.hour < 8 ? 8 - s.hour : 32 - s.hour, 0);
        if (s.hp > 0) { s.energy += restGain(state,id); s.rested = s.returns > 0 || s.rested; }
        note(s, s.hp > 0 ? '你醒来时已是早上八点，仍躺在自己的床上。薄被下的身体暖了一些，窗外的雨还在下。' : '你没能从这一次睡眠中醒来。', s.hp > 0 ? 'story' : 'danger');
        break;
      }
      case 'depart': {
        s.zone = 'hall';
        if (!s.visited.includes('hall')) s.visited.push('hall');
        depart(s); setThreat(s);
        cost(s, .5, 0);
        note(s, '走廊尽头能看到楼梯。' + (s.threat ? '丧尸听到门响，正朝你扑来！' : '四周很安静。') + '随时可以回 404。');
        break;
      }
      case 'switchRoom':
        s.room = s.room === '403' ? '402' : '403'; s.peeked = false;
        s.looted = s.searchedRooms.includes(s.room); setThreat(s);
        note(s, s.room + (s.looted ? ' 已经搜过了。' : ' 门边散落着半张课表。')); break;
      case 'breathe': case 'lookout': case 'bench': case 'treat': case 'meal': {
        if (id === 'meal') { s.bag.food--; D.feed(s,45); D.savor(s,'food'); s.hp += 8; }
        if (id === 'treat') { s.hp += 20; s.taken.push('bed'); }
        if(id==='meal')s.energy+=40;
        else {cost(s, ['treat','bench'].includes(id) ? 1 : .5, 0);s.energy+=restGain(state,id);}
        note(s, {breathe:'你停下来调整呼吸。',lookout:'东面校医室的灯还亮着。食堂和图书馆之间，有一条避雨的连廊。',bench:'雨滴砸在银杏叶上。你听到有人在楼上哼歌。',treat:'雪白色的床单有一股消毒水味。睡醒后，伤口不再疼了。',meal:'你在食堂最后一张干净的桌边吃了点东西。'}[id], 'good'); break;
      }
      case 'snack': s.bag.food--; D.feed(s,D.nutrition.food); D.savor(s,'food'); s.energy += 25; note(s,'你吃了一份随身口粮。','good'); break;
      case 'bandage': s.bag.medicine--; s.hp += 32; note(s,'你换上干净的绷带。','good'); break;
      case 'salvage': hurt(s,18,'rubble'); s.taken.push('shelf'); s.bag.scrap += 3; note(s,'书架塌了一角。健康 −18，零件 +3。','danger'); break;
      case 'peek': s.peeked = true; s.info++; cost(s, 0.5, 2); note(s, '你听出拖行声来自楼梯，而不是房间。钢管会制造 48 噪音，利器只产生 12；先观察能减少这次受伤。', 'info'); break;
      case 'reenter': s.search.inside=s.room;break;
      case 'careful': case 'pry': case 'quiet': case 'forceEntry': case 'rushLoot': {
        const rush = id === 'rushLoot', quiet = id === 'quiet';
        const safe = id === 'careful';
        const damage = safe ? 0 : rush ? 24 : Math.max(0, (quiet ? 10 : 14) - (s.peeked ? 8 : 0) - (s.support ? 3 : 0));
        hurt(s, damage, 'search'); wear(s, safe ? 0 : rush ? 40 : quiet ? 25 : id === 'forceEntry' ? 20 : 35);
        s.noise += safe ? 0 : rush ? 58 : quiet ? 12 : id === 'forceEntry' ? 24 : 48;
        const food = roomFood(s, rush);
        if(s.threat)shelter(s);
        s.search.rooms[s.room]=food;s.search.inside=s.room;
        s.searchedRooms.push(s.room);s.looted=true;
        if (s.room === '403' && s.breakfast) {
          if (['sealed', 'torn'].includes(s.breakfast.ticket)) s.breakfast.found = food;
          else delete s.breakfast;
        }
        cost(s, safe ? 2 : 1, safe ? 0 : 12);
        break;
      }
      case 'presentTicket':
        s.breakfast.redeemed = true; s.encounter = false; s.info++; cost(s, .5, 2);
        note(s, '周禾核对了你的名字，把送餐簿上的一行划掉。“总算有人签收了。”他指向西侧。“保安在那边招人，得值夜。”情报 +1，水留在包里。', 'info'); break;
      case 'intimidate': s.encounter = false; s.noise += 8; cost(s, 0.5, 3); note(s, '你抬起头，盯着他的眼睛。他看了看你的脸，往旁边退了一步。凶相让你保住了全部补给。', 'choice'); break;
      case 'negotiate': s.bag.water--; s.encounter = false; s.info++; cost(s, 0.5, 2); note(s, '“我也是这里的学生。”一张学生证、一瓶水，换来一句提醒：保安在西侧招人，但必须值夜。', 'choice'); break;
      case 'helpStranger': s.bag.food--; s.hp += 6; s.info++; s.encounter = false; cost(s, 0.5, 0); note(s, '你分出一份食物。他替你包好渗血的肩头，还告诉你自救会的敲门暗号。', 'choice'); break;
      case 'hideLoot': s.bag.food += 2; s.stash = true; s.encounter = false; cost(s, 0.5, 3); note(s, '你把另两包饼干藏进外套，摊开空手。他没有追问，但自救会的人似乎看见了。', 'choice'); break;
      case 'backAway': s.encounter = false; hurt(s, 8, 'glass'); cost(s, 0.5, 8); note(s, '你从倒下的柜子后绕过去。碎玻璃划伤小腿，但背包还在。健康 −8。', 'danger'); break;
      case 'flee':
      case 'return': {
        const fleeing = id === 'flee';
        const escapeDamage = fleeing && s.combat.distance === 1 && s.character !== 'scout' ? G.absorb(s,8,false) : 0;
        hurt(s, escapeDamage, 'claw', s.combat?.enemy); s.combat = null;
        const carried = Object.values(s.bag).some(n => n > 0);
        const ambush = !fleeing && s.threat && s.noise >= 45 ? G.absorb(s,12,false) : 0;
        hurt(s, ambush, 'ambush', s.threat);
        cost(s, .5, 0); arriveHome(s,false,fleeing,carried,escapeDamage,ambush);
        break;
      }
      case 'soloStep': s.door -= 20; cost(s, 2, 20); hurt(s, 5, 'watch'); s.water++; s.routeSteps++; s.completed = true; note(s, '你一个人堵住西侧缺口，捡回 1 瓶水，门防 −20、健康 −5。守住一个房间尚且勉强，整层楼需要更多双手。独行路线的第一步完成。', 'choice'); break;
      case 'studentStep': case 'mediate': s.food--; s.door += 15; s.hp += 8; s.routeSteps++; s.completed = true; if (id === 'mediate') s.medicine++; else s.water = Math.max(0, s.water - 1); cost(s, 1, 5); note(s, id === 'mediate' ? '你公开了配额清单，平息了“谁多拿一瓶水”的争执。交出 1 食物，获得值守庇护和 1 卷绷带。互助改变了这场内斗。' : '你交出 1 食物换来值守庇护，却在分配中少拿了 1 瓶水。有人低声说：下次得站对人。自救会的第一步完成。', 'choice'); break;
      case 'securityStep': s.water--; s.scrap--; s.door += 25; wear(s, 15); cost(s, 2, 15); s.routeSteps++; s.completed = true; note(s, '你交出 1 水和 1 零件，在西门值完第一班。门防 +25，工具耐久 −15。庇护确实存在，但这里不接受临时反悔。保安路线的第一步完成。', 'choice'); break;
    }
    finish(s);
    return { state: s, ok: true };
  }
  function hydrate(raw) {
    try {
      const s = typeof raw === 'string' ? JSON.parse(raw) : JSON.parse(JSON.stringify(raw));
      if (!s || ![1, 2, 3].includes(s.version) || !['student', 'fierce'].includes(s.look) || !Object.hasOwn(WEAPONS, s.weapon)) return null;
      if (s.version < 3) delete s.breakfast;
      if (s.version === 1) {
        s.version = 2; s.posture = 'standing'; s.contacted = s.returns > 0 || s.route !== null;
        s.searchedRooms = ['403', '402'].slice(0, Math.min(2, s.returns + (s.location === 'corridor' && s.looted ? 1 : 0)));
        s.room = s.trips > 1 ? '402' : '403';
      }
      if (s.version === 2) {
        s.version = 3; s.character = 'engineer'; s.upgraded = false; s.threat = null; s.combat = null; s.clearedRooms = []; s.kills = 0; s.combatEvent = 0; s.lastCombat = null;
      }
      s.zone ??= area(s); s.visited ??= [...new Set(['dorm',s.zone])]; s.taken ??= []; s.wounds ??= []; s.death ??= null;
      if (!Object.hasOwn(AREAS,s.zone) || (s.zone === 'dorm') !== (s.location === 'dorm')) return null;
      if (![s.visited,s.taken].every(xs => Array.isArray(xs) && xs.every(x => Object.hasOwn(AREAS,x) || ['bed','shelf'].includes(x)))) return null;
      if (!Array.isArray(s.wounds) || s.wounds.length > 5 || (s.death && !s.dead)) return null;
      for (const w of [...s.wounds, ...(s.death ? [s.death] : [])]) {
        if ((w.variant!==undefined&&!Object.hasOwn(I.profiles,w.variant)) || !Object.hasOwn(CAUSES,w.cause) || !Object.hasOwn(AREAS,w.zone) ||
            ![w.day,w.hour,w.before,w.after,w.amount,w.recovery??0].every(Number.isFinite) ||
            (w.enemy && !Object.hasOwn(ENEMIES,w.enemy))) return null;
      }
      if (!Object.hasOwn(CHARACTERS, s.character) || typeof s.upgraded !== 'boolean' || !Number.isInteger(s.kills) || s.kills < 0 || !Number.isInteger(s.combatEvent) || s.combatEvent < 0) return null;
      if (!Array.isArray(s.clearedRooms) || s.clearedRooms.some(r => !['403','402'].includes(r)&&!Object.hasOwn(F.rooms,r)&&(!Object.hasOwn(AREAS,r)||['hall','dorm'].includes(r))) || new Set(s.clearedRooms).size !== s.clearedRooms.length) return null;
      if (s.threat !== null && (!Object.hasOwn(ENEMIES, s.threat) || s.location !== 'corridor')) return null;
      if (s.duel !== undefined && (!s.threat || s.combat || !s.duel || !Number.isInteger(s.duel.hp) || s.duel.hp<1 ||
          s.duel.hp>ENEMIES[s.threat].hp || typeof s.duel.ready!=='boolean' ||
          !Number.isInteger(s.duel.turn) || s.duel.turn<0)) return null;
      if(s.duel && (['spent','healed'].some(k=>k in s.duel&&typeof s.duel[k]!=='boolean') ||
          ('queued' in s.duel && (!s.duel.ready||s.duel.spent||!['technique','push'].includes(s.duel.queued) ||
          (s.duel.queued==='push'&&s.character!=='athlete')))))return null;
      if (s.combat !== null && (!s.combat || s.location !== 'corridor' || s.encounter || s.threat !== s.combat.enemy || !Object.hasOwn(ENEMIES, s.combat.enemy) || !Number.isFinite(s.combat.hp) || s.combat.hp <= 0 || s.combat.hp > ENEMIES[s.combat.enemy].hp || ![1, 2, 3].includes(s.combat.distance) || !Number.isInteger(s.combat.turn) || s.combat.turn < 0)) return null;
      if (s.lastCombat !== null && (!s.lastCombat || typeof s.lastCombat.id !== 'string' || !Number.isFinite(s.lastCombat.damage) || !Number.isFinite(s.lastCombat.received) || !Object.hasOwn(ENEMIES, s.lastCombat.enemy) || ![1, 2, 3].includes(s.lastCombat.distance))) return null;
      if (!['standing', 'lying', 'sitting', 'window'].includes(s.posture) || typeof s.contacted !== 'boolean') return null;
      if (!['403', '402'].includes(s.room) || !Array.isArray(s.searchedRooms) || s.searchedRooms.some(r => !['403', '402'].includes(r)) || new Set(s.searchedRooms).size !== s.searchedRooms.length) return null;
      if (s.location === 'corridor' && s.posture !== 'standing') return null;
      if (!Array.isArray(s.traits) || new Set(s.traits).size !== 2 || s.traits.some(t => !TRAITS[t])) return null;
      if (!['dorm', 'corridor'].includes(s.location) || (s.route !== null && !ROUTES[s.route])) return null;
      for (const key of ['day', 'hour', 'nights', 'hp', 'energy', 'door', 'noise', 'food', 'water', 'scrap', 'medicine', 'durability', 'support', 'info', 'trips', 'returns', 'routeSteps', 'switches', 'debt']) if (!Number.isFinite(s[key]) || s[key] < 0) return null;
      for (const key of ['counted', 'fortified', 'observed', 'talked', 'equipped', 'looted', 'peeked', 'encounter', 'rested', 'repaired', 'cycle', 'stash', 'dead', 'completed', 'late']) if (typeof s[key] !== 'boolean') return null;
      if (!s.bag || ['food', 'water', 'scrap', 'medicine'].some(k => !Number.isFinite(s.bag[k]) || s.bag[k] < 0)) return null;
      if (!Array.isArray(s.log) || s.log.some(l => typeof l.text !== 'string' || !Number.isFinite(l.day) || !Number.isFinite(l.hour))) return null;
      if (typeof s.name !== 'string' || s.name.length > 12 || typeof s.notice !== 'string' || s.hour >= 24 || s.returns > s.trips) return null;
      if(s.base===undefined){
        s.base=D.fresh();
        for(const z of s.taken)if(AREAS[z]?.loot)s.base.refresh[z]=s.day+2;
      }
      if(s.thirst===undefined)s.thirst=15;
      if(!Number.isFinite(s.thirst)||s.thirst<0||s.thirst>100)return null;
      if(s.satiety===undefined)s.satiety=85;
      if(!Number.isFinite(s.satiety)||s.satiety<0||s.satiety>100)return null;
      if(s.life===undefined)s.life=L.fresh();
      L.migrate(s);
      if(!L.valid(s,AREAS,F.rooms,ENEMIES))return null;
      if(s.search===undefined)s.search=S.fresh();
      if(s.search.bodies===undefined)s.search.bodies=[];
      if(s.base?.echo!==undefined&&(!Number.isInteger(s.base.echo)||s.base.echo<0||s.base.echo>5))return null;
      if(!S.valid(s,AREAS,D)||!D.valid(s,AREAS))return null;
      if(s.hunt===undefined){
        s.hunt=H.fresh();
        if(s.search.inside&&s.threat)shelter(s);
      }
      if(!H.valid(s.hunt,s.threat,ENEMIES,I.profiles))return null;
      const invalidPatrol=g=>!g||!Object.hasOwn(ENEMIES,g.type)||
          !H.valid(g.hunt,g.type,ENEMIES,I.profiles)||g.duel!==null&&(!g.duel||!Number.isInteger(g.duel.hp)||
          g.duel.hp<1||g.duel.hp>ENEMIES[g.type].hp||typeof g.duel.ready!=='boolean'||
          !Number.isInteger(g.duel.turn)||g.duel.turn<0);
      const g=s.search.guard,patrols=s.search.patrols;
      if(g!==undefined&&(invalidPatrol(g)||!s.search.inside||!['402','403'].includes(g.room)))return null;
      if(patrols!==undefined&&(!patrols||typeof patrols!=='object'||Array.isArray(patrols)||
          Object.entries(patrols).some(([room,v])=>!Object.hasOwn(F.rooms,room)||invalidPatrol(v)||
            v.duel?.ready||v.duel?.queued!==undefined||v.hunt.immune||v.hunt.cool||v.hunt.travel||v.hunt.lost)))return null;
      if (s.power!==undefined) {
        const p=s.power;
        if(!p||typeof p.id!=='string'||!Object.hasOwn(POWERS,p.id)||!Number.isInteger(p.day)||p.day<0||p.day>s.day)return null;
        if(p.id==='rewind'&&!p.day){
          // A legacy manual anchor still protects the chosen zone. Its old inventory
          // must never replace a newer run when there is no one-hour history yet.
          if(p.anchor!==undefined){
            const a=p.anchor;
            if(!a||a.power!==undefined||a.dead||a.encounter||a.threat||a.day>s.day||!hydrate(a))return null;
            p.refuge=a.zone;delete p.anchor;
          }
          if(p.refuge!==undefined&&!Object.hasOwn(AREAS,p.refuge))return null;
          if(p.history!==undefined){
            if(!Array.isArray(p.history)||p.history.length>2)return null;
            let last=-1;
            const valid=[];
            for(const point of p.history){
              if(!point||point.power!==undefined||point.dead||point.name!==s.name||point.character!==s.character)return null;
              const age=L.time(s)-L.time(point);
              if(![.5,1].includes(age)||L.time(point)<=last)continue;
              const parsed=hydrate(point);
              if(!parsed)return null;
              last=L.time(parsed);valid.push(parsed);
            }
            p.history=valid;
          }
        }else if(p.anchor!==undefined||p.history!==undefined||p.refuge!==undefined)return null;
        if(p.ticket!==undefined&&(p.id!=='gate'||p.ticket!==true||!p.day))return null;
        if(p.crops!==undefined&&(p.id!=='farm'||!Array.isArray(p.crops)||p.crops.length!==3||
          !p.crops.every(b=>b===null||b&&Object.hasOwn(crops,b.kind)&&Number.isFinite(b.ready)&&b.ready>=0&&b.ready<=L.time(s)+crops[b.kind][0])))return null;
        if(cloaked(s)&&s.threat)return null;
      }
      // A stale position must not invalidate an otherwise playable save.
      if(s.position!==undefined&&!F.validPosition(s,s.position))delete s.position;
      if (!validBreakfast(s) || (!s.hp && !s.dead)) return null;
      return JSON.parse(JSON.stringify(s));
    } catch (_) { return null; }
  }
  // Reuse normal actions so the two playtest starts track balance changes.
  function preview(late) {
    let s = create();
    const steps = ['inventory', 'closeCabinet', 'equip', 'fortify', 'share', 'eat', 'eat', 'sleep', 'water', 'water', 'sleep'];
    if (late) steps.push(...Array(15).fill('readBook'), 'wait');
    for (const id of [...steps, 'reopen']) {
      const next = id==='water'?apply(s,'use',{store:'home',item:id}):apply(s,id);
      if (!next.ok) throw new Error(next.reason);
      s = next.state;
    }
    return s;
  }
  const api = { D, Trail, plots, alerts, rewindPoint, L, S, I, H, F, POWERS, draft, ability, cloaked, liveSkills, liveMove, restBlock, staminaTimer, forecast, AREAS, CAUSES, area, create, apply, actions, entryCost, hydrate, roomFood, preview, TRAITS, ROUTES, CHARACTERS, WEAPONS, ENEMIES, intentText };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DormEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
