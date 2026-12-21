// One independent checkpoint and backup per slot. Slot 1 keeps the original keys.
(function(root){
  'use strict';
  function open(storage,key,hydrate,guard=false){
    const backup=key+'-backup';
    let last=null,state=null,recovered=false,warning='',observed,committed=false;
    try{
      last=observed=storage().getItem(key);
      state=hydrate(last);
      if(!state){
        const copy=storage().getItem(backup);
        state=hydrate(copy);
        if(state){last=copy;recovered=true;}
        else if(last||copy)warning='存档和备份均无法读取';
      }
    }catch{warning='无法访问本地存档';}
    function save(next,replace=false){
      try{
        committed=false;
        if(guard&&storage().getItem(key)!==observed)return '存档已在别处更改，请另存到空位或重新读取';
        const raw=JSON.stringify(next);
        if(!replace&&!recovered&&raw===last){committed=true;return '';}
        if(!hydrate(raw))return '进度校验失败，保留上次存档';
        const db=storage(),previous=replace||next.dead||!state?raw:last;
        db.setItem(key,raw);
        state=next;observed=last=raw;recovered=false;committed=true;warning='';
        try{
          if(db.getItem(backup)!==previous)db.setItem(backup,previous);
        }catch{
          if(replace||next.dead)try{db.removeItem(backup);}catch{}
          return '已保存进度，备份写入失败';
        }
        return '';
      }catch{return '存档写入失败，本次进度仅保留在内存中';}
    }
    return {get state(){return state;},save,get warning(){return warning;},get committed(){return committed;},get recovered(){return recovered;}};
  }
  function slots(storage,key,hydrate){
    const keys=[key,key+'-2',key+'-3'];
    const read=i=>open(storage,keys[i],hydrate,true);
    const list=keys.map((_,i)=>read(i));
    let active=0;
    try{active=Number(storage().getItem(key+'-active'))-1;}catch{}
    if(!list[active]?.state)active=Math.max(0,list.findIndex(slot=>slot.state));
    function select(i){
      active=i;
      try{storage().setItem(key+'-active',String(i+1));return '';}
      catch{return '无法记住上次存档位，请手动选择读取';}
    }
    function load(i){
      if(!Number.isInteger(i)||!list[i])return {warning:'无效存档位'};
      const slot=read(i);
      if(!slot.state)return {warning:slot.warning||'该位置没有记录'};
      list[i]=slot;
      return {state:slot.state,warning:select(i)};
    }
    function write(i,next,confirmed=false){
      const slot=list[i];
      if(!Number.isInteger(i)||!slot)return {warning:'无效存档位'};
      if((slot.state||slot.warning)&&!confirmed)return {warning:'需要确认覆盖'};
      // Never share mutable player state between the source and destination.
      const copy=hydrate(next);
      if(!copy)return {warning:'进度校验失败，未更换存档位'};
      const warning=slot.save(copy,true);
      if(!slot.committed)return {warning};
      const selected=select(i);
      return {state:copy,warning:warning||selected};
    }
    return {list,load,write,get active(){return active;},get current(){return list[active];}};
  }
  const api={open,slots};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DormSaves=api;
})(globalThis);
