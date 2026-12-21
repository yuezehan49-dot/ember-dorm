// The pencil marks belong to the furniture. No physical quest object to lose or dismantle.
(function(root){
  'use strict';
  const S=typeof module!=='undefined'&&module.exports?require('./search'):root.Search;
  const pages=[
    ['dorm',2,'留给第二次醒来的我','林默说，我昨晚梦游，把一盘磁带塞进了书桌边架。我却记得那是上一世停电以后才录的。'],
    ['roof',0,'A 面 · 雨里的人','磁带里是我自己的声音。“别再把三短一长当成撞门声。”纸套背面画着天台水塔，工具柜上有一把红伞。'],
    ['tower',1,'伞骨上的刻痕','伞骨上刻了七个名字。第八行写着“404，等回音”。一截断线沿墙爬向广播塔，线头挂着配电柜的铜牌。'],
    ['dorm',null,'B 面 · 第八个人','配电柜里卡着半截磁带。按下播放，林默的声音从雨里挤出来。“七个人都过楼梯了。你别等我，回 404，用对讲机教他们敲门。”'],
    [null,null,'回音 · 第八把椅子','我敲了三短一长。对面安静了很久，传来七个不同的声音。林默挪开床边的纸箱，腾出了第八把椅子。'],
    [null,null,'回音 · 交班','“西侧楼梯，贴墙往下走。”这一世我没有留在门后。天亮前，有人悄悄把一袋补给挂上了 404 的门把手。']
  ];
  const step=s=>s.base.echo??0;
  function clue(s){
    const n=step(s),[zone,i,title,body]=pages[n];
    return {n,zone,i,title,body,target:!zone?'':i===null?'对讲机':S.catalog[zone][i].name};
  }
  function find(s,p){
    const {n,zone,i}=clue(s);
    if(n>=3||p.remote||p.zone!==zone||p.box!==i||!S.box(s,zone,i).steps.some(v=>v>=2))return;
    s.base.echo=n+1;
  }
  function reply(s,id,note){
    if(id==='echoDoor'){s.base.echo=4;s.support++;s.door=Math.min(100,s.door+20);}
    else {s.base.echo=5;s.medicine+=2;s.water+=2;}
    note(s,clue(s).body,'good');
  }
  // Only advertise staples still reachable in a named compartment, never reroll a closed box.
  function contents(s,z,i){
    const b=S.box(s,z,i);
    return S.catalog[z][i].goods.flatMap((raw,j)=>{
      if(b.steps[j]===3)return [];
      if(b.pocket?.part===j&&b.pocket.exposed)return [b.pocket.item];
      const k=raw.split(':')[0];return [k==='ration'?'food':k];
    });
  }
  function supply(s,k){
    const zones={food:['dorm','hall','canteen','yard','market','library','gym','camp'],water:['dorm','hall','roof','yard','canteen','pump','camp','pier'],medicine:['clinic','camp']}[k];
    for(const zone of zones){
      const i=S.catalog[zone].findIndex((_,i)=>contents(s,zone,i).includes(k));
      if(i>=0)return {zone,name:S.catalog[zone][i].name};
    }
    return null;
  }
  const api={clue,step,find,reply,contents,supply};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Trail=api;
})(globalThis);
