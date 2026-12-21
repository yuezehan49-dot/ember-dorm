// Shared equipment definitions for combat, storage, loot and workshop previews.
(function(root){
  'use strict';
  const tiers=[
    {name:'普通',damage:0,max:100,color:'#89de96'},
    {name:'精良',damage:4,max:130,color:'#79c6ff'},
    {name:'优秀',damage:8,max:160,color:'#cc96ff'},
    {name:'史诗',damage:12,max:200,color:'#ffd36c'},
    {name:'传说',damage:18,max:250,color:'#ff786e'}
  ];
  const grade=g=>tiers[g.quality??0];
  const validQuality=q=>Number.isInteger(q)&&q>=0&&q<tiers.length;
  // One independent roll per eligible reward category, with a 48% miss.
  const roll=(n=Math.random())=>n<.20?0:n<.35?1:n<.45?2:n<.50?3:n<.52?4:null;
  const parts={pipe:'joint',knife:'blade',bat:'core',spear:'shaft',axe:'blade',hammer:'core',fork:'shaft'};
  const items={
    joint:['管接头','钢管配件。修车棚的工具箱、老泵站的备件柜可找到。'],
    blade:['刀片','利器、消防斧配件。第二食堂的后厨抽屉、校医室的护士抽屉可找到。'],
    core:['配重芯','球棒、破拆锤配件。体育馆的器材架可找到。'],
    shaft:['伸缩节','短矛、三股鱼叉配件。旧码头的渔具箱、天台的工具柜可找到。'],
    helmet:['防护头盔','保护头颈，降低扑咬伤害。'],boots:['加固战靴','保护脚踝，降低抓伤。'],
    bracer:['防咬护臂','扑咬减伤 3，抓伤减伤 2。体育馆的教练抽屉可找到。'],
    vest:['防护背心','扑咬减伤 2，抓伤减伤 4。河岸营地的补给柜可找到。']
  };
  const sources={helmet:'修车棚 · 零件架',boots:'湿地公园 · 杂物柜',joint:'修车棚 · 工具箱',blade:'第二食堂 · 后厨抽屉',core:'体育馆 · 器材架',shaft:'旧码头 · 渔具箱',
    bracer:'体育馆 · 教练抽屉',vest:'河岸营地 · 补给柜'};
  const caches={garage_1:'helmet',park_2:'boots',garage_0:'joint',pump_0:'joint',canteen_1:'blade',clinic_2:'blade',gym_2:'core',pier_0:'shaft',roof_0:'shaft',
    gym_1:'bracer',camp_2:'vest'};
  const paths={
    axe:[{id:'cleave',name:'开山刃',effect:'战技伤害 +11',material:'scrap'},{id:'balance',name:'平衡斧柄',effect:'普攻体耗 −4',material:'wood'}],
    hammer:[{id:'quake',name:'震荡锤头',effect:'战技击退 3 步',material:'scrap'},{id:'brace',name:'护腕锤柄',effect:'格挡 +5',material:'tape'}],
    fork:[{id:'tines',name:'三棱叉尖',effect:'普攻伤害 +7',material:'scrap'},{id:'spring',name:'弹簧叉杆',effect:'战技附加失衡，体耗 −3',material:'wire'}],
    pipe:[
      {id:'sweep',name:'重型管箍',effect:'横扫伤害 +8，击退 +1',material:'scrap'},
      {id:'guard',name:'护手架',effect:'格挡 +4，横扫噪音 −8',material:'wire'}],
    knife:[
      {id:'serrated',name:'锯齿刃',effect:'贴身连刺伤害 +12',material:'scrap'},
      {id:'silent',name:'隐袭刃',effect:'攻击无噪音，普攻穿甲',material:'cloth'}],
    bat:[
      {id:'slug',name:'重击棒芯',effect:'普攻伤害 +9，体耗 +2',material:'scrap'},
      {id:'shock',name:'减震棒芯',effect:'磨损 −2，蓄力击退 2 步',material:'tape'}],
    spear:[
      {id:'long',name:'延伸长杆',effect:'先手距离 80 → 110，射程 3 步',material:'wood'},
      {id:'hook',name:'倒钩矛头',effect:'推刺伤害 +8，普攻击退 2 步',material:'wire'}]
  };
  function stats(w,g){
    const bonus=grade(g).damage+(g.upgraded?4:0),save=g.grip?2:0;
    const m={...w,damage:w.damage+bonus,heavy:w.heavy+bonus,techDamage:w.techDamage+bonus,
      energy:w.energy-save,techEnergy:w.techEnergy-save,range:w.reach===2?80:63};
    switch(g.mod){
      case 'cleave':m.techDamage+=11;break;
      case 'balance':m.energy-=4;break;
      case 'quake':m.knockback=3;break;
      case 'brace':m.block+=5;break;
      case 'tines':m.damage+=7;break;
      case 'spring':m.stun=1;m.techEnergy-=3;break;
      case 'sweep':m.techDamage+=8;m.knockback++;break;
      case 'guard':m.block+=4;m.techNoise-=8;break;
      case 'serrated':m.techDamage+=12;break;
      case 'silent':m.techNoise=m.noise=0;break;
      case 'slug':m.damage+=9;m.energy+=2;break;
      case 'shock':m.wear-=2;m.techWear-=2;m.knockback=2;break;
      case 'long':m.range=110;m.reach=3;break;
      case 'hook':m.techDamage+=8;break;
    }
    return m;
  }
  const armor={
    bracer:{bite:3,claw:2,need:{cloth:2,tape:1}},
    helmet:{bite:2,claw:1,need:{scrap:2,tape:1}},boots:{bite:1,claw:2,need:{cloth:1,tape:1}},
    vest:{bite:2,claw:4,need:{cloth:2,scrap:2}}
  };
  const slots=Object.keys(armor);
  const rating=(s,k,bite)=>armor[k][bite?'bite':'claw']+Math.floor((s.armorQuality?.[k]||0)/2);
  const wear=(s,k)=>10-(s.armorQuality?.[k]||0);
  function defense(s,bite){
    return slots.reduce((n,k)=>n+(s.armor?.[k]>0?rating(s,k,bite):0),0);
  }
  function absorb(s,raw,bite,event){
    let left=raw;
    for(const k of slots){
      if(!left||!s.armor?.[k])continue;
      left=Math.max(0,left-rating(s,k,bite));
      s.armor[k]=Math.max(0,s.armor[k]-wear(s,k));
      if(!s.armor[k]&&event)(event.broken??=[]).push(k);
    }
    if(event&&raw>left)event.absorbed=raw-left;
    return left;
  }
  const api={tiers,grade,roll,validQuality,parts,items,sources,caches,paths,stats,armor,slots,rating,wear,defense,absorb};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Equipment=api;
})(globalThis);
