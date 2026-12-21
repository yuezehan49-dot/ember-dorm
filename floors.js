// An interior stays part of its parent travel node. Cabinet keys use the room id.
(function(root){
  'use strict';
  const sets={
    stairs:['宿管办公室 office tape scrap coffee wire cloth battery','消防储藏间 store scrap cloth tape filter wood wire'],
    roof:['水塔泵房 machine filter wire scrap water tape battery','花房 garden seed herb greens water wood cloth'],
    yard:['门卫室 office coffee battery food wire scrap tape','单车棚 machine tape scrap wire wood cloth water'],
    clinic:['处置室 medical medicine cloth herb tape kit water','药房 store herb medicine filter cloth medicine kit'],
    library:['档案室 archive tape scrap coffee battery cloth wire','自习室 study water coffee food cloth tape battery'],
    canteen:['员工餐厅 kitchen food greens water cloth rice tape','后厨冷库 store fish can greens rice filter water'],
    tower:['播音间 study battery coffee tape cloth wire water','设备机房 machine wire scrap panel tape filter battery'],
    gym:['更衣室 sleep cloth tape water coffee food scrap','康复室 medical herb medicine cloth water tape coffee'],
    market:['理货间 store can food rice cloth coffee tape','收银办公室 office tape wire battery coffee scrap water'],
    lab:['无菌室 medical filter herb cloth medicine tape kit','观察室 study battery wire coffee tape filter cloth'],
    garage:['维修间 machine scrap wire tape battery wood cloth','配件库 store filter wire scrap wood tape panel'],
    metro:['站务室 office coffee cloth battery food water wire','配电房 machine wire scrap filter battery tape cloth'],
    greenhouse:['育种室 garden seed greens herb water cloth filter','工具间 store wood tape scrap wire cloth seed'],
    pier:['渔工宿舍 sleep cloth food coffee tape fish water','冻鱼库 store fish filter water can wire cloth'],
    camp:['临时诊室 medical medicine cloth herb tape water coffee','集体厨房 kitchen rice greens fish cloth soup wood'],
    park:['巡林站 office wood battery cloth herb wire tape','苗圃 garden herb seed greens water filter wood'],
    pump:['控制室 study coffee battery wire tape cloth water','过滤间 machine filter scrap wire water filter tape'],
    farm:['谷仓 store rice wood seed greens food cloth','农舍厨房 kitchen rice can water coffee greens wood']
  };
  const themes={
    office:['#40545b','值班抽屉','文件柜','办公架'],store:['#665240','转运箱','物资架','储藏柜'],
    garden:['#37574c','种子箱','育苗架','园艺柜'],machine:['#414d55','检修箱','设备柜','备件架'],
    medical:['#487376','急救箱','药品柜','护理抽屉'],archive:['#614734','资料柜','档案架','旧木箱'],
    study:['#4d4c62','书桌抽屉','寄存柜','书架'],kitchen:['#62483e','餐具抽屉','橱柜','调料架'],
    sleep:['#45536a','床头抽屉','衣柜','行李箱']
  };
  const layouts=[
    {points:[[100,142,103,191],[488,142,485,190],[114,285,178,282]],walls:[[220,210,152,40],[66,260,84,50]]},
    {points:[[101,145,104,188],[371,141,370,188],[514,284,450,285]],walls:[[200,175,50,98],[470,253,95,62]]},
    {points:[[118,283,180,283],[240,139,240,194],[524,155,520,204]],walls:[[360,204,98,45],[65,257,91,52]]}
  ];
  const rooms={},links={hall:['403','402']};
  for(const [parent,lines] of Object.entries(sets)){
    links[parent]=lines.map((line,i)=>{
      const [name,theme,...goods]=line.split(' '),key=parent+(i+1);
      const layout=layouts[(Object.keys(rooms).length+1)%3];
      const designs=themes[theme].slice(1).map((n,j)=>n+' '+goods[2*j]+' '+goods[2*j+1]);
      rooms[key]={name,parent,theme,layout,designs};
      return key;
    });
  }
  for(const [i,id] of links.hall.entries())rooms[id]={name:id+' 宿舍',parent:'hall',theme:'sleep',layout:layouts[i]};
  const inside=s=>s.search?.inside||'';
  function doors(s){
    if(!links[s.zone])return [];
    const id=inside(s);
    const door=(to,x,y,tx,ty)=>({id:'enter_'+to,name:rooms[to].name,x,y,tx,ty});
    if(id){
      const other=links[s.zone].find(n=>n!==id);
      const exit={id:'leaveRoom',name:'返回'+(s.zone==='hall'?'走廊':'外区'),x:322,y:337,tx:322,ty:302};
      return s.zone==='hall'?[exit]:[exit,door(other,558,116,548,193)];
    }
    if(s.zone==='hall')return [];
    return links[s.zone].map((to,i)=>door(to,i?415:162,330,i?416:171,i?267:307));
  }
  // Use the same collision rules for walking and for restored saves.
  function walkable(zone,room,x,y){
    if(room)return passable(room,x,y);
    if (zone !== 'dorm' && zone !== 'hall')
      return x>40 && x<594 && y>174 && y<320 && !(x>89 && x<260 && y>237 && y<299) && !(x>364 && y>276);
    if (zone === 'hall') return x > 48 && x < 557 && y > 174 && y < 302 && !(x > 378 && x < 492 && y > 252);
    return x > 65 && x < 575 && y > 137 && y < 335 && !(
      (x < 154 && y < 245) || (x > 481 && y < 247) || (x > 154 && x < 232 && y < 201) ||
      (x < 216 && y > 282) || (x > 422 && y > 282));
  }
  function validPosition(s,p){
    return !!p&&p.zone===s.zone&&p.room===inside(s)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&
      ['up','down','left','right'].includes(p.dir)&&walkable(p.zone,p.room,p.x,p.y);
  }
  function passable(id,x,y){
    return x>55&&x<584&&y>170&&y<323&&!rooms[id].layout.walls.some(([a,b,w,h])=>x>a-5&&x<a+w+5&&y>b-5&&y<b+h+5);
  }
  function draw(c,s,t){
    const id=inside(s);
    const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
    const dark='#101d23',light='#e1c691',metal='#87948a',ink='#26383b';
    function door(x,y){
      r(x-32,y-15,64,32,dark);r(x-30,y-13,60,27,'#385854');
      for(let j=-1;j<=1;j++)r(x+j*17-6,y-10,12,19,'#233d3b');
      r(x-31,y+14,62,3,'#76b5a4');
    }
    c.save();
    if(!id){
      for(const p of doors(s))door(p.x,p.y);
      c.restore();return;
    }
    const {theme,layout,name}=rooms[id],wall=themes[theme][0];
    r(0,0,640,400,'#0a131b');r(36,68,568,288,ink);r(44,73,552,101,wall);
    for(let y=173;y<340;y+=21)for(let x=44;x<595;x+=34){
      r(x,y,33,20,(x+y)%3===0?'#344245':'#38484a');
      if((x*y)%11===0)r(x+6,y+6,7,2,'#2b383b');
    }
    r(43,163,554,10,'#253339');r(38,338,566,13,wall);
    r(210,78,220,17,dark);c.fillStyle=light;c.font='bold 11px monospace';c.textAlign='center';c.fillText(globalThis.DormLocale?.text(name)??name,320,90);
    const cabinet=(x,y,w,h)=>{
      r(x+5,y+3,w,h,'#0b171d85');r(x,y,w,h,dark);r(x+2,y+3,w-4,h-5,wall);
      for(let j=0;j<3;j++)r(x+4,y+9+j*10,w-8,2,ink);
    };
    // Window bays, handmade shelving, floor wear and room-specific fixtures.
    const seed=Object.keys(rooms).indexOf(id)+1;
    const sky=(x)=>{
      r(x-3,99,95,61,ink);r(x,102,89,51,'#689394');
      for(let j=0;j<10;j++){
        const h=9+(j*13+seed)%27;
        r(x+j*9,153-h,9,h,'#3b565e');
        if(j%3)r(x+j*9+2,155-h,3,4,'#cfb780');
      }
      for(let j=0;j<15;j++)r(x+(j*31)%85,103+(j*17+Math.floor(t/27))%44,1,7,'#c7ecdf77');
      for(const offset of [26,58])r(x+offset,101,3,52,ink);
      r(x,123,89,2,ink);r(x-6,153,101,5,metal);
    };
    const shelf=(x)=>{
      r(x,100,66,63,dark);
      for(let j=0;j<3;j++){
        const b=119+j*19;
        r(x+2,b,62,3,'#785840');
        for(let k=0;k<9;k++){
          const h=(k*13+j*5+seed)%14;
          if(h>2)r(x+5+k*6,b-h,5,h,[metal,wall,'#ae754e','#779797',light][(j+k)%5]);
        }
      }
    };
    for(const x of [62,166,326,436]){
      if(theme==='machine'){
        cabinet(x,97,67,66);
        for(let i=0;i<5;i++){r(x+6+i*11,142,8,14,ink);r(x+7+i*11,144,5,3,i%2?'#e0ab73':'#92ceb3');}
        r(x+22,86,5,11,metal);r(x+32,86,3,11,metal);
      }else if(theme==='archive'||theme==='store'||theme==='kitchen')shelf(x);
      else if(x===166||x===436||theme==='garden')sky(x);
      else if(theme==='study'||theme==='office')shelf(x);
      else cabinet(x,111,67,50);
    }
    for(let j=0;j<16;j++){
      const px=74+(j*97+seed*27)%480,py=188+(j*j*17+seed*11)%134;
      if(j%5===0){r(px,py,12,8,'#aaa78a');r(px+1,py+2,9,1,wall);r(px+1,py+4,7,1,wall);}
      else {r(px,py,5,3,'#1d3030');r(px+6,py+5,4,2,'#1d3030');}
    }
    if(theme==='sleep'){
      r(274,285,92,42,'#654339');r(278,288,84,36,'#925947');
      for(let i=0;i<5;i++)r(280,291+7*i,80,2,'#b08a61');
      r(279,102,28,44,'#cab88d');r(283,107,20,20,'#486453');r(283,133,19,3,wall);
      r(309,104,14,23,'#8c6051');r(311,108,8,11,light);
    }
    for(let i=0;i<3;i++){
      const x=80+i*188;
      r(x,74,79,4,dark);r(x+4,78,71,3,'#e8e4b6');
      const g=c.createRadialGradient(x+40,86,2,x+40,86,108);
      g.addColorStop(0,'#ffe7ab2b');g.addColorStop(1,'#ffe7ab00');r(x-68,80,216,119,g);
    }
    if(s.zone!=='hall'){
      r(530,84,55,84,dark);r(534,87,47,78,'#34504d');r(539,95,37,23,'#1a3035');r(539,140,6,3,light);
    }
    const [x,y,w,h]=layout.walls[0];
    r(x+6,y+6,w,h,'#0712137d');r(x,y-12,w,h+11,dark);r(x+2,y-10,w-4,h+6,wall);r(x,y-12,w,h-10,metal);
    const top=y-12;
    if(theme==='sleep'||theme==='medical'){
      r(x+3,top+2,w-6,h-14,'#b3bdab');r(x+5,top+4,26,12,'#d3d4b9');r(x+32,top+2,w-35,h-14,wall);
      if(theme==='medical'){r(292,112,10,32,'#df8576');r(281,123,32,10,'#df8576');}
    }else if(theme==='machine'){
      for(let j=0;j<3;j++){
        const a=x+4+(w<65?0:j*31),b=top+(w<65?j*26:0);
        r(a,b,29,23,ink);r(a+4,b+3,19,11,'#182933');r(a+6,b+5,9,2,Math.floor(t/600+j)%2?'#acd2a5':'#f8bc70');
      }
    }else if(theme==='garden'){
      for(let j=0;j<5;j++){
        const a=x+6+j*7,b=top+6+(j%2)*4;
        r(a,b,7,7,'#ad694e');r(a+2,b-15,3,15,'#82b36d');r(a-3,b-11,12,4,'#699357');
      }
      for(let j=0;j<11;j++){r(264+j*10,146,8,12,'#935b3a');r(267+j*10,126+j%4*4,4,20,'#87ad72');}
    }else if(theme==='kitchen'){
      r(x+4,top,37,18,dark);r(x+8,top+3,12,11,metal);r(x+24,top+3,12,11,metal);
      for(let j=0;j<7;j++){r(226+j*13,111,3,24,metal);r(223+j*13,131,9,11,ink);}
    }else if(theme==='store'||theme==='archive'){
      for(let j=0;j<5;j++){const a=x+4+j*7;r(a,top-6,6,23,j%2?light:'#80563b');}
      for(let j=0;j<3;j++){r(265+j*33,119,31,40,'#926744');r(275+j*33,119,8,40,light);}
    }else{
      r(x+8,top-19,30,24,dark);r(x+11,top-16,24,17,'#416972');r(x+14,top-12,12,2,'#b7d7ac');
      r(x+6,top+10,32,8,'#4b5351');r(265,111,46,33,'#c0ad80');r(270,116,28,5,'#624937');
    }
    if(theme==='machine'||theme==='store'){
      for(let j=0;j<15;j++)r(x+j*Math.floor(w/15),y+h-5,Math.ceil(w/15),4,j%2?dark:'#d9a557');
    }
    if(theme==='sleep'&&w<65){
      r(x+5,top+4,w-10,18,'#d7d6b4');r(x+3,top+26,w-6,50,'#65758c');
      r(x+3,top+26,w-6,5,'#929b9b');r(x+10,top+33,3,41,wall);
    }
    if(theme==='study'||theme==='office'){
      r(x+w-29,top+5,16,13,light);r(x+w-25,top+9,9,2,wall);
    }
    const [a,b,m,n]=layout.walls[1];cabinet(a,b,m,n);
    door(322,337);
    c.restore();
  }
  const api={rooms,links,inside,doors,passable,walkable,validPosition,draw};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Floors=api;
})(globalThis);
