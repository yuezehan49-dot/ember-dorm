// Localization is a display boundary. Engine data (including saved Chinese notices)
// and all action IDs stay in the original format.
(function(root){
  'use strict';
  const node=typeof module!=='undefined'&&module.exports;
  const table=node?require('./english'):root.EmberEnglish;
  const han=/[\u3400-\u9fff]/;
  const words=new Map();
  for(const key of Object.keys(table)){
    if(!words.has(key[0]))words.set(key[0],[]);
    words.get(key[0]).push(key);
  }
  for(const group of words.values())group.sort((a,b)=>b.length-a.length);
  const punctuation={'，':', ','、':', ','。':'. ','？':'? ','！':'! ','：':': ','；':'. ','（':' (','）':')','「':'“','」':'”','＋':' + ','　':'  '};
  function english(s){
    if(typeof s!=='string'||!han.test(s))return s;
    if(Object.hasOwn(table,s))return table[s];
    s=s.replace(/领取露水和粮食 · 各 (\d+)　菜种入柜 \+(\d+)/g,'Claim $1 rations and water · Store $2 seeds')
      .replace(/第\s*(\d+)\s*天补货/g,'Restock on day $1')
      .replace(/第\s*(\d+)\s*天/g,'Day $1').replace(/(\d+) 号田/g,'Plot $1');
    let out='';
    for(let i=0;i<s.length;){
      const ch=s[i],key=words.get(ch)?.find(k=>s.startsWith(k,i));
      if(!key){out+=punctuation[ch]??ch;i++;continue;}
      const phrase=table[key];
      if(/[\w%”)]$/.test(out)&&/^\w/.test(phrase))out+=' ';
      out+=phrase;i+=key.length;
      if(/[\w]$/.test(out)&&/[0-9A-Za-z]/.test(s[i]||''))out+=' ';
    }
    return out
      .replace(/\b1 (days|items|steps|plots|coins|portions|packs)\b/g,
        (match,noun,offset,line)=>line[offset-1]==='.'?match:'1 '+noun.slice(0,-1))
      .replace(/(\w)“/g,'$1 “').replace(/ +([,.!?])/g,'$1')
      .replace(/([.!?]) +”/g,'$1”').replace(/”([A-Za-z])/g,'” $1')
      .replace(/([,.!?]) +([,.!?])/g,'$1$2').trimEnd()+(s.endsWith(' ')?' ':'');
  }
  if(node){module.exports={english};return;}
  let en=false;
  try{en=localStorage.getItem('ember-language')==='en';}catch{}
  const text=str=>en&&typeof str==='string'?english(str):str;
  const originals=new WeakMap(),attrs=['title','aria-label','placeholder','alt'];
  // Keep only live nodes. The UI often replaces an entire panel on the next tick.
  function sync(el,attr){
    const value=attr?el.getAttribute(attr):el.data;
    if(value==null)return;
    const saved=originals.get(el)?.[attr];
    if(saved&&saved.output===value&&en)return;
    const source=saved?.output===value?saved.source:value;
    if(!han.test(source))return;
    const output=en&&source==='装备'&&el.parentElement?.closest('[data-wield],[data-do="equipLoot"],.chooseGear')?'Equip':text(source);
    if(output===value)return;
    if(!originals.has(el))originals.set(el,{});
    if(en)originals.get(el)[attr]={source,output};
    else delete originals.get(el)[attr];
    if(attr)el.setAttribute(attr,output);else el.data=output;
  }
  function visit(el){
    if(el.nodeType===3){sync(el,'');return;}
    if(el.nodeType!==1||el.matches('script,style,[translate=no]'))return;
    for(const attr of attrs)if(el.hasAttribute(attr))sync(el,attr);
    for(const child of el.childNodes)visit(child);
  }
  const observer=new MutationObserver(records=>{
    for(const r of records){
      if(!r.target.isConnected)continue;
      const parent=r.target.nodeType===3?r.target.parentElement:r.target;
      if(parent?.closest('[translate=no]'))continue;
      if(r.type==='attributes')sync(r.target,r.attributeName);
      else if(r.type==='characterData')sync(r.target,'');
      else for(const el of r.addedNodes)if(el.isConnected)visit(el);
    }
  });
  function apply(){
    observer.disconnect();
    document.documentElement.lang=en?'en':'zh-CN';
    document.title=text('余烬宿舍 · 雨还在下');
    visit(document.getElementById('stage'));
    if(en)observer.observe(document.getElementById('stage'),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
  }
  function select(language){
    en=language==='en';apply();
    try{localStorage.setItem('ember-language',en?'en':'zh-CN');return true;}catch{return false;}
  }
  root.DormLocale={get en(){return en;},text,select};
  apply();
})(globalThis);
