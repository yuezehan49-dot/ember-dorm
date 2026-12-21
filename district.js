// Shared rules for the neighbourhood, portable inventory and dorm improvements.
(function(root){
  'use strict';
  const G=typeof module!=='undefined'&&module.exports?require('./equipment.js'):root.Equipment;
  const L=typeof module!=='undefined'&&module.exports?require('./life.js'):root.Life;
  const nutrition={food:35,fried:55,stew:65,wrap:48,greens:15,soup:45,can:40};
  const drinks={water:60,stew:32,soup:30,coffee:12};
  // Instant nutrition stays separate from bonuses measured on the game clock.
  const meals={
    food:['regen',1,1],coffee:['regen',3,1.5],stew:['regen',2,4],
    greens:['heal',2,2],soup:['heal',4,3],
    can:['attack',2,1.5],wrap:['attack',3,3],fried:['attack',5,2]
  };
  const flavor=(kind,n)=>kind==='regen'?'自然回体 +'+n+'/秒':kind==='heal'?'每半小时健康 +'+n:'武器伤害 +'+n;
  function effect(s,kind){
    const buff=s.base.meals?.[kind];
    return buff?.until>L.time(s)?meals[buff.item][1]:0;
  }
  function savor(s,item){
    if(!meals[item])return '';
    const [kind,n,hours]=meals[item],until=L.time(s)+hours;
    const buffs=s.base.meals??={},old=buffs[kind];
    if(effect(s,kind)>n)return '保留更强的'+items[old.item][0]+'效果';
    buffs[kind]={item,until};
    return flavor(kind,n)+' · '+hours+' 小时';
  }
  function mealText(s){
    return Object.entries(s.base.meals||{}).filter(([k])=>effect(s,k)).map(([k,v])=>
      flavor(k,effect(s,k))+' ('+(v.until-L.time(s))+'h)').join('　');
  }
  function foodInfo(item){
    if(!meals[item])return items[item][1];
    const [kind,n,hours]=meals[item],[,,heal,energy]=items[item];
    return [heal&&'健康 +'+heal,'体力 +'+energy,nutrition[item]&&'饱食 +'+nutrition[item]+'%',
      drinks[item]&&'口渴 −'+drinks[item]+'%',flavor(kind,n)+' · '+hours+' 小时'].filter(Boolean).join('　');
  }
  function digest(s,hours){
    if(!s.base.meals)return;
    const now=L.time(s);
    for(const [kind,buff] of Object.entries(s.base.meals)){
      if(kind==='heal')s.hp=Math.min(100,s.hp+effect(s,kind)*2*Math.max(0,Math.min(hours,buff.until-now)));
      if(buff.until<=now+hours)delete s.base.meals[kind];
    }
    if(!Object.keys(s.base.meals).length)delete s.base.meals;
  }
  const feed=(s,n)=>{s.satiety=Math.min(100,s.satiety+n);};
  const items={
    food:['口粮','直接吃，体力 +25。',0,25],
    water:['饮水','口渴 −60%　体力 +15，可用于做饭。',0,15],
    scrap:['零件','维修、加固门挡和搭建宿舍设施。'],
    medicine:['绷带','恢复 32 健康。护理生恢复 44。',32,0],
    rice:['大米','做一锅蔬菜饭，换成便携口粮。'],
    greens:['鲜蔬','做饭或直接吃，体力 +12。',0,12],
    fish:['鲜鱼','与水一起煮成鱼汤。旧码头消耗体力钓鱼。'],
    soup:['鱼汤','恢复 24 健康和 40 体力。',24,40],
    coffee:['咖啡','体力 +38，适合带出门。',0,38],
    can:['罐头','健康 +6，体力 +28。也可在宿舍拆成两份口粮。',6,28],
    herb:['药草','两束药草和布可以做绷带。直接使用恢复 10 健康。',10,0],
    kit:['急救包','恢复 58 健康和 10 体力。',58,10],
    wood:['木板','搭建种植箱、加固宿舍或修补门挡。'],
    cloth:['布料','缝制背包、制作绷带和急救包。'],
    wire:['电线','连接太阳能板，也是修复信号塔所需的材料。'],
    battery:['电池','给信号塔供电，或在地铁站点亮应急灯。'],
    seed:['菜种','携带菜种和水到天台温棚播种，或建窗台菜箱。'],
    filter:['滤芯','搭建净水器，或在泵站过滤一批饮用水。'],
    panel:['光伏板','和电线一起装在窗边，每天产出电池。'],
    tape:['胶带','扩充背包、制作急救包或加固宿舍。'],
    fried:['香煎鱼排','饱食 +55，健康 +15，体力 +48。',15,48],
    stew:['田园鱼粥','饱食 +65，口渴 −32，健康 +30，体力 +55。',30,55],
    wrap:['午餐肉卷','饱食 +48，健康 +12，体力 +35。',12,35],
    axe:['消防斧','重劈打出高额伤害。'],hammer:['破拆锤','震地使敌人失衡。'],fork:['三股鱼叉','长柄先手，打退扑来的敌人。'],
    pipe:['床架钢管','横扫击退，适合应对近身围攻。'],
    knife:['缠柄利器','贴身连刺，绕过护具。'],
    bat:['训练球棒','蓄力击倒，伤害高、体耗大。'],
    spear:['拖把短矛','长柄先手，撑杆推刺拉开距离。']
  };
  Object.assign(items,G.items);
  const keys=Object.keys(items), basic=keys.slice(0,4);
  const weapons=Object.keys(G.parts);
  const sites={
    tower:['广播塔','检修箱',{wire:2,battery:1},'runner','接通应急广播',{wire:1,battery:1},{kit:1,can:2}],
    gym:['体育馆','队员更衣柜',{cloth:2,coffee:1,tape:1},null,'翻找替补席',{}, {water:1,cloth:1}],
    market:['校门超市','收银台',{rice:2,can:1,food:1},'walker','翻开冷藏柜',{}, {greens:2,coffee:1}],
    lab:['实验楼','样品架',{filter:2,herb:2,kit:1},'runner','提取药液',{herb:1},{medicine:2}],
    garage:['修车棚','工具箱',{scrap:3,wire:1,tape:2},'walker','拆解旧收音机',{}, {wire:1,battery:1}],
    metro:['地铁站','失物招领柜',{battery:2,can:2},'runner','点亮站台',{battery:1},{panel:1,kit:1}],
    greenhouse:['玻璃温室','育苗台',{seed:3,greens:2,herb:1},null,'移栽菜苗',{seed:1},{greens:4}],
    pier:['旧码头','渔具筐',{cloth:1,fish:2,wood:1},null,'在栈桥垂钓',{}, {fish:2}],
    camp:['河岸营地','互助箱',{medicine:1,water:2,cloth:1},null,'帮营地包扎',{medicine:1},{rice:2,food:1}],
    park:['湿地公园','园丁小车',{wood:3,herb:2},null,'采集药用植物',{}, {herb:2,seed:1}],
    pump:['老泵站','备件柜',{filter:1,water:3,scrap:1},'walker','启动净水泵',{filter:1},{water:6}],
    farm:['城郊农场','风车粮仓',{rice:3,wood:2,seed:1},'walker','收割稻谷',{}, {rice:2,greens:1}]
  };
  const layout=['dorm','hall','stairs','roof','tower','gym','market','yard','clinic','lab','garage','metro','canteen','library','greenhouse','pier','camp','park','pump','farm'];
  function expand(areas){
    for(const [id,[name,object,loot,enemy]] of Object.entries(sites))
      areas[id]={name,object,loot,enemy,links:[],story:name+' · '+object};
    for(const pair of ['roof tower','tower lab','stairs market','gym market','market yard','clinic lab','gym garage','market metro','lab greenhouse','garage metro','metro canteen','library greenhouse','garage pier','metro camp','canteen park','library pump','greenhouse farm','pier camp','camp park','park pump','pump farm']){
      const [a,b]=pair.split(' ');areas[a].links.push(b);areas[b].links.push(a);
    }
  }
  function route(areas,from,to){
    const queue=[[from]],seen=new Set([from]);
    for(const path of queue){
      const end=path[path.length-1];
      if(end===to)return path.slice(1);
      for(const next of areas[end].links)if(!seen.has(next)){seen.add(next);queue.push([...path,next]);}
    }
    return [];
  }
  const recipes={
    patch:['修补门板',{wood:1},{},'门防 +30'],
    planter:['窗台菜箱',{wood:2,seed:1},{},'每夜口粮 +1',true],
    purifier:['雨水净化器',{filter:1,scrap:2},{},'每夜饮水 +1',true],
    frame:['内层门架',{wood:2,tape:1,scrap:2},{},'每夜少损失 12 门防',true],
    pack:['登山背包',{cloth:2,tape:1},{},'背包 12 → 20 格',true],
    solar:['太阳能窗板',{panel:1,wire:2},{},'每夜电池 +1',true],
    fried:['香煎鱼排',{fish:1,herb:1},{fried:2}],
    stew:['田园鱼粥',{fish:1,greens:1,rice:1,water:1},{stew:2}],
    rollMeal:['午餐肉卷',{can:1,greens:1},{wrap:2}],
    meal:['蔬菜焖饭',{greens:1,rice:1,water:1},{food:5}],
    tin:['分装罐头',{can:1},{food:2}],
    broth:['炖鱼汤',{fish:1,water:1},{soup:2}],
    wrap:['草药绷带',{herb:2,cloth:1},{medicine:3}],
    firstaid:['急救包',{medicine:1,tape:1,cloth:1},{kit:1}]
  };
  const forge={
    pipe:{scrap:2,tape:1},knife:{scrap:1,blade:1,cloth:1},bat:{wood:2,tape:1},spear:{wood:2,scrap:1,tape:1},
    axe:{wood:1,scrap:2,blade:1},hammer:{wood:1,scrap:3,core:1},fork:{scrap:2,shaft:1,wire:1}
  };
  for(const [k,need] of Object.entries(forge))recipes[k]=[items[k][0],need,{[k]:1}];
  const deals=[[8,{food:3,water:2}],[10,{medicine:1,kit:1}],[12,{wood:2,seed:1}],[14,{filter:1,scrap:2}],[14,{cloth:2,tape:1}],[18,{wire:2,panel:1}],[10,{rice:2,greens:2}],[6,{coffee:1,can:1}]];
  const endings={
    beacon:['天亮之前','天线上的红灯终于熄了。电台传回清晰的报站声，清晨的最后一班车在校门口等你们。'],
    neighbours:['一层楼的晚饭','营地的灯笼沿河亮起。林默把桌子拼在一起，走廊里第一次有了热饭的味道。'],
    haven:['雨中自留地','玻璃窗上冒出一层水汽。门外依然有脚步声，窗台的小菜却又发了新芽。']
  };
  const newSeed=()=>globalThis.crypto?.getRandomValues(new Uint32Array(1))[0]??(Date.now()>>>0);
  const fresh=()=>({marketSeed:newSeed(),credit:36,built:[],bought:[],refresh:{},daily:{},order:{home:[],bag:[]},help:0,signal:false,ending:''});
  const limit=s=>s.base.built.includes('pack')?20:12;
  // Quantities live on the two stores. Only grid positions are saved here.
  function slots(s,side){
    const store=side==='home'?s:s.bag,cap=side==='home'?keys.length:limit(s);
    const saved=s.base.order[side],cells=Array(cap).fill(null);
    for(const [i,k] of saved.entries())if(i<cap&&k&&store[k])cells[i]=k;
    for(const k of keys)if(store[k]&&!cells.includes(k))cells[cells.indexOf(null)]=k;
    return cells;
  }
  // Modified, worn and protected copies travel with their own record.
  function takeGear(s,side,k,n){
    const list=s.base.gear?.[side][k]||[];
    const fresh=(side==='home'?s:s.bag)[k]-list.length;
    return list.splice(0,Math.max(0,n-fresh));
  }
  function putGear(s,side,k,records){
    if(!records.length)return;
    const gear=s.base.gear??={home:{},bag:{}};
    const stack=gear[side][k]??=[];
    stack.push(...records);
    stack.sort((a,b)=>b.durability-a.durability||Number(b.upgraded)-Number(a.upgraded));
  }
  function nextGear(s,side,k){
    const list=s.base.gear?.[side][k];
    const fresh=(side==='home'?s:s.bag)[k]>(list?.length||0);
    const pristine={durability:100,upgraded:false};
    if(!list?.length)return pristine;

    // Prefer a usable high-tier weapon. Ties keep the existing stack order.
    const score=g=>(g.durability>0?10:0)+(g.quality||0);
    return list.reduce((best,g)=>score(g)>score(best)?g:best,fresh?pristine:list[0]);
  }
  // Pristine copies share one row. Each modified or worn copy has its own index.
  function workshop(s){
    const rows=[];
    if(s.equipped)rows.push({target:'hand',side:'hand',item:s.weapon,gear:s,count:1});
    for(const side of ['bag','home']){
      const store=side==='bag'?s.bag:s;
      for(const item of weapons){
        if(!store[item])continue;
        const stack=s.base.gear?.[side][item]||[];
        const row=(gear,index,count)=>rows.push({target:side+'-'+item+'-'+index,side,item,gear,index,count});
        stack.forEach((gear,i)=>row(gear,i,1));
        const pristine=store[item]-stack.length;
        if(pristine)row({durability:100,upgraded:false},stack.length,pristine);
      }
    }
    return rows;
  }
  function jobs(s,gear,item=s.weapon){
    const rank=gear.quality||0,limit=G.grade(gear).max,part=G.parts[item],higher=rank<3?G.tiers[rank+1]:null;
    const engineer=s.character==='engineer';
    return [
      {id:'repair',name:'维修',effect:'耐久恢复至 '+limit,done:gear.durability===limit,need:{scrap:1},energy:engineer?2:5},
      {id:'upgrade',name:'加固接头',effect:'武器伤害 +4',done:gear.upgraded,need:{scrap:engineer?1:2},energy:4},
      {id:'grip',name:'防滑握柄',effect:'每次武器攻击少耗 2 体力',done:!!gear.grip,need:{cloth:1,tape:1},energy:3},
      {id:'quality',name:higher?'升至'+higher.name:G.grade(gear).name+'品质',effect:higher?'伤害 +4，耐久上限 '+higher.max:rank===3?'传说可搜获或购买':'已达最高品质',done:!higher,need:higher?{[part]:1,scrap:rank+1}:{},energy:6},
      ...G.paths[item].map(v=>({...v,done:gear.mod===v.id,need:{[part]:1,[v.material]:1},energy:4,special:true}))
    ];
  }
  function service(s,p,cost,note){
    const row=workshop(s).find(r=>r.target===p?.target);
    if(!row)return '找不到这把武器';
    const {gear,side,item,index}=row;
    const job=jobs(s,gear,item).find(j=>j.id===p.job);
    if(!job||job.done)return '无需重复操作';
    const payment=plan(s,job.need);if(payment.reason)return payment.reason;
    spend(s,payment);
    if(job.id==='repair'){
      gear.durability=G.grade(gear).max;
      if(s.returns)s.repaired=true;
    }else if(job.id==='upgrade')gear.upgraded=true;
    else if(job.id==='grip')gear.grip=true;
    else if(job.id==='quality'){
      const old=G.grade(gear).max;
      gear.quality=(gear.quality||0)+1;
      gear.durability+=G.grade(gear).max-old;
    }else gear.mod=job.id;
    // A modified pristine copy splits from its stack without changing the quantity.
    if(side!=='hand'){
      const stacks=s.base.gear??={home:{},bag:{}};
      const stack=stacks[side][item]??=[];
      stack[index]=gear;
    }
    s.posture='standing';
    cost(s,1,job.energy);
    note(s,items[item][0]+' · '+job.name+' · '+job.effect,'good');
    return '';
  }
  function equipLoot(s,p){
    const side=p?.store,k=p?.item;
    const store=side==='bag'?s.bag:side==='home'&&s.zone==='dorm'?s:null;
    if(!store||!weapons.includes(k)||!store[k])return '没有这件武器';
    const row=p.target===undefined?null:workshop(s).find(r=>r.target===p.target&&r.item===k&&r.side===side);
    if(p.target!==undefined&&!row)return '找不到这把武器';
    const next=row?row.gear:nextGear(s,side,k);
    if(!next.durability&&s.zone!=='dorm')return '武器已损坏，请回宿舍修理';
    const order=slots(s,side);
    const stack=s.base.gear?.[side][k],index=stack?.indexOf(next)??-1;
    if(index>=0)stack.splice(index,1);
    store[k]--;
    if(!store[k])order[order.indexOf(k)]=null;
    if(s.equipped){
      const old=s.weapon;
      if(side==='bag'&&!fits(s,{[old]:1}))return '背包已满，请先为换下的武器留一格';
      if(!store[old])order[order.indexOf(null)]=old;
      add(store,{[old]:1});
      if(s.locked||s.upgraded||s.grip||s.quality||s.mod||s.durability<100){
        const used={durability:s.durability,upgraded:s.upgraded};
        if(s.locked)used.locked=true;
        if(s.grip)used.grip=true;
        if(s.quality)used.quality=s.quality;
        if(s.mod)used.mod=s.mod;
        putGear(s,side,old,[used]);
      }
    }
    s.base.order[side]=order;
    delete s.grip;delete s.quality;delete s.mod;delete s.locked;
    Object.assign(s,{weapon:k,equipped:true,...next});
    return '';
  }
  function receive(s,home,k,n,quality){
    add(home?s:s.bag,{[k]:n});
    if(G.slots.includes(k)&&quality)putGear(s,home?'home':'bag',k,[{quality,durability:100}]);
    if(weapons.includes(k)&&quality)
      putGear(s,home?'home':'bag',k,[{quality,durability:G.tiers[quality].max,upgraded:false}]);
  }
  function armorAction(s,p,cost,note){
    const k=p?.item,side=p?.store,home=s.zone==='dorm';
    if(!G.slots.includes(k))return '无效防具';
    const current=s.armor?.[k],name=items[k][0];
    if(p.job==='make'||p.job==='repair'){
      if(!home)return '请回宿舍加工';
      const repair=p.job==='repair';
      if(repair&&!(current<100))return '穿戴损坏的护甲后再维修';
      const need=repair?{scrap:1}:G.armor[k].need;
      const payment=plan(s,need);if(payment.reason)return payment.reason;
      spend(s,payment);
      if(repair)s.armor[k]=100;else add(s,{[k]:1});
      cost(s,1,repair?3:5);
      note(s,name+(repair?' · 已修复':' · 已入柜'),'good');
      return '';
    }
    const store=side==='bag'?s.bag:side==='home'&&home?s:null;
    if(!store)return '无法使用这个容器';
    const armor=s.armor??={},ranks=s.armorQuality??={},oldRank=ranks[k]||0,oldLock=s.armorLocks?.[k];
    let newLock=false;
    if(p.job==='wear'){
      if(!store[k])return '没有这件防具';
      const gear=p.token===undefined?nextGear(s,side,k):gearRows(s,side,k).find(r=>r.token===p.token)?.gear;
      if(!gear)return '请重新选择防具';
      newLock=gear.locked;
      const next=gear.durability;
      const stack=s.base.gear?.[side][k],idx=stack?.indexOf(gear)??-1;
      if(idx>=0)stack.splice(idx,1);
      if(gear.quality)ranks[k]=gear.quality;else delete ranks[k];
      if(!next&&!home)return '防具已损坏，请回宿舍维修';
      store[k]--;armor[k]=next;
    }else if(p.job==='remove'&&current!==undefined){
      if(side==='bag'&&!fits(s,{[k]:1}))return '背包已满';
      delete armor[k];delete ranks[k];
    }else return '当前无法操作';
    if(newLock)(s.armorLocks??={})[k]=true;
    else if(s.armorLocks)delete s.armorLocks[k];
    if(current!==undefined){
      add(store,{[k]:1});
      if(current<100||oldRank||oldLock)putGear(s,side,k,[{durability:current,quality:oldRank,...(oldLock?{locked:true}:{})}]);
    }
    s.base.order[side]=slots(s,side);
    return '';
  }
  function transfer(s,id,p){
    const src=id==='pack'?'home':'bag',dst=id==='pack'?'bag':'home';
    const from=src==='bag'?s.bag:s,to=dst==='bag'?s.bag:s;
    const k=typeof p==='string'?p:p?.item,n=typeof p==='string'?1:p?.amount;
    if(!keys.includes(k)||!Number.isSafeInteger(n)||n<1||!(from[k]>=n))return '库存不足';
    if(!Number.isSafeInteger(stock(to,k)+n))return '物品数量超限';
    if(dst==='bag'&&!fits(s,{[k]:n}))return '材料格已满，请先存放其他材料';
    const target=slots(s,dst),index=p.index;
    if(index!==undefined&&(!Number.isInteger(index)||index<0||index>=target.length))return '无效格子';
    if(!to[k]){
      const at=index!==undefined&&!target[index]?index:target.indexOf(null);
      if(at<0)return '没有空格';
      target[at]=k;
    }
    const origin=slots(s,src);
    if(weapons.includes(k)||G.slots.includes(k))putGear(s,dst,k,takeGear(s,src,k,n));
    from[k]-=n;to[k]=stock(to,k)+n;
    if(!from[k])origin[origin.indexOf(k)]=null;
    s.base.order[src]=origin;s.base.order[dst]=target;
    return '';
  }
  const hours=s=>Math.max(0,80-24*(s.day-1)-s.hour);
  const stock=(store,k)=>store[k]||0;
  function add(store,goods,sign=1){
    for(const [k,n] of Object.entries(goods))store[k]=stock(store,k)+sign*n;
  }
  const fits=(s,goods)=>keys.slice(4).filter(k=>s.bag[k]||goods[k]).length<=limit(s)-4;
  const have=(store,cost)=>Object.entries(cost).every(([k,n])=>stock(store,k)>=n);
  const text=goods=>Object.entries(goods).map(([k,n])=>items[k][0]+' ×'+n).join('　');
  const bonus=s=>({food:+s.base.built.includes('planter'),water:+s.base.built.includes('purifier'),battery:+s.base.built.includes('solar')});
  function mark(s,z){s.taken.push(z);s.base.refresh[z]=s.day+2;}
  function dawn(s){
    delete s.base.trade;
    s.base.marketSeed??=newSeed();
    const ledger=s.base.contracts;
    if(ledger)for(const id of Object.keys(ledger))if(ledger[id]==='paid')delete ledger[id];
    const b=s.base;
    for(const [z,day] of Object.entries(b.refresh)){
      if(s.day<day)continue;
      s.taken=s.taken.filter(k=>k!==z);delete b.refresh[z];
      if(sites[z]&&s.zone!==z)s.clearedRooms=s.clearedRooms.filter(k=>k!==z);
    }
    add(s,bonus(s));
  }
  function endingReady(s,id){
    const b=s.base;
    if(s.day<4||b.ending||s.zone!=='dorm')return false;
    if(id==='beacon')return b.signal;
    if(id==='neighbours')return b.help>=2;
    return id==='haven'&&['planter','purifier','frame'].every(k=>b.built.includes(k));
  }
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  const validWeapon=(k,v)=>v&&(v.locked===undefined||v.locked===true)&&typeof v.upgraded==='boolean'&&(v.grip===undefined||typeof v.grip==='boolean')&&
      (v.quality===undefined||G.validQuality(v.quality))&&count(v.durability)&&v.durability<=G.grade(v).max&&
      (v.mod===undefined||G.paths[k].some(m=>m.id===v.mod));
  // Check both sources before removing anything. Preview the post-payment bag for rewards.
  const total=(s,k)=>stock(s,k)+stock(s.bag,k);
  function plan(s,need,reward={},bagFirst=false){
    const bag={},home={},after={...s.bag},missing={};
    for(const [k,n] of Object.entries(need)){
      if(total(s,k)<n){missing[k]=n-total(s,k);continue;}
      const take=bagFirst?Math.min(n,stock(s.bag,k)):Math.max(0,n-stock(s,k));
      if(take){bag[k]=take;after[k]-=take;}
      if(n>take)home[k]=n-take;
    }
    if(Object.keys(missing).length)return {reason:'材料不足，还缺 '+text(missing)};
    if(!fits({...s,bag:after},reward)){
      if(!bagFirst)return plan(s,need,reward,true);
      return {reason:'背包通用格已满，请先腾出空间'};
    }
    const source=[text(home)&&'柜内 '+text(home),text(bag)&&'背包 '+text(bag)].filter(Boolean).join(' · ');
    return {bag,home,source,reason:''};
  }
  function spend(s,payment){
    if(payment.reason)throw Error(payment.reason);
    add(s,payment.home,-1);add(s.bag,payment.bag,-1);
  }
  const cooking={
    broth:['撇沫','收汤',.33,.68],meal:['盖锅','焖饭',.45,.72],fried:['翻面','起锅',.62,.75],
    stew:['下菜','收粥',.30,.54],rollMeal:['翻面','卷起',.52,.37]
  };
  function kitchen(s,k,marks){
    if(!Object.hasOwn(cooking,k))return {reason:'没有这道菜'};
    const [name,need,base]=recipes[k],out={...base},item=Object.keys(out)[0];
    const hits=Array.isArray(marks)&&marks.length===2?marks.filter((v,i)=>Number.isFinite(v)&&Math.abs(v-cooking[k][i+2])<=.14).length:0;
    if(hits===2)out[item]++;
    return {...plan(s,need,out),name,out,item,hits};
  }
  const salvageRecipes={
    axe:{scrap:1,wood:1},hammer:{scrap:2},fork:{scrap:1,wood:1},pipe:{scrap:1},
    knife:{scrap:1},bat:{wood:2},spear:{wood:1,scrap:1},
    helmet:{scrap:1},boots:{cloth:1},bracer:{cloth:1},vest:{cloth:1,scrap:1},
    kit:{medicine:1,cloth:1},panel:{wire:1,scrap:1},filter:{cloth:1},battery:{wire:1}
  };
  const equipment=k=>weapons.includes(k)||G.slots.includes(k);
  function lockCount(s,side,k){
    if(equipment(k))return (s.base.gear?.[side][k]||[]).filter(v=>v.locked).length;
    return s.base.itemLocks?.includes(k)?stock(side==='bag'?s.bag:s,k):0;
  }
  // Equipment selection must keep protected copies visible and usable.
  function gearRows(s,side,k){
    if(!keys.includes(k)||!['bag','home'].includes(side)||side==='home'&&s.zone!=='dorm')return [];
    const store=side==='home'?s:s.bag,n=stock(store,k),list=s.base.gear?.[side][k]||[];
    if(!n)return [];
    const rows=list.map((gear,index)=>({gear,index,count:1}));
    if(n>list.length)rows.push({gear:{durability:100},index:-1,count:n-list.length});
    for(const r of rows)r.token=JSON.stringify([side,k,n,r.index,r.count,r.gear]);
    return rows;
  }
  function lockItem(s,p){
    const {side,item,token,locked}=p||{};
    if(!keys.includes(item)||typeof locked!=='boolean')return '物品无效';
    if(side==='worn'){
      if(weapons.includes(item)&&s.equipped&&s.weapon===item){
        if(locked)s.locked=true;else delete s.locked;
      }else if(G.slots.includes(item)&&s.armor?.[item]!==undefined){
        if(locked)(s.armorLocks??={})[item]=true;
        else if(s.armorLocks)delete s.armorLocks[item];
      }else return '未装备这件物品';
      return '';
    }
    const row=gearRows(s,side,item).find(v=>v.token===token);
    if(!row)return '物品已变化，请重新选择';
    if(!equipment(item)){
      const set=new Set(s.base.itemLocks);
      if(set.has(item)===locked)return '锁定状态未变化';
      if(locked)set.add(item);else set.delete(item);
      s.base.itemLocks=[...set];
    }else{
      if(!!row.gear.locked===locked)return '锁定状态未变化';
      if(row.index===-1){
        const record={durability:100,locked:true};
        if(weapons.includes(item))record.upgraded=false;
        putGear(s,side,item,[record]);
      }else if(locked)row.gear.locked=true;
      else{
        const g=row.gear;
        delete g.locked;
        if(!g.mod&&!g.quality&&!g.upgraded&&!g.grip&&g.durability===100)
          s.base.gear[side][item].splice(row.index,1);
      }
    }
    return '';
  }
  function recycleRows(s,side,k){
    if(!Object.hasOwn(salvageRecipes,k)||s.base.itemLocks?.includes(k))return [];
    const rows=gearRows(s,side,k).filter(row=>!row.gear.locked);
    for(const row of rows){
      const g=row.gear,out={...salvageRecipes[k]};
      if(g.quality>=2||g.mod){
        const part=G.parts[k]||'tape';out[part]=1;
      }
      if(g.grip)out.cloth=(out.cloth||0)+1;
      if(g.upgraded)out.scrap=(out.scrap||0)+1;
      row.out=out;
    }
    return rows;
  }
  function salvageOptions(s,side){
    const rows=keys.flatMap(item=>recycleRows(s,side,item).map(row=>({...row,item})));
    return groupByQuality(rows);
  }
  function groupByQuality(rows){
    const byQuality=G.tiers.map(()=>[]);
    rows.forEach(({item,gear},i)=>{
      if(equipment(item))byQuality[gear.quality||0].push(i);
    });
    return {rows,byQuality};
  }
  function recyclePlan(s,side,picks){
    if(!Array.isArray(picks)||!picks.length)return {reason:'请选择要拆解的物品'};
    const store=side==='bag'?s.bag:s,after={...store},out={},seen=new Set(),remove=[];
    let quantity=0,valuable=false;
    const cache=new Map();
    for(const pick of picks){
      const {item,token,amount}=pick||{};
      if(!cache.has(item))cache.set(item,new Map(recycleRows(s,side,item).map(v=>[v.token,v])));
      const row=cache.get(item).get(token);
      if(!row||seen.has(token)||!Number.isSafeInteger(amount)||amount<1||amount>row.count)return {reason:'物品已变动，请重新选择'};
      seen.add(token);
      const {gear:g,index}=row;
      valuable||=!!(g.quality>=2||g.mod||g.grip||g.upgraded);
      after[item]-=amount;
      if(total(s,item)-store[item]+after[item]<reserved(s,item))return {reason:items[item][0]+' 要留给委托'};
      if(index>=0)remove.push({item,index});
      quantity+=amount;
      for(const [k,n] of Object.entries(row.out))out[k]=(out[k]||0)+n*amount;
    }
    const full=side==='bag'&&!fits({...s,bag:after},out);
    if(!Object.entries(out).every(([k,n])=>count(stock(after,k)+n)))return {reason:'材料数量异常'};
    return {out,quantity,valuable,remove,reason:full?'背包放不下拆解材料':''};
  }
  function recycle(s,p,note){
    const side=p?.side,picks=p?.picks===undefined?[p]:p.picks;
    const {reason,out,remove,quantity}=recyclePlan(s,side,picks);
    if(reason)return reason;
    const store=side==='bag'?s.bag:s;
    for(const {item,index} of remove.sort((a,b)=>b.index-a.index))s.base.gear[side][item].splice(index,1);
    for(const {item,amount} of picks)store[item]-=amount;
    add(store,out);s.base.order[side]=slots(s,side);
    note(s,'已拆解 '+(picks.length===1?items[picks[0].item][0]+' ×'+quantity:quantity+' 件')+'　'+(side==='bag'?'背包':'储物柜')+'获得 '+text(out),'good');
    return '';
  }
  // The web shop and the market both spend the original balance. No migration grant.
  const merchant={name:'周岚',rect:[201,175,45,57]};
  // Rebuild the same daily catalog for rendering, payment and save validation.
  function randomStream(seed){
    return ()=>{
      seed=(seed+0x6d2b79f5)>>>0;
      let x=Math.imul(seed^(seed>>>15),seed|1);
      x^=x+Math.imul(x^(x>>>7),x|61);
      return ((x^(x>>>14))>>>0)/4294967296;
    };
  }
  function shuffled(list,rng){
    const a=list.slice();
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const difficulty=['简单','普通','困难','高危'];
  const contracts={
    letters:{tier:0,event:'scout',title:'散落的清单',goal:2,reward:6,detail:'在 404 外翻找 2 个新容器，核对沿路的货单。'},
    pockets:{tier:0,event:'body',icon:'cloth',title:'失联的店员',goal:1,reward:8,detail:'现场搜身 1 具未翻找过的感染者遗体。'},
    spare:{tier:0,icon:'scrap',title:'修好推车',need:{scrap:2},reward:7},
    parcel:{tier:1,icon:'tape',title:'加封货箱',need:{wood:2,tape:1},reward:13},
    signal:{tier:1,event:'body',icon:'wire',title:'寻找识别牌',goal:2,reward:14,detail:'现场搜身 2 具新的感染者遗体。'},
    tally:{tier:1,event:'scout',title:'沿路补货',goal:5,reward:13,detail:'在 404 外翻找 5 个新容器。'},
    indoor:{tier:2,event:'indoor',title:'挨户清点',goal:4,reward:19,detail:'进入建筑的独立房间，翻找 4 个新容器。'},
    watch:{tier:2,event:'clear',icon:'bat',title:'守住卸货点',goal:4,reward:22,detail:'接单后击杀 4 只感染者，地点不限。'},
    kitchen:{tier:2,icon:'fried',title:'夜班加餐',need:{fried:2,water:1},reward:18},
    big:{tier:3,event:'boss',icon:'axe',title:'斩首行动',goal:1,reward:45,detail:'接单后击杀 1 只首领。'},
    escort:{tier:3,event:'elite',icon:'vest',title:'重开商路',goal:2,reward:38,detail:'接单后击杀 2 只精英或首领。'},
    powergrid:{tier:3,icon:'panel',title:'恢复供电',need:{panel:1,wire:2,battery:1},reward:33},
    salvage:{tier:3,event:'body',icon:'helmet',title:'巡查失踪车队',goal:5,reward:30,detail:'搜身 5 具新的感染者遗体。'},
    scout:{tier:0,event:'scout',title:'沿街盘点',goal:3,reward:8,
      detail:'在 404 外现场翻找 3 个新容器。每个容器首次翻出物品时计一次，搜身和隔空收仓不计。'},
    clear:{tier:1,event:'clear',title:'清理送货路',icon:'axe',goal:2,reward:12,
      detail:'接单后击杀 2 只感染者。地点不限，击杀就算进度，尸体还可以搜身。'},
    power:{tier:2,title:'停电的冷柜',icon:'battery',need:{wire:2,battery:1},reward:16,
      detail:'交付电线 ×2 和电池 ×1。合计背包和储物柜，先扣背包。楼梯间、修车棚可找到材料。'}
  };
  function boardIds(s){
    const {contracts:ledger={},marketSeed:seed}=s.base;
    const ids=seed===undefined?['scout','clear','power']:[];
    for(let tier=ids.length;tier<difficulty.length;tier++){
      const deck=shuffled(Object.keys(contracts).filter(id=>contracts[id].tier===tier),
        randomStream((seed||0)^Math.imul(tier+1,0x9e3779b9)));
      // Alternate disjoint halves so yesterday's offer cannot repeat.
      const rng=randomStream((seed||0)^Math.imul(s.day,0x7f4a7c15)^Math.imul(tier+1,0x85ebca6b));
      const choices=deck.filter((_,i)=>i%2===(s.day-1)%2);
      const distinct=choices.filter(id=>!contracts[id].event||!ids.some(k=>contracts[k].event===contracts[id].event));
      const pool=distinct.length?distinct:choices;
      ids.push(pool[Math.floor(rng()*pool.length)]);
    }
    return [...new Set([...ids,...Object.keys(ledger)])];
  }
  function contractRows(s){
    return boardIds(s).map(id=>{
      const job=contracts[id];
      const progress=s.base.contracts?.[id],paid=progress==='paid',active=!paid&&progress!==undefined;
      const payment=job.need?plan(s,job.need,{},true):null;
      const ready=active&&(payment?!payment.reason:progress===job.goal);
      const detail=job.detail||'交付 '+text(job.need)+'。合计背包和储物柜，先扣背包。';
      return {...job,id,detail,difficulty:difficulty[job.tier],progress,active,ready,paid,payment};
    });
  }
  function advanceContract(s,event){
    const ledger=s.base.contracts||{};
    for(const id of Object.keys(ledger)){
      const job=contracts[id];
      if(job.event===event&&Number.isInteger(ledger[id])&&ledger[id]<job.goal)ledger[id]++;
    }
  }
  function reserved(s,item){
    let n=0;
    for(const [id,status] of Object.entries(s.base.contracts||{})){
      if(status!=='paid')n+=contracts[id].need?.[item]||0;
    }
    for(const [id,v] of Object.entries(L.people))if(s.life.stories[id]==='accepted')n+=v.need[item]||0;
    return n;
  }
  function contract(s,p,note){
    const row=contractRows(s).find(v=>v.id===p.id);
    if(!row||row.paid||p.day!==s.day)return '委托已更新，请重新查看';
    if(p.op==='accept'&&!row.active){
      (s.base.contracts??={})[row.id]=0;
      note(s,'已接委托 · '+row.title+'　背包可查看进度','good');
      return '';
    }
    if(p.op!=='claim'||!row.ready)return '尚未满足委托条件';
    if(!count(s.base.credit+row.reward))return '金币数量异常';
    if(row.payment)spend(s,row.payment);
    s.base.contracts[row.id]='paid';
    s.base.credit+=row.reward;
    note(s,row.title+' · '+(row.need?'已交付 '+text(row.need)+'　':'')+'金币 +'+row.reward,'good');
    return '';
  }
  function atMarket(s){
    const p=s.position,[x,y,w,h]=merchant.rect;
    return s.zone==='market'&&!s.search.inside&&p?.zone===s.zone&&p.room===''&&
      Math.hypot(Math.max(0,x-p.x,p.x-x-w),Math.max(0,y-p.y,p.y-y-h))<=53;
  }
  const shopQuality=r=>r<.48?0:r<.76?1:r<.91?2:r<.98?3:4;
  function offers(s){
    const seed=s.base.marketSeed,day=s.day;
    const rng=randomStream((seed||0)^Math.imul(day,0x85ebca6b));
    const supply=[['food',4,4],['water',3,5],['medicine',6,3],['seed',3,4],['cloth',4,3],['scrap',5,3],
      ['tape',6,3],['wood',4,3]];
    const legacy=seed===undefined;
    function choose(pool,n){
      const list=shuffled(pool,rng);
      if(legacy)list.unshift(...list.splice(list.indexOf(pool[(day-1)%pool.length]),1));
      return list.slice(0,n);
    }
    function qualityRows(pool,n,prices,prefix=''){
      return choose(pool,n).map((id,i)=>{
        const q=legacy&&!prefix&&!i?1:shopQuality(rng());
        return [prefix+id,prices[q],1,q];
      });
    }
    const parts=choose(['blade','shaft','core','joint'],3).map((k,i)=>[k,10,i?1:2]);
    parts.push(rng()<.5?['panel',22,1]:['filter',14,1]);
    return [...supply,...qualityRows(weapons,4,[16,24,38,60,96]),...qualityRows(G.slots,3,[12,18,30,48,80]),
      ...qualityRows(Object.keys(L.skills),4,[10,17,27,45,75],'book:'),...parts];
  }
  const rates={food:2,water:1,medicine:3,scrap:2,rice:2,greens:1,fish:3,soup:3,coffee:3,can:4,herb:2,kit:6,
    wood:2,cloth:2,wire:3,battery:5,seed:1,filter:6,panel:10,tape:3,fried:4,stew:5,wrap:4,joint:5,blade:5,core:5,shaft:5};
  function marketRows(s,mode){
    const trade=s.base.trade||{};
    if(mode==='buy')return offers(s).map(([item,price,n,quality=0])=>{
      const left=n-(trade[item]||0);
      const book=item.startsWith('book:')?item.slice(5):null;
      const category=book?'books':weapons.includes(item)?'weapon':G.slots.includes(item)?'armor':
        Object.hasOwn(G.items,item)||item==='filter'||item==='panel'?'parts':'supply';
      return {item,book,category,price,left,quality,token:JSON.stringify([s.day,item,left,quality,price]),
        max:book||fits(s,{[item]:1})?Math.min(left,Math.floor(s.base.credit/price)):0};
    });
    if(mode!=='sell')return [];
    return keys.flatMap(item=>{
      const n=s.bag[item];
      if(!n||s.base.itemLocks?.includes(item))return [];
      if(weapons.includes(item)||G.slots.includes(item)){
        return recycleRows(s,'bag',item).map(({gear,token,count,index})=>{
          const quality=gear.quality||0,base=(weapons.includes(item)?7:5)+quality*5+(gear.mod?3:0)+(gear.upgraded?2:0);
          const max=weapons.includes(item)?G.grade(gear).max:100;
          return {item,price:Math.max(1,Math.floor(base*gear.durability/max)),max:count,gear,index,quality,token};
        });
      }
      // Keep the supplies promised to survivors, taking account of the dorm stock.
      const promised=reserved(s,item);
      const max=Math.min(n,Math.max(0,total(s,item)-promised));
      return [{item,price:rates[item],max,token:JSON.stringify([s.day,item,n,max])}];
    });
  }
  function saleOptions(s){
    return groupByQuality(marketRows(s,'sell').filter(row=>row.gear&&row.max>0)
      .map(row=>({...row,count:row.max})));
  }
  // Recompute every offer at checkout. A stale or duplicate row cancels the entire sale.
  function salePlan(s,picks){
    if(!Array.isArray(picks)||!picks.length)return {reason:'请选择要出售的装备'};
    const offers=new Map(saleOptions(s).rows.map(row=>[row.token,row])),remove=[],sold={};
    let sum=0,quantity=0,valuable=false;
    for(const pick of picks){
      const {item,token,amount}=pick||{},row=offers.get(token);
      if(!row||row.item!==item||!Number.isSafeInteger(amount)||amount<1||amount>row.max)
        return {reason:'装备或数量已变动，请重新选择'};
      offers.delete(token);
      const {gear,index,price}=row;
      sold[item]=(sold[item]||0)+amount;
      if(total(s,item)-sold[item]<reserved(s,item))return {reason:items[item][0]+' 要留给委托'};
      if(index>=0)remove.push({item,index});
      valuable||=!!(gear.quality>=2||gear.mod||gear.grip||gear.upgraded);
      sum+=price*amount;quantity+=amount;
    }
    if(!count(sum)||!count(s.base.credit+sum))return {reason:'金币数量异常'};
    return {sum,quantity,valuable,remove,sold};
  }
  function sellEquipment(s,picks,note){
    const {reason,sum,quantity,remove,sold}=salePlan(s,picks);
    if(reason)return reason;
    // Remove individual records from the end, preserving locked and unselected copies.
    for(const {item,index} of remove.sort((a,b)=>b.index-a.index))s.base.gear.bag[item].splice(index,1);
    for(const [item,n] of Object.entries(sold))s.bag[item]-=n;
    s.base.credit+=sum;s.base.order.bag=slots(s,'bag');
    note(s,'已售出装备 ×'+quantity+'　金币 +'+sum,'good');
    return '';
  }
  function exchange(s,p,note){
    if(!atMarket(s))return '请靠近校门超市的商人';
    if(p?.mode==='contract')return contract(s,p,note);
    if(p?.mode==='sellGear')return sellEquipment(s,p.picks,note);
    const {mode,token,amount}=p||{};
    const row=marketRows(s,mode).find(v=>v.token===token);
    if(!row||!Number.isSafeInteger(amount)||amount<=0||amount>row.max)return '库存、背包空间或金币不足，请重新确认';
    const {item,price,quality,index}=row,sum=price*amount,b=s.base;
    const buy=mode==='buy',balance=b.credit+(buy?-sum:sum);
    if(!count(sum)||!count(balance))return '金币数量异常';
    if(buy){
      if(!count(stock(s.bag,item)+amount))return '背包数量异常';
      if(row.book){
        if(!count((s.life.books[row.book]?.[quality]||0)+1))return '技能书数量异常';
        L.learn(s,{id:row.book,q:quality});
      }else receive(s,false,item,amount,quality);
      b.trade??={};b.trade[item]=(b.trade[item]||0)+amount;
    }else{
      if(index>=0)b.gear.bag[item].splice(index,1);
      s.bag[item]-=amount;
    }
    b.credit=balance;b.order.bag=slots(s,'bag');
    const label=row.book?'已收入技能书 · '+G.tiers[quality].name+' '+L.skills[row.book][0]:(buy?'已放入背包 · ':'已售出 · ')+items[item][0];
    note(s,label+' ×'+amount+'　金币 '+(buy?'−':'+')+sum,'good');
    return '';
  }
  function validGear(k,list,quantity){
    if(!Array.isArray(list)||list.length>quantity)return false;
    if(G.slots.includes(k)){
      if(list.some(v=>!v||!count(v.durability)||v.durability>100||v.locked!==undefined&&v.locked!==true||Object.keys(v).some(key=>!['durability','quality','locked'].includes(key))||v.quality!==undefined&&!G.validQuality(v.quality)))return false;
    }else if(!weapons.includes(k)||list.some(v=>!validWeapon(k,v)||
      Object.keys(v).some(key=>!['durability','upgraded','grip','quality','mod','locked'].includes(key))))return false;
    return true;
  }
  function valid(s,areas){
    const b=s.base;
    if(!b||!count(b.credit)||!count(b.help)||typeof b.signal!=='boolean'||(b.ending!==''&&!Object.hasOwn(endings,b.ending)))return false;
    if(b.marketSeed!==undefined&&(!count(b.marketSeed)||b.marketSeed>0xffffffff))return false;
    if(b.meals!==undefined&&(!b.meals||typeof b.meals!=='object'||Array.isArray(b.meals)||
      !Object.entries(b.meals).every(([k,v])=>v&&Object.hasOwn(meals,v.item)&&meals[v.item][0]===k&&
        Number.isFinite(v.until)&&v.until>L.time(s)&&v.until<=L.time(s)+meals[v.item][2]&&Number.isInteger(v.until*2))))return false;
    if(b.contracts!==undefined&&(!b.contracts||typeof b.contracts!=='object'||Array.isArray(b.contracts)||
      !Object.entries(b.contracts).every(([id,n])=>Object.hasOwn(contracts,id)&&(n==='paid'||count(n)&&n<=(contracts[id].goal||0)))))return false;
    if(b.trade!==undefined&&(!b.trade||typeof b.trade!=='object'||Array.isArray(b.trade)||
      !Object.entries(b.trade).every(([k,n])=>count(n)&&offers(s).some(([item,,limit])=>k===item&&n<=limit))))return false;
    if(!Array.isArray(b.built)||b.built.some(id=>!recipes[id]?.[4])||!Array.isArray(b.bought)||b.bought.some(n=>!Number.isInteger(n)||!deals[n]))return false;
    if(b.loadout!==undefined&&(!b.loadout||typeof b.loadout!=='object'||Object.entries(b.loadout).some(([k,n])=>!keys.includes(k)||!count(n))))return false;
    if(!validWeapon(s.weapon,s))return false;
    if(b.itemLocks!==undefined&&(!Array.isArray(b.itemLocks)||new Set(b.itemLocks).size!==b.itemLocks.length||
      b.itemLocks.some(k=>!keys.includes(k)||equipment(k))))return false;
    if(s.armorLocks!==undefined&&(!s.armorLocks||typeof s.armorLocks!=='object'||Array.isArray(s.armorLocks)||
      Object.entries(s.armorLocks).some(([k,v])=>!G.slots.includes(k)||s.armor?.[k]===undefined||v!==true)))return false;
    if(s.armor!==undefined&&(!s.armor||typeof s.armor!=='object'||Array.isArray(s.armor)||
      Object.entries(s.armor).some(([k,n])=>!G.slots.includes(k)||!count(n)||n>100)))return false;
    if(s.armorQuality!==undefined&&(!s.armorQuality||Object.entries(s.armorQuality).some(([k,q])=>!G.slots.includes(k)||s.armor?.[k]===undefined||!G.validQuality(q))))return false;
    if(b.gear!==undefined){
      for(const side of ['home','bag']){
        const stacks=b.gear?.[side],store=side==='home'?s:s.bag;
        if(!stacks||typeof stacks!=='object'||Array.isArray(stacks))return false;
        for(const [k,list] of Object.entries(stacks)){
          if(!validGear(k,list,store[k]||0))return false;
        }
      }
    }
    for(const id of ['home','bag']){
      const order=b.order?.[id];
      if(!Array.isArray(order)||order.length>keys.length||order.some(k=>k!==null&&!keys.includes(k)))return false;
      const placed=order.filter(Boolean);
      if(new Set(placed).size!==placed.length)return false;
    }
    for(const c of [b.refresh,b.daily])if(!c||typeof c!=='object'||Object.entries(c).some(([id,n])=>!Object.hasOwn(areas,id)||!count(n)))return false;
    return !Object.keys(s.bag).some(k=>!keys.includes(k)||!count(s.bag[k]))&&keys.every(k=>s[k]===undefined||count(s[k]))&&fits(s,{});
  }
  const circuits=['tower','pump','metro','lab'];
  function flip(mask,i){
    for(let j=0;j<6;j++)if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1)mask^=1<<j;
    return mask;
  }
  function signal(s){
    const i=(s.day+circuits.indexOf(s.zone))%6;
    return flip(flip(63,i),(i+2)%6);
  }
  function activity(s){
    const place=sites[s.zone];if(!place)return null;
    const [,,,,name,need,gain]=place;
    const reason=s.threat?'先脱离追击':s.zone==='pier'&&s.energy<6?'体力不足，需要 6 点':s.zone!=='pier'&&s.base.daily[s.zone]===s.day?'明天再来':!have(s.bag,need)?'背包需要 '+text(need):!fits(s,gain)?'背包材料格已满':'';
    return {name,need,gain,reason};
  }
  // Validate before charging time. Failed attempts leave the caller's save untouched.
  function handle(s,id,p,{cost,note,marks}){
    const home=s.zone==='dorm',b=s.base,bag=s.bag;
    if(s.combat||s.encounter||s.threat)return '脱离遭遇后再操作';
    if(id==='trade')return exchange(s,p,note);
    if(id==='lockItem')return lockItem(s,p);
    if(id==='dress'){
      const {part,value}=p||{};
      if(!['coat','tint','pants','shoes','eyes'].includes(part)||!count(value)||value>=L.looks[part].length-1)return '无效衣装';
      (s.appearance??={})[part]=value;
      return '';
    }
    if(id==='site'){
      const a=activity(s);if(!a||a.reason)return a?.reason||'这里没有这项活动';
      if(s.zone==='pier'&&(!Number.isFinite(p?.float)||p.float<0||p.float>1))return '请先抛竿，再提竿';
      const gain={...a.gain};
      if(s.zone==='pier'&&Number.isFinite(p?.float)&&Math.abs(p.float-.5)<=.15)gain.fish+=2;
      if(circuits.includes(s.zone)&&Array.isArray(p?.moves)&&p.moves.every(i=>Number.isInteger(i)&&i>=0&&i<6)&&p.moves.reduce(flip,signal(s))===63)
        gain[Object.keys(gain)[0]]++;
      add(bag,a.need,-1);cost(s,1,6);add(bag,gain);b.daily[s.zone]=s.day;
      if(s.zone==='camp')b.help++;
      if(s.zone==='tower')b.signal=true;
      note(s,a.name+' · '+text(gain),'good');return '';
    }
    if(id==='order'){
      if(!['home','bag'].includes(p?.store)||!keys.includes(p.from))return '无法调整格子';
      const next=slots(s,p.store),x=next.indexOf(p.from);
      const y=Number.isInteger(p.index)?p.index:keys.includes(p.to)?next.indexOf(p.to):-1;
      if(x<0||y<0||y>=next.length)return '无效格子';
      [next[x],next[y]]=[next[y],next[x]];b.order[p.store]=next;return '';
    }
    if(id==='use'){
      const from=p?.store==='bag'?bag:home&&p?.store==='home'?s:null,k=p?.item;
      if(!from||!keys.includes(k)||!from[k]||items[k].length<4)return '物品不可用';
      const heal=k==='medicine'&&s.character==='medic'?44:items[k][2],energy=items[k][3];
      const buff=meals[k],canBoost=buff&&effect(s,buff[0])<buff[1];
      if(!canBoost&&(!drinks[k]||s.thirst===0)&&(!nutrition[k]||s.satiety>=100)&&(!heal||s.hp>=100)&&(!energy||s.energy>=100))return '当前无需使用';
      from[k]--;
      feed(s,nutrition[k]||0);
      s.thirst=Math.max(0,s.thirst-(drinks[k]||0));
      const bonus=savor(s,k);
      s.hp+=heal;s.energy+=energy;note(s,items[k][0]+' −1'+(bonus?'　'+bonus:''),'good');return '';
    }
    if(id==='recycle')return recycle(s,p,note);
    if(id==='armor')return armorAction(s,p,cost,note);
    if(id==='equipLoot')return equipLoot(s,p);
    if(!home)return '请在 404 操作';
    if(id==='service')return service(s,p,cost,note);
    if(id==='depositAll'){
      const stacks=slots(s,'bag').filter(Boolean);
      if(!stacks.length)return '背包是空的';
      for(const item of stacks){
        const reason=transfer(s,'unpack',{item,amount:bag[item]});
        if(reason)return reason;
      }
      return '';
    }
    if(id==='pack'||id==='unpack')return transfer(s,id,p);
    if(id==='make'){
      if(!Object.hasOwn(recipes,p)||b.built.includes(p))return '无法重复建设';
      const [name,need,out,info,once]=recipes[p];
      const dish=Object.hasOwn(cooking,p),payment=dish?kitchen(s,p,marks):plan(s,need);
      if(payment.reason)return payment.reason;
      if(p==='patch'&&s.door>=100)return '门防已满';
      spend(s,payment);
      if(weapons.includes(p)){
        cost(s,1,5);receive(s,true,p,1,0);note(s,name+' · 普通品质，已放入储物柜','good');return '';
      }
      cost(s,once?1:.5,once?4:0);
      if(dish){
        add(bag,payment.out);
        note(s,(payment.hits===2?'火候正好，多做一份！':'')+name+' · '+text(payment.out)+' 已放入背包','good');return '';
      }
      if(once)b.built.push(p);
      if(p==='patch')s.door+=30;
      add(s,out);note(s,name+' · '+(info||text(out)),'good');return '';
    }
    if(id==='buy'){
      if(!Number.isInteger(p)||!deals[p]||!hours(s)||b.bought.includes(p))return '已售完或集市已关闭';
      const [n,out]=deals[p];if(b.credit<n)return '金币不足';
      b.credit-=n;b.bought.push(p);add(s,out);note(s,'校园团购 · '+text(out),'good');return '';
    }
    if(id==='epilogue'&&endingReady(s,p)){
      b.ending=p;note(s,endings[p][1],'choice');return '';
    }
    return '当前不可用';
  }
  const api={G,saleOptions,salePlan,salvageOptions,equipment,gearRows,lockCount,effect,savor,digest,mealText,foodInfo,recyclePlan,merchant,shopQuality,advanceContract,contractRows,marketRows,atMarket,forge,total,plan,spend,cooking,kitchen,recycleRows,takeGear,putGear,validGear,receive,workshop,jobs,weapons,nextGear,slots,drinks,nutrition,feed,circuits,flip,signal,items,keys,basic,sites,layout,expand,route,recipes,deals,endings,endingReady,fresh,limit,hours,add,fits,have,text,bonus,mark,dawn,valid,activity,handle};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.District=api;
})(globalThis);
