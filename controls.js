// Physical keys map to the game's existing commands. Separate contexts can reuse keys.
(function(root){
  'use strict';
  const groups=[
    ['移动与探索',[
      ['up','向上','w','pc'],['left','向左','a','pc'],['down','向下','s','pc'],['right','向右','d','pc'],
      ['interact','附近交互','e','pc'],['labels','场景标记','Tab','pc'],['sprint','冲刺','Shift','pc']
    ]],
    ['随身与宿舍',[
      ['bag','背包与储物柜','b','pc'],['map','地图','m','pc'],['home','离开房间 / 回宿舍','r','pc'],
      ['power','金手指','g','pc'],['build','制作台','c','pc'],['shop','团购','p','pc'],['reel','钓鱼提竿','e','f']
    ]],
    ['战斗与搜寻',[
      ['dodge','闪避',' ','c'],['engage','迎战','f','c'],['tech','武器战技 / 推开','q','c'],['special','包扎 / 推开','h','c'],
      ['take','继续翻找','e','s'],['collect','一键搜集 / 停止','f','s'],['fast','切换快搜','Shift','s'],['next','隔空切换家具','Tab','s']
    ]],
    ['主动技能',[
      ['skill1','技能槽一','z','c'],['skill2','技能槽二','x','c'],['skill3','技能槽三','v','c'],['skill4','技能槽四','t','c']
    ]]
  ];
  const rows=groups.flatMap(([,rows])=>rows);
  const defaults=Object.fromEntries(rows.map(([id,,key])=>[id,key]));
  const name=k=>k===' '?'空格':k.length===1?k.toUpperCase():k;
  const valid=k=>typeof k==='string'&&(/^[a-z]$/.test(k)||[' ','Tab','Shift'].includes(k));
  const physical=e=>e.code==='Space'?' ':/^Key[A-Z]$/.test(e.code)?e.code.slice(-1).toLowerCase():e.key.length===1?e.key.toLowerCase():e.key;
  function conflict(map,id,k){
    if(k===' '&&id!=='dodge')return rows.find(r=>r[0]==='dodge');
    const row=rows.find(r=>r[0]===id);
    return rows.find(([other,,,contexts])=>other!==id&&map[other]===k&&[...contexts].some(c=>row[3].includes(c)));
  }
  function load(raw){
    try{
      const parsed=JSON.parse(raw);
      const map={...defaults};
      for(const id of Object.keys(defaults))if(valid(parsed?.[id])&&(parsed[id]!==' '||id==='dodge'))map[id]=parsed[id];
      // Old saves could assign Space to an exploration key and give its default to another action.
      for(const [id] of rows){
        if(parsed?.[id]!==' '||id==='dodge'||!conflict(map,id,map[id]))continue;
        map[id]=[...'eijklmnopqrstuvwxyzabcdfgh','Tab','Shift'].find(k=>!conflict(map,id,k))||defaults[id];
      }
      // Preserve old layouts where the player assigned Shift before sprint existed.
      if(!parsed?.sprint&&conflict(map,'sprint',map.sprint)){
        map.sprint=[...'luijkoynmhgrqazwsxedcvftbp','Tab'].find(k=>!conflict(map,'sprint',k))||defaults.sprint;
      }
      if(!rows.some(([id])=>conflict(map,id,map[id])))return map;
    }catch{}
    return {...defaults};
  }
  function translate(map,k,context){
    if(k===' ')return context==='c'?' ':'';
    if(!valid(k))return k;
    return rows.find(([id,,,contexts])=>contexts.includes(context)&&map[id]===k)?.[2]??'';
  }
  const api={groups,rows,defaults,name,valid,physical,conflict,load,translate};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Controls=api;
})(globalThis);
