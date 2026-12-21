const {test}=require('node:test'),assert=require('node:assert/strict');
const {english}=require('../locale'),E=require('../engine'),S=require('../saves');
const fs=require('node:fs'),vm=require('node:vm');
function translated(v){
  if(typeof v==='string')assert.doesNotMatch(english(v),/[\u3400-\u9fff]/,v);
  else if(v&&typeof v==='object')Object.values(v).forEach(translated);
}
test('English item names, descriptions, weapon mods, skills and all map areas',()=>{
  translated(E);
  for(const item of E.D.keys)translated(E.D.foodInfo(item));
  assert.match(english(E.D.foodInfo('stew')),/Thirst −32%/);
  assert.equal(english('饱食度'),'Satiety');
  assert.equal(english('口渴度'),'Thirst');
  assert.equal(english('只选普通＋精良'),'Common + Fine only');
  assert.equal(english('7 金币 / 件'),'7 coins each');
});
test('English prologues, six tape chapters, survivor requests and dynamic actions',()=>{
  for(const power of Object.keys(E.POWERS)){
    const s=E.create({power});
    translated(E.L.intro[power]);translated(E.ability(s));translated(E.actions(s));
    assert.ok(english(E.L.intro[power]).length>50);
  }
  for(let i=0;i<6;i++){
    const s=E.create();s.base.echo=i;
    const clue=E.Trail.clue(s);translated(clue);
    assert.ok(english(clue.body).length>50);
  }
  for(const zone of Object.keys(E.L.people)){
    const s=E.create();s.zone=zone;
    for(const step of [undefined,'accepted','done']){
      s.life.stories[zone]=step;
      const line=E.L.lines(s);
      assert.ok(line);translated(line);
    }
  }
  assert.equal(english('第 3 天补货'),'Restock on day 3');
  assert.match(english('此刻回溯至第 2 天 03:30'),/Day 2 03:30/);
});
test('Repeated changes restore dynamic text, accessible labels and player names without modifying three slots',()=>{
  const db=new Map(),localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
  const bank=S.slots(()=>localStorage,'test',E.hydrate);
  for(let i=0;i<3;i++)assert.ok(bank.write(i,E.create({name:'林晚'+i})).state);
  const before=Array.from(db);
  const title={nodeType:3,data:'设置'},name={nodeType:3,data:'林晚'};
  const label={title:'背包'},stage={nodeType:1,matches:()=>false,hasAttribute:k=>k in label,
    getAttribute:k=>label[k],setAttribute:(k,v)=>label[k]=v,childNodes:[title,{nodeType:1,matches:()=>true,childNodes:[name]}]};
  const context=vm.createContext({localStorage,document:{documentElement:{},getElementById:()=>stage},
    MutationObserver:class{observe(){} disconnect(){}}});
  for(const file of ['english','locale'])vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),context);
  for(let i=0;i<3;i++){
    context.DormLocale.select('en');assert.equal(title.data,'Settings');assert.equal(label.title,'Bag');
    context.DormLocale.select('zh-CN');assert.equal(title.data,'设置');assert.equal(label.title,'背包');
  }
  assert.equal(name.data,'林晚');assert.equal(db.get('ember-language'),'zh-CN');
  assert.deepEqual([...db].filter(([k])=>k!=='ember-language'),before);
});
