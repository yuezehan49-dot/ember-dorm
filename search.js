// Each opened container keeps its layout and loot until restock.
// Stage 0 closed / 1 covered / 2 identified / 3 collected.
(function(root){
  'use strict';
  const F=typeof module!=='undefined'&&module.exports?require('./floors.js'):root.Floors;
  const L=typeof module!=='undefined'&&module.exports?require('./life.js'):root.Life;
  const designs={
    dorm:['床头抽屉 cloth tape','铁皮衣柜 food water','书桌边架 coffee wire'],
    hall:['值班抽屉 scrap tape','清洁柜 cloth filter','快递架 water food'],
    stairs:['值班抽屉 scrap battery','电表柜 wire scrap','杂物架 tape cloth'],
    roof:['工具柜 scrap tape','蓄水架 water:2 filter','花盆底箱 water seed'],
    yard:['长椅下箱 food cloth','饮料架 water coffee','信报柜 tape seed'],
    clinic:['药品架 medicine herb','急救柜 medicine kit','护士抽屉 medicine cloth'],
    canteen:['留餐架 food:2 water','后厨抽屉 greens rice','保温柜 food:2 can'],
    library:['借阅抽屉 scrap tape','寄存柜 food cloth','旧书架 scrap battery'],
    tower:['检修箱 wire battery','配电柜 wire scrap','备件架 tape cloth'],
    gym:['队员衣柜 cloth coffee','教练抽屉 tape water','器材架 cloth food'],
    market:['收银抽屉 coffee tape','罐头货架 can food','储粮柜 rice:2 greens'],
    lab:['样品架 filter herb','冷藏柜 herb kit','实验抽屉 filter cloth'],
    garage:['工具箱 scrap:2 wire','零件架 scrap tape','维修抽屉 tape battery'],
    metro:['失物柜 battery can','票务抽屉 battery tape','售卖架 can coffee'],
    greenhouse:['育苗架 seed:2 greens','恒温柜 herb greens','园艺箱 seed filter'],
    pier:['渔具箱 cloth wood','晾晒架 fish tape','冷藏柜 fish water'],
    camp:['互助箱 medicine water','帐篷边架 water cloth','补给柜 food herb'],
    park:['园艺箱 wood:2 herb','苗木架 herb seed','杂物柜 wood cloth'],
    pump:['备件柜 filter scrap','饮水架 water:2 wire','泵房抽屉 water tape'],
    farm:['储粮柜 rice:2 seed','风车底箱 wood:2 tape','晾晒架 rice greens'],
    403:['外卖箱 ration water','医药抽屉 medicine food','旧衣柜 scrap:2 water'],
    402:['饼干架 ration water','床头抽屉 medicine food','工具柜 scrap:2 water']
  };
  const pools={
    dorm:['tape','cloth','coffee'],hall:['coffee','battery','cloth'],stairs:['wire','battery','tape'],
    roof:['seed','filter','herb'],yard:['herb','seed','greens'],clinic:['kit','herb','cloth'],
    canteen:['soup','rice','can'],library:['coffee','tape','battery'],tower:['panel','wire','battery'],
    gym:['coffee','cloth','tape'],market:['soup','can','rice'],lab:['kit','filter','herb'],
    garage:['panel','wire','tape'],metro:['battery','coffee','can'],greenhouse:['seed','greens','herb'],
    pier:['fish','cloth','wire'],camp:['kit','soup','can'],park:['wood','seed','herb'],
    pump:['filter','panel','wire'],farm:['rice','seed','greens']
  };
  const positions={
    dorm:[[68,302,143,281],[442,127,422,197],[548,294,463,265]],
    hall:[[91,269,135,242],[213,153,215,203],[439,279,428,232]],
    default:[[167,256,173,222],[52,193,85,208],[551,300,544,247]]
  };
  // Different back walls, benches, loading bays and counters.
  const anchors=[[145,258,165,218],[54,192,88,211],[552,294,544,254],[272,167,268,201],
    [375,296,351,266],[71,281,71,250],[530,186,505,206],[200,176,190,206],[189,262,181,222]];
  const layouts={stairs:[8,1,6],roof:[3,0,2],yard:[0,6,1],clinic:[8,3,2],canteen:[0,5,6],
    library:[8,1,2],tower:[5,3,2],gym:[7,8,6],market:[8,1,6],lab:[1,6,0],garage:[0,2,7],
    metro:[3,0,6],greenhouse:[0,7,2],pier:[5,8,6],camp:[0,6,3],park:[8,2,1],pump:[7,0,6],farm:[1,8,2]};
  for(const [id,v] of Object.entries(F.rooms)){
    positions[id]=v.layout.points;
    if(v.designs){designs[id]=v.designs;pools[id]=pools[v.parent];}
  }
  const catalog={};
  for(const [z,defs] of Object.entries(designs)){
    catalog[z]=defs.map((line,i)=>{
      const [name,...goods]=line.split(' ');
      const kind=name.endsWith('柜')?'locker':name.endsWith('架')?'shelf':name.endsWith('箱')?'case':'drawer';
      const [x,y,tx,ty]=layouts[z]?anchors[layouts[z][i]]:(positions[z]||positions.default)[i];
      return {name,kind,goods,x,y,tx,ty};
    });
  }
  // Bodies are tied to the physical scene, not a room's encounter/refresh key.
  const drops={
    403:['food','water','cloth'],402:['water','tape','medicine'],stairs:['battery','tape'],roof:['seed','herb'],
    yard:['cloth','water'],clinic:['medicine','kit'],canteen:['food','can'],library:['coffee','battery'],
    tower:['wire','battery'],gym:['water','medicine'],market:['can','food'],lab:['kit','filter'],
    garage:['wire','tape'],metro:['battery','coffee'],greenhouse:['seed','greens'],pier:['fish','tape'],
    camp:['medicine','food'],park:['herb','wood'],pump:['filter','water'],farm:['rice','seed']
  };
  const preferred={gym:'bat',garage:'pipe',canteen:'knife',pier:'spear',stairs:'pipe',clinic:'knife',park:'spear'};
  const choose=list=>list[Math.floor(Math.random()*list.length)];
  function stockBox(z,b,D){
    const parent=F.rooms[z]?.parent||z,list=pools[z]||pools[parent];
    const roll=Math.random(),size=roll<.3?2:roll<.65?4:roll<.88?6:9;
    b.steps=Array(size).fill(0);
    b.contents=Array.from({length:size-2},()=>choose(list));
    // Indoor containers can supplement the guaranteed stashes on the main map.
    if(size>2&&F.rooms[z]&&!room(z)&&Math.random()<.4){
      const local=D.G.parts[preferred[parent]];
      b.contents[0]=local&&Math.random()<.6?local:choose(Object.values(D.G.parts));
    }
    if(size>2){
      const weapon=preferred[parent],q=D.G.roll();
      if(q!==null){
        const at=Math.floor(Math.random()*b.contents.length);
        b.contents[at]=weapon&&Math.random()<.55?weapon:choose(D.weapons);
        b.quality=q;
      }
      const armorRank=D.G.roll(),open=b.contents.findIndex(k=>!D.weapons.includes(k));
      if(armorRank!==null&&open>=0){
        b.contents[open]=choose(D.G.slots);b.armorRank=armorRank;
      }
    }
    const q=D.G.roll();
    if(q!==null)b.book={id:choose(Object.keys(L.skills)),q,part:0};
  }
  const validBook=b=>b===undefined||b&&Object.hasOwn(L.skills,b.id)&&Number.isInteger(b.q)&&b.q>=0&&b.q<5&&b.part===0;
  const fresh=()=>({bodies:[],boxes:{},rooms:{},inside:'',met:false});
  const room=z=>z==='402'||z==='403';
  const key=(z,i)=>z+'_'+i;
  const bodies=(s,z=F.inside(s)||s.zone)=>s.search.bodies.filter(b=>b.zone===z);
  function drop(s,variant,point,D){
    const zone=F.inside(s)||s.zone,face=point?.face===-1?-1:1;
    const clamp=(n,min,max)=>Math.max(min,Math.min(max,Math.round(n)));
    const x=clamp((Number.isFinite(point?.x)?point.x:280)+face*28,67,573);
    const y=clamp(Number.isFinite(point?.y)?point.y:242,180,303);
    const others=bodies(s),pool=drops[variant];
    const candidates=[];
    for(let dy=-120;dy<=120;dy+=40)for(let dx=-520;dx<=520;dx+=65){
      const a=x+dx,b=y+dy;
      if(a<67||a>573||b<180||b>303)continue;
      const overlap=others.some(o=>Math.abs(a-o.x)<63&&Math.abs(b-o.y)<38);
      const furniture=catalog[zone].some(o=>Math.abs(a-o.x)<54&&Math.abs(b-o.y)<43);
      const score=Math.hypot(dx,dy)+(overlap?1000:0)+(furniture?70:0);
      candidates.push({x:a,y:b,score});
    }
    const pos=candidates.sort((a,b)=>a.score-b.score)[0];
    const body={id:'body'+s.kills,zone,variant,face,x:pos.x,y:pos.y,item:choose(pool),steps:[0,0]};
    if(['elite','boss'].includes(s.threat)){
      const boss=s.threat==='boss',rank=()=>boss?(Math.random()<.05?4:Math.random()<.45?3:2):Math.random()<.4?2:1;
      body.rank=s.threat;
      body.contents=[choose(D.weapons),choose(D.G.slots)];
      body.quality=rank();body.armorRank=rank();
      if(boss)body.contents.push('kit',choose(Object.values(D.G.parts)));
      body.book={id:choose(Object.keys(L.skills)),q:rank(),part:0};
      body.steps=Array(body.contents.length+2).fill(0);
    }
    s.search.bodies.push(body);
  }
  // Player caches have a separate lifetime from randomly replenished loot.
  const cacheKey=(z,i)=>typeof i==='string'?i:key(z,i);
  const stash=(s,z,i)=>s.search.stashes?.[cacheKey(z,i)]||{};
  const stored=(s,z,i)=>Object.keys(stash(s,z,i));
  function transfer(s,z,i,k,put,D){
    if(!D.keys.includes(k)||D.basic.includes(k))return '请选择通用格物资';
    const id=cacheKey(z,i),items=stash(s,z,i),entry=items[k];
    if(put){
      const n=s.bag[k];
      if(!n)return '背包里没有这件物品';
      if(!entry&&Object.keys(items).length>=5)return '暂存格已满';
      const records=D.takeGear(s,'bag',k,n);
      items[k]={n:(entry?.n||0)+n,gear:(entry?.gear||[]).concat(records)};
      (s.search.stashes??={})[id]=items;
      s.bag[k]=0;
    }else{
      if(!entry)return '这里没有这件物品';
      if(!D.fits(s,{[k]:entry.n}))return '通用格已满，先暂存一叠物品';
      D.add(s.bag,{[k]:entry.n});
      D.putGear(s,'bag',k,entry.gear);
      delete items[k];
      if(!Object.keys(items).length)delete s.search.stashes[id];
    }
    s.base.order.bag=D.slots(s,'bag');
    return '';
  }
  function bodySpots(s,profiles){
    return bodies(s).map(b=>({id:b.id,x:b.x,y:b.y-7,tx:b.x,ty:b.y,rect:[b.x-34,b.y-19,68,35],
      name:stored(s,b.zone,b.id).length?'搜身 · 有暂存':empty(b)?'已搜空':(b.rank==='boss'?'首领':b.rank?'精英':'')+'搜身 · '+profiles[b.variant].name}));
  }
  function box(s,z,i){
    if(typeof i==='string')return s.search.bodies.find(b=>b.id===i&&b.zone===z);
    return s.search?.boxes[key(z,i)] || {steps:s.taken?.includes(z)?[3,3]:[0,0],day:s.base?.refresh[z]||0};
  }
  const empty=b=>b.steps.every(n=>n===3);
  const count=(s,z)=>catalog[z].filter((_,i)=>empty(box(s,z,i))).length;
  // Share the visible furniture footprint between drawing, pointer clicks and E.
  const height=kind=>kind==='locker'?58:kind==='shelf'?44:32;
  function spots(s){
    const place=F.inside(s)||s.zone;
    return catalog[place].map(({name,kind,x,y,tx,ty},i)=>{
      const b=box(s,place,i);
      return {id:'cache'+i,rect:[x-24,y-height(kind)/2,48,height(kind)+2],name:name+(stored(s,place,i).length?' · 有暂存':empty(b)?' · 空':b.steps.some(Boolean)?' · 未取完':''),x,y,tx,ty};
    });
  }
  function loot(s,z,i,j){
    if(typeof i==='string'&&j<2)return [j?box(s,z,i).item:'scrap',1];
    const b=box(s,z,i);
    if(j>=2)return [b.contents[j-2],1];
    const pocket=b.pocket;
    if(pocket?.part===j&&pocket.exposed)return [pocket.item,1];
    const [type,n]=catalog[z][i].goods[j].split(':');
    if(type==='ration')return ['food',s.search.rooms[z]-1];
    return [type,Number(n||1)+Number(box(s,z,i).extra===j)];
  }
  const fastNoise=s=>s.power?.id==='hush'&&s.power.day===s.day?s.noise:Math.min(100,s.noise+32);
  function dawn(s){
    s.search.bodies=s.search.bodies.filter(b=>!empty(b)||stored(s,b.zone,b.id).length);
    for(const [id,b] of Object.entries(s.search.boxes)){
      if(!b.day||b.day>s.day)continue;
      const z=id.split('_')[0];
      delete s.search.boxes[id];
      s.taken=s.taken.filter(k=>k!==z);
      delete s.base.refresh[z];
    }
  }
  function deposits(s,z){
    return [...catalog[z].map((d,i)=>[d.name,i]),...bodies(s,z).map(b=>['搜身',b.id])]
      .flatMap(([name,i])=>stored(s,z,i).map(item=>({name,item,n:stash(s,z,i)[item].n})));
  }
  function seen(s,z){
    const known=[];
    catalog[z].forEach((d,i)=>box(s,z,i).steps.forEach((step,j)=>{
      if(step===2)known.push(loot(s,z,i,j)[0]);
    }));
    for(const b of bodies(s,z))b.steps.forEach((v,j)=>{if(v===2)known.push(loot(s,z,b.id,j)[0]);});
    return [...new Set(known)];
  }
  // The same progression drives buttons and the timed one-container sweep.
  function hasBook(b,j){
    return b.book?.part===j&&!(b.pocket?.part===j&&b.pocket.exposed);
  }
  // One roll per untouched container. The first opened slot persists even on a miss.
  const coinTable={box:[.22,1,3],normal:[.35,2,4],elite:[.75,6,10],boss:[.95,15,24]};
  function hideCoins(b,kind){
    const [chance,min,max]=coinTable[kind];
    if(Math.random()<chance)b.coins={
      part:Math.floor(Math.random()*b.steps.length),
      amount:min+Math.floor(Math.random()*(max-min+1))
    };
  }
  function validCoins(b,kind){
    if(b.coins===undefined)return true;
    const {part,amount}=b.coins||{},[,min,max]=coinTable[kind];
    return Number.isInteger(part)&&[0,1].includes(b.steps[part])&&b.steps.some(Boolean)&&
      !(b.pocket?.exposed&&b.pocket.part===part)&&Number.isInteger(amount)&&amount>=min&&amount<=max;
  }
  function nextPart(s,z,i,home,D){
    const b=box(s,z,i);
    for(const step of [0,1,2]){
      const j=b.steps.findIndex((v,j)=>v===step&&(v!==2||home||supplyFits(j)));
      if(j!==-1)return j;
    }
    return -1;
    function supplyFits(j){
      const [k,n]=loot(s,z,i,j);
      return hasBook(b,j)||D.fits(s,{[k]:n});
    }
  }
  function handle(s,id,p,D,cost){
    const {zone:z,box:i,part:j,remote=false}=p||{};
    const body=typeof i==='string'&&box(s,z,i);
    if(body&&remote)return '只能在现场搜身';
    if(typeof remote!=='boolean'||typeof z!=='string'||!Object.hasOwn(catalog,z)||(!body&&![0,1,2].includes(i))||!Number.isInteger(j)||j<0)return '找不到这个格子';
    const a=s.search;
    if(s.combat||s.encounter||s.threat)return '先脱离追击';
    if(a.inside?z!==a.inside||remote:remote?s.power?.id!=='vault'||s.power.day!==s.day||s.power.remote!==z:z!==s.zone)return '够不到这里';
    if(id==='stow'||id==='retrieve'){
      if(remote||z==='dorm')return '只能在现场暂存';
      return transfer(s,z,i,p.item,id==='stow',D);
    }
    const b=box(s,z,i);
    if(!body&&!a.boxes[key(z,i)]&&!empty(b)){
      if(j>1)return '请先查看容器';
      stockBox(z,b,D);
      if(z==='dorm'&&i===2&&!s.life.tutorial){b.book={id:'bolt',q:0,part:0};s.life.tutorial=true;}
      a.boxes[key(z,i)]=b;
      // A small chance of a double stack, rolled only once, persisted on opening.
      const bonus=Math.random()<.5?0:1;
      if(!room(z)&&!D.basic.includes(loot(s,z,i,bonus)[0])&&Math.random()<.24)b.extra=bonus;
      const special=D.G.caches[key(z,i)];
      if(special)b.pocket={part:1,item:special,exposed:false};
      else if(!room(z)&&Math.random()<.32){
        const list=pools[z];
        b.pocket={part:Math.random()<.5?0:1,item:list[Math.floor(Math.random()*list.length)],exposed:false};
      }
    }
    if(j>=b.steps.length)return '找不到这个格子';
    if(id==='inspectBox')return '';
    if(b.steps[j]!==['unseal','uncover','pick'].indexOf(id))return '这一格已经变了';
    if(id==='unseal'&&!b.steps.some(Boolean)){
      hideCoins(b,body?body.rank||'normal':'box');
      if(!body&&!remote&&!room(z)&&z!=='dorm'){
        if(p.fast===true)s.noise=fastNoise(s);
        else cost(s,.5,0);
      }
    }
    if(id==='uncover'){
      if(b.coins?.part===j){
        if(!Number.isSafeInteger(s.base.credit+b.coins.amount))return '金币数量异常';
        s.base.credit+=b.coins.amount;
        delete b.coins;
      }
      if(!remote&&z!=='dorm'&&!b.pocket?.exposed&&b.steps.every(n=>n<2)){
        D.advanceContract(s,body?'body':'scout');
        if(!body&&s.search.inside)D.advanceContract(s,'indoor');
      }
    }
    if(id==='pick'){
      const [k,n]=loot(s,z,i,j),goods={[k]:n},home=remote||z==='dorm';
      const full=!home&&!D.fits(s,goods);
      if(hasBook(b,j)){
        L.learn(s,b.book);
        delete b.book;
        if(full)return ''; // A learned skill takes no space. Leave the physical item untouched.
      }
      if(full)return '通用格已满，点右侧背包物品可在这里暂存。';
      D.receive(s,home,k,n,D.G.slots.includes(k)?(j>=2?b.armorRank:0):b.quality);
      if(b.pocket?.part===j&&!b.pocket.exposed){
        b.pocket.exposed=true;b.steps[j]=1;
        return '';
      }
    }
    b.steps[j]++;
    if(!body&&empty(b)&&!room(z)){
      b.day=s.day+2;
      if(!F.rooms[z]&&count(s,z)===3){
        D.mark(s,z);
        s.base.refresh[z]=Math.min(...catalog[z].map((_,idx)=>box(s,z,idx).day));
      }
    }
    return '';
  }
  function valid(s,areas,D){
    const a=s.search;
    if(!a||!a.rooms||!a.boxes||typeof a.rooms!=='object'||typeof a.boxes!=='object'||typeof a.met!=='boolean')return false;
    if(!Array.isArray(a.bodies)||a.bodies.length>s.kills)return false;
    const ids=new Set();
    for(const b of a.bodies){
      if(!b||!validBook(b.book))return false;
      if(b.rank){
        if(!['boss','elite'].includes(b.rank)||!D.G.validQuality(b.quality)||!D.G.validQuality(b.armorRank)||
          !Array.isArray(b.contents)||b.contents.length!==(b.rank==='boss'?4:2)||
          !D.weapons.includes(b.contents[0])||!D.G.slots.includes(b.contents[1])||
          b.rank==='boss'&&(b.contents[2]!=='kit'||!Object.values(D.G.parts).includes(b.contents[3])))return false;
      }else if(b.contents||b.quality!==undefined||b.armorRank!==undefined)return false;
      if(!b||typeof b.id!=='string'||!/^body[1-9][0-9]*$/.test(b.id)||Number(b.id.slice(4))>s.kills||ids.has(b.id)||
        typeof b.zone!=='string'||b.zone==='dorm'||!Object.hasOwn(catalog,b.zone)||
        typeof b.variant!=='string'||!Object.hasOwn(drops,b.variant)||!drops[b.variant].includes(b.item)||
        !Number.isInteger(b.x)||b.x<67||b.x>573||!Number.isInteger(b.y)||b.y<180||b.y>303||![-1,1].includes(b.face)||
        !Array.isArray(b.steps)||b.steps.length!==2+(b.contents?.length||0)||!b.steps.every(n=>[0,1,2,3].includes(n))||b.pocket!==undefined)return false;
      if(!validCoins(b,b.rank||'normal'))return false;
      ids.add(b.id);
    }
    if(a.stashes!==undefined){
      if(!a.stashes||typeof a.stashes!=='object'||Array.isArray(a.stashes))return false;
      for(const [id,items] of Object.entries(a.stashes)){
        const [z]=id.split('_');
        if(!ids.has(id)&&(!/^[a-z0-9]+_[012]$/.test(id)||z==='dorm'||!Object.hasOwn(catalog,z)))return false;
        if(!items||typeof items!=='object'||Array.isArray(items)||Object.keys(items).length>5)return false;
        for(const [k,v] of Object.entries(items)){
          if(!D.keys.includes(k)||D.basic.includes(k)||!v||!Number.isSafeInteger(v.n)||v.n<1||!Array.isArray(v.gear)||
              v.gear.length&&!D.validGear(k,v.gear,v.n))return false;
        }
      }
    }
    if(a.inside!==''&&(typeof a.inside!=='string'||F.rooms[a.inside]?.parent!==s.zone||s.encounter||s.combat||
      (room(a.inside)&&(s.room!==a.inside||!a.rooms[a.inside]))))return false;
    if(s.power?.remote!==undefined&&(s.power.id!=='vault'||!Object.hasOwn(areas,s.power.remote)||!areas[s.power.remote].loot))return false;
    for(const [z,n] of Object.entries(a.rooms))if(!room(z)||!s.searchedRooms.includes(z)||![2,3,4].includes(n))return false;
    for(const [id,b] of Object.entries(a.boxes)){
      const [z]=id.split('_');
      if(!Object.hasOwn(catalog,z)||!/^[a-z0-9]+_[012]$/.test(id)||!b||!Array.isArray(b.steps)||![2,4,6,9].includes(b.steps.length)||!b.steps.every(n=>[0,1,2,3].includes(n)))return false;
      const list=pools[z]||pools[F.rooms[z]?.parent];
      if(b.contents!==undefined||b.steps.length>2){
        if(!Array.isArray(b.contents)||b.contents.length!==b.steps.length-2||
          b.contents.some(k=>!list?.includes(k)&&!D.weapons.includes(k)&&!D.G.slots.includes(k)&&!(F.rooms[z]&&!room(z)&&typeof k==='string'&&Object.hasOwn(D.G.items,k)))||
          b.contents.filter(k=>D.weapons.includes(k)).length>1)return false;
      }
      if(!validCoins(b,'box')||!Number.isInteger(b.day)||b.day<0||!!b.day!==(!room(z)&&empty(b)))return false;
      if(!validBook(b.book)||b.armorRank!==undefined&&(!D.G.validQuality(b.armorRank)||!b.contents?.some(k=>D.G.slots.includes(k))))return false;
      if(b.quality!==undefined&&(!D.G.validQuality(b.quality)||!b.contents?.some(k=>D.weapons.includes(k))))return false;
      if(b.pocket&&(!(pools[z]?.includes(b.pocket.item)||(D.G.caches[id]&&D.G.caches[id]===b.pocket.item))||![0,1].includes(b.pocket.part)||typeof b.pocket.exposed!=='boolean'||b.pocket.exposed&&!b.steps[b.pocket.part]))return false;
      if(room(z)&&!a.rooms[z]||b.extra!==undefined&&![0,1].includes(b.extra))return false;
    }
    return true;
  }
  const api={fastNoise,stash,stored,deposits,nextPart,bodies,bodySpots,drop,height,catalog,fresh,box,empty,count,spots,seen,loot,dawn,handle,valid,room};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Search=api;
})(globalThis);
