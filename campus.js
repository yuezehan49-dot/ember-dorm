/* 640 × 400 coordinate system shared with DormArt. */
(() => {
  'use strict';
  const E = window.DormEngine;
  const ink='#101c25', cream='#f6dc9a', teal='#729d96';
  const rand = i => (Math.sin(i * 57.3) * 57419 % 1 + 1) % 1;
  function brushes(c) {
    function box(x,y,w,h,color) { c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h)); }
    function label(str,x,y,size,color) {c.fillStyle=color;c.font='bold '+size+'px monospace';c.fillText(globalThis.DormLocale?.text(str)??str,x,y);}
    function glow(x,y,R,color) {
      const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,color);g.addColorStop(1,'transparent');
      box(x-R,y-R,2*R,2*R,g);
    }
    function line(x,y,u,v,color,w=1) {
      const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
      for(let i=0;i<=n;i++) box(x+(u-x)*i/n,y+(v-y)*i/n,w,w,color);
    }
    return {box,label,glow,line};
  }
  function skyline(c,t) {
    const {box:r,glow:g,line}=brushes(c);
    const bg=c.createLinearGradient(0,0,0,240);
    ['#132537','#385366','#93695d','#e99a67'].forEach((x,i)=>bg.addColorStop(i/3,x));r(0,0,640,400,bg);
    for(let i=0;i<42;i++)r((rand(i)*780+t*.001)%780-150,rand(i+33)*166,rand(i+5)*164,rand(i)*6,'#23374432');
    g(381,104,90,'#ffc2798a');
    for(let y=-24;y<=24;y++){const a=Math.floor(Math.sqrt(585-y*y));r(381-a,104+y,2*a,1,'#ffe4ac');}
    for(let i=0;i<9;i++) r(315+rand(i)*50,108+i*3,72+rand(i+8)*51,1+i%3,'#a87367ab');
    for(let i=0;i<23;i++){
      const h=25+rand(i)*65;r(i*31,231-h,32,120,'#5a565e');r(i*31+8,226-h,13,7,'#5a565e');
      for(let j=0;j<15;j++) r(i*31+3+(j%4)*7,237-h+Math.floor(j/4)*9,3,4,rand(i*43+j)>.77?'#f2bb77':'#776969');
    }
    r(0,218,640,180,'#303944');r(315,138,3,92,ink);
    for(const x of [303,329])line(316,137,x,223,ink,2);
    r(312,149,10,2,ink);r(315,135,3,3,'#e47858');
    if(Math.sin(t/530)>.1)g(316,136,13,'#ff783a');
    for(let i=0;i<190;i++)r(i*4,200+rand(i)*16,4,35,'#373e49');
  }
  function rain(c,t,density=165) {
    const {box}=brushes(c);
    for(let i=1;i<=density;i++){
      const progress=(rand(i+1)*406+t*(.09+.12*rand(i+3)))%406;
      const x=(rand(i)*702-progress*.12+640)%702;
      box(x,progress-8,1,5+i%5,'#b0dedb32');
      if(i%4===0)box(x-1,progress,1,3,'#bedbe43d');
    }
  }
  function tree(c,x,y,h,seed) {
    const {box:r,line}=brushes(c);
    r(x-4,y-h,9,h,'#182730');r(x+3,y-h,2,h,'#534438');
    for(let i=0;i<9;i++){
      const u=x+Math.floor((rand(seed+i)-.5)*h),v=y-h+Math.floor(rand(i*3)*42);
      line(x,y-h/2,u,v,'#20272a',3);
      for(let j=0;j<34;j++){
        const a=u+rand(i*90+j)*42-21,b=v+rand(j+i)*32-16;
        r(a,b,6+rand(j)*14,6,['#b38646','#89613c','#665034','#584531','#313932'][Math.min(4,Math.max(0,Math.floor((b-v+16)/7)))]);
      }
    }
  }
  function title(c,t) {
    const {box:r,label,glow:g,line}=brushes(c);
    skyline(c,t);
    r(0,235,640,165,'#344653');
    for(let i=0;i<700;i++){
      const y=236+rand(i)*164,x=rand(143+i)*640;
      r(x,y,rand(56+i)*32,1+rand(i)*1.5,x>280&&x<426?'#dc986852':'#24363f77');
    }
    for(const [x,y,w,h] of [[-40,45,322,217],[430,90,260,165],[507,29,160,249]]){
      r(x,y,w,h,'#1b2932');r(x,y-3,w,4,'#111d27');r(x+10,y-12,48,10,ink);r(x+45,y-36,2,29,ink);
      for(let i=0;i<Math.floor(h/31);i++){
        r(x,y+4+i*31,w,26,'#2b3c45');r(x,y+27+i*31,w,2,'#43515b');
        for(let j=0;j<Math.floor(w/24);j++){
          const X=x+5+j*24,Y=y+9+i*31,lit=rand(x+i*18+j)>.78;
          r(X,Y,16,15,'#17232c');r(X+1,Y+2,14,11,lit?'#ebb76c':'#344756');
          r(X+8,Y+2,1,12,ink);r(X,Y+5,15,1,ink);
          if(lit){g(X+7,Y+8,25,'#ffc56a46');for(let k=0;k<9;k++)r(X+rand(k)*17-5,y+h+8+rand(k+j)*78,rand(k)*13,2,'#efae5a37');}
        }
      }
      r(x+w-11,y,4,h,ink);
    }
    r(525,61,50,69,'#17232c');r(528,64,44,63,'#a1513b');label('04',532,96,29,cream);label('DORM',535,113,12,'#f1c385');
    tree(c,247,251,105,7);tree(c,602,306,153,2);tree(c,482,260,100,19);
    for(const [x,h] of [[275,238],[462,194]]){r(x,267-h,5,h,ink);r(x-10,280-h,26,4,ink);r(x-10,292-h,26,3,ink);}
    for(const offset of [0,8,14]){
      for(let x=0;x<640;x++){
        const d=x<275?x/275:x<462?(x-275)/187:(x-462)/194;
        const y=(x<275?100-59*d:x<462?41+44*d:85-73*d)+Math.sin(d*Math.PI)*21;
        r(x,y+offset,1,1,ink);
      }
    }
    r(0,330,640,76,'#14232b');r(0,332,640,3,'#5d6560');
    for(let j=0;j<220;j++)r(rand(j)*640,338+rand(2*j)*65,rand(j+55)*27,1,'#7f979526');
    for(let i=0;i<26;i++)r(i*26,277,3,53,ink);
    r(0,277,640,4,ink);r(0,277,640,1,teal);r(0,303,640,3,ink);
    g(401,251,115,'#f0b36055');
    const x=397,y=217+Math.round(Math.sin(t*.002));
    r(x+20,y,2,75,ink);r(x+21,y,1,78,'#d29a55');
    window.DormArt.sprite(c,x,338,'student',0,'up',false,null,2.1,'engineer');
    r(x-15,283,32,38,ink);r(x-13,285,28,33,'#704539');r(x-10,287,22,9,'#af6e46');r(x-9,302,20,12,'#995736');r(x,303,2,4,cream);
    for(let i=-66;i<67;i++){const h=Math.floor(35*Math.sqrt(1-i*i/4356));r(x+i,y+31-h,1,h+3,Math.abs(i)>45?'#8d402c':i<-10?'#ba572f':'#df7338');r(x+i,y+31-h,1,2,'#ffbc61');r(x+i,y+32-Math.abs(i%31)*.09,1,3,'#622e27');}
    r(x-1,y-8,3,6,ink);
    for(let i=0;i<74;i++)r((rand(i)*700+t*.012)%700, (rand(i+9)*400+t*.018)%400,2+i%3,2,'#ef9b544a');
    g(562,232,50,'#ffaa484f');rain(c,t,310);
    const dim=c.createLinearGradient(0,0,520,0);dim.addColorStop(0,'#071119ef');dim.addColorStop(.46,'#07141dc9');dim.addColorStop(.72,'#0d1a2580');dim.addColorStop(1,'#09182215');r(0,0,640,400,dim);
  }
  const spot=(id,name,x,y,tx=x,ty=196)=>({id,name,x,y,tx,ty});
  const dormRects={
    cabinet:[162,96,67,98],window:[228,43,180,66],roommate:[491,120,70,116],
    bed:[74,119,73,133],chair:[220,277,27,50],workbench:[86,288,126,54],
    door:[278,322,85,42],radio:[428,269,125,75]
  };
  function footprint(s,p){
    if(p.rect)return p.rect;
    if(s.zone==='dorm')return dormRects[p.id];
    const {id,x,y}=p;
    if(id==='leaveRoom'||id.startsWith('enter_')&&y>300)return [x-32,y-16,64,33];
    if(id==='activity'||id==='object')return [x-40,y-20,80,44];
    if(s.zone==='hall'&&!E.F.inside(s)&&id!=='stairs')return [x-36,80,73,74];
    if(s.zone==='hall'&&id==='stairs')return [x-22,y-48,55,99];
    return [x-32,y-53,64,99];
  }
  function distance(rect,x,y){
    const [a,b,w,h]=rect;
    return Math.hypot(Math.max(a-x,0,x-a-w),Math.max(b-y,0,y-b-h));
  }
  function spots(s) {
    return targets(s).map(p=>({...p,rect:footprint(s,p)})).concat(E.S.bodySpots(s,E.I.profiles));
  }
  function targets(s) {
    const z=E.area(s),a=window.DormArt.spots;
    if(E.F.inside(s))return E.F.doors(s).concat(E.S.spots(s));
    if(z==='dorm')return a.dorm.concat(E.S.spots(s),{...spot('kitchen','宿舍小灶',266,187,297,208),rect:[238,165,56,43]});
    const list=z==='hall'?[a.corridor[0],spot('room',s.room+' 宿舍',s.room==='403'?304:494,121),spot('other',s.room==='403'?'402 宿舍':'403 宿舍',s.room==='403'?494:304,121),spot('stairs','楼梯间',574,206,537,223)]:
      E.AREAS[z].links.map((id,i)=>spot(id,E.AREAS[id].name,ports(z)[i],126,ports(z)[i],192));
    const npc=E.L.person(s);
    if(npc)list.push({...spot('survivor',npc.name,npc.x,npc.y-23,npc.x-27,npc.y),rect:[npc.x-18,npc.y-49,36,51]});
    if(z==='market'&&!s.threat)list.push({...spot('merchant','商人 · '+E.D.merchant.name,223,207,257,216),rect:E.D.merchant.rect});
    if(z==='roof')list.push({...spot('garden','天台温棚',303,279,303,243),rect:[260,247,86,63]});
    const action={roof:'眺望台',yard:'长椅',clinic:'病床',library:'倾倒的书架',canteen:'窗边餐桌'}[z];
    if(action)list.push(spot('object',action,459,263,457,240));
    list.push(...E.S.spots(s),...E.F.doors(s));
    if(E.D.sites[z])list.push(spot('activity',E.D.sites[z][4],465,277,457,254));
    return list;
  }
  const ports=z=>({1:[320],2:[135,497],3:[89,314,547],4:[78,238,404,559],5:[66,193,320,447,565]})[E.AREAS[z].links.length];
  const yards=['pier','park','camp','farm','tower','pump'];
  function district(c,s,t){
    const z=s.zone,{box:r,glow:g,label,line:l}=brushes(c);
    const col={gym:'#784638',market:'#496c62',garage:'#354452',metro:'#3d6168',lab:'#486973',greenhouse:'#305843',tower:'#535668',pier:'#355462',park:'#415346',camp:'#49473c',pump:'#455458',farm:'#6a5542'}[z];
    const gold='#f6bd68',wood='#925d3f',iron='#758781',leaf='#759f62',red='#c15543';
    const wheel=(x,y,n,color,width=3)=>{
      c.beginPath();c.arc(x,y,n,0,Math.PI*2);c.lineWidth=width;c.strokeStyle=color;c.stroke();c.lineWidth=1;
    };
    const crate=(x,y,w=56,h=32)=>{
      r(x+4,y+6,w,h,ink);r(x,y,w,h,wood);r(x+4,y+4,w-8,h-8,'#624736');
      l(x+3,y+3,x+w-6,y+h-5,'#ae7652',3);r(x,y,w,3,'#c59160');r(x+5,y+h-7,w-9,2,'#b48059');
    };
    const shrub=(x,y,i)=>{
      for(let j=0;j<28;j++)r(x+rand(i+j)*48,y+rand(i*8-j)*19,6,8,[leaf,'#37584a','#9aaf50','#427351'][j%4]);
      for(let j=0;j<6;j++)r(x+rand(i+j)*41,y+rand(i+j+5)*20,4,4,j%2?gold:red);
    };
    const bottles=(x,y,n)=>{
      for(let i=0;i<n;i++){const h=11+rand(i+y)*10;r(x+i*13,y-h,9,h,[red,teal,cream,leaf][i%4]);r(x+2+i*13,y-h-3,5,4,iron);r(x+i*13,y-h+5,8,4,cream);}
    };
    const tent=(x,y)=>{
      for(let i=0;i<65;i++)r(x+i,y-i,130-2*i,2,i<53?'#a65835':gold);
      for(let i=0;i<41;i++)r(x+34+i*.72,y-i,62-1.44*i,2,'#342a2a');
      l(x+65,y-64,x+11,y,cream);l(x+65,y-64,x+120,y,cream);
    };
    const turbine=(x,y)=>{
      r(x-5,y,10,98,'#cec8a1');r(x-8,y+86,16,12,iron);
      for(let i=0;i<4;i++){const f=t*.00073+i*Math.PI*.5;l(x,y,x+Math.cos(f)*51,y+Math.sin(f)*51,cream,5);l(x,y,x+Math.cos(f+.14)*47,y+Math.sin(f+.14)*47,'#bd6851',2);}
      r(x-6,y-6,13,13,red);
    };
    if(yards.includes(z)||z==='greenhouse')skyline(c,t);
    else{
      r(0,0,640,180,'#101923');r(0,35,640,135,col);
      for(let i=0;i<18;i++)r(36*i,35,2,130,'#09191f2e');
      for(let i=0;i<7;i++){r(23+i*97,39,53,5,cream);g(47+i*97,47,68,'#f1dda648');}
    }
    r(0,164,640,236,col);
    for(let j=0;j<14;j++)for(let i=0;i<17;i++)r(i*39,164+j*18,38,17,rand(i+j*47)>.5?'#15222a24':'#e3eab218');
    if(z==='gym'){
      r(0,134,640,30,'#754141');r(87,62,80,47,'#e2d6b3');r(93,68,68,35,'#ca5840');r(97,72,60,27,'#c2c3a9');
      r(109,99,38,4,red);for(let i=0;i<5;i++)l(111+i*8,103,116+i*5,120,cream);
      r(386,57,153,62,ink);label('HOME   AWAY',401,74,16,cream);label('42 : 39',404,106,26,gold);
      wheel(320,257,75,cream);r(318,165,4,235,cream);r(0,340,640,4,cream);
      for(let i=0;i<4;i++){r(107+34*i,225,33,61,'#4d756e');r(110+34*i,230,27,51,'#355558');r(114+i*34,234,19,3,teal);}
      wheel(449,293,14,'#de7e39',24);r(427,290,44,3,ink);r(448,268,3,46,ink);
    }else if(z==='market'){
      for(let x=16;x<640;x+=103){
        r(x,63,94,96,ink);
        for(let j=0;j<3;j++){bottles(x+3,93+j*30,7);r(x,94+j*30,94,3,iron);}
      }
      for(let i=0;i<21;i++)r(32*i,35,32,17,i%2?'#e5c993':red);
      r(96,232,151,57,'#335050');r(94,229,156,14,cream);r(116,203,36,25,ink);r(120,207,29,16,teal);
      r(400,274,151,46,'#bdd6cf');r(405,279,139,19,'#53808c');r(472,277,3,29,cream);bottles(416,275,8);
    }else if(z==='lab'){
      for(let i=0;i<6;i++){
        const x=50+i*99;r(x,55,52,100,ink);r(x+6,63,40,84,'#296460');
        for(let j=0;j<10;j++)r(x+12+rand(i*6+j)*26,143-(j*9+t/64)%76,3,3,'#7adfbe');
        g(x+26,106,64,'#50ffc639');
      }
      r(94,240,156,44,'#7d9290');r(93,238,160,8,'#cfdecc');bottles(108,237,7);
      r(422,246,100,64,'#c2d5c5');r(431,250,81,32,ink);
      for(let i=0;i<79;i++)r(432+i,267+Math.sin((i+t/37)*.3)*6,1,2,'#7fe8a5');
    }else if(z==='garage'){
      for(let i=0;i<13;i++)r(146,54+i*8,333,6,'#52626a');
      r(400,131,126,30,'#954835');r(418,107,81,27,red);r(425,110,63,19,'#293d46');
      for(const x of [423,506])wheel(x,158,10,ink,10);
      for(let i=0;i<3;i++){r(101,235+i*17,141,16,red);r(141,237+i*17,54,3,cream);}
      for(const x of [436,484]){wheel(x,293,19,ink,13);wheel(x,293,12,iron,3);}
    }else if(z==='metro'){
      r(0,68,640,90,'#bdc9b8');r(0,127,640,16,'#bb5035');
      for(let i=0;i<9;i++){r(i*81+6,77,66,47,'#1c3745');r(i*81+11,81,54,37,'#4a6972');r(i*81+37,81,2,39,'#1f2b2f');}
      r(0,151,640,15,ink);r(0,173,640,7,gold);
      for(let j=0;j<67;j++)r(j*10,180,5,4,gold);
      for(let i=0;i<3;i++){r(112+i*42,228,35,61,'#506e79');r(115+i*42,232,29,53,'#324047');label('0'+(i+1),120+i*42,249,10,cream);}
      r(423,269,110,35,ink);r(427,271,102,24,'#405e57');label('EXIT   →',438,288,14,cream);
      if(s.base.daily.metro===s.day)g(477,278,95,'#eec58090');
    }else if(z==='greenhouse'){
      r(0,14,640,151,'#2f706b91');
      for(let i=0;i<8;i++){const x=i*88;r(x,54,5,110,ink);l(x,54,x+44,12,ink,4);l(x+44,12,x+88,54,ink,4);shrub(x,131,i);}
      for(const y of [56,98,159])r(0,y,640,4,iron);
      for(const [x,y] of [[95,252],[403,293],[12,353],[235,369]]){r(x,y,151,28,wood);for(let i=0;i<3;i++)shrub(x+i*47,y-19,x+i);}
    }else{
      if(['pier','camp','pump'].includes(z)){
        r(0,109,640,57,'#405f70');for(let i=0;i<86;i++)r((rand(i)*660+t*.009)%660,112+rand(i*4)*51,12+rand(i+6)*38,2,i%3?'#7d9293':'#efbc77');
      }
      if(z==='tower'){
        for(const x of [255,385])l(x,166,320,14,ink,6);
        for(let j=0;j<6;j++){const y=33+j*23,w=7+j*10;l(320-w,y,320+w+10,y+23,ink,2);l(320+w,y,320-w-10,y+23,ink,2);}
        r(317,10,9,10,red);g(320,13,35,s.base.signal?'#77f7a4':Math.sin(t/350)>0?'#ff523c':'#ef553322');
        r(421,240,96,69,ink);r(429,247,80,31,'#275254');for(let j=0;j<12;j++)r(431+j*6,270,4,-rand(j)*17,'#81dfba');r(433,288,59,4,cream);
      }else if(z==='pier'){
        for(let i=0;i<18;i++)r(0,165+i*14,640,12,i%2?'#79543d':'#86644e');
        for(let i=0;i<9;i++)r(i*82,134,9,45,'#3b3833');
        r(409,109,101,18,'#b65b3c');r(424,126,68,7,'#583f35');r(457,45,3,66,cream);for(let i=0;i<49;i++)r(461,55+i,i,1,'#d9c490');
        r(365,291,275,109,'#314f5e');for(let i=0;i<30;i++)r(366+rand(i)*256,294+rand(i+4)*98,15,2,teal);
        l(451,296,503,242,wood,3);l(505,244,514,320,cream);r(511,317,6,9,red);
      }else if(z==='park'){
        for(let i=0;i<9;i++)tree(c,i*79,168,96+i%3*26,i);
        for(let i=0;i<9;i++)shrub(388+i%4*46,280+Math.floor(i/4)*21,i);
        r(0,333,640,67,'#294a53');for(let i=0;i<41;i++)r(rand(i)*634,340+rand(6+i)*57,21,4,'#5e8554');
      }else if(z==='camp'){
        tent(40,158);tent(355,148);tent(458,315);
        for(let j=0;j<16;j++){const h=13+rand(j+Math.floor(t/123))*24;r(413+j*2,301-h,2,h,j%2?red:gold);}
        g(429,283,74,'#ff9b4077');
        window.DormArt.sprite(c,474,283,'student',0,'left',false,null,1,'stranger');
      }else if(z==='farm'){
        turbine(337,66);r(62,96,136,69,'#964b35');for(let i=0;i<44;i++)r(39+i*2,96-i,184-i*4,2,'#472f35');r(108,110,45,56,ink);
        for(let i=0;i<160;i++){const x=370+rand(i)*256,y=298+rand(i+17)*96;l(x,y,x+Math.sin(t/550+i)*4,y-25,'#bc963c',2);r(x-2,y-28,5,9,gold);}
      }else if(z==='pump'){
        for(let i=0;i<4;i++){const x=30+i*165;r(x,57,91,108,'#42696d');r(x+10,60,12,91,'#5e8180');r(x-3,55,97,7,iron);r(x-3,107,97,8,iron);}
        r(387,281,230,26,iron);r(445,240,29,66,iron);wheel(460,267,21,red,6);r(438,264,44,5,red);
      }
      if(z!=='farm')crate(113,249,106,38);else{crate(143,241);crate(107,261);crate(177,259);}
      rain(c,t,88);
    }
    for(const [i,id] of E.AREAS[z].links.entries()){
      const x=ports(z)[i];r(x-1,120,4,49,ink);r(x-28,111,56,16,'#203934');r(x-26,113,52,2,teal);label('↗',x-6,125,14,cream);
    }
    if(s.base.daily[z]!==s.day)g(463,277,48,'#91edcb45');
  }
  function draw(c,s,t) {
    if(E.D.sites[s.zone])return district(c,s,t);
    const {box:r,glow:g,label,line}=brushes(c), z=s.zone;
    const outside=['roof','yard'].includes(z);
    const palette={stairs:'#374c50',clinic:'#477572',library:'#735247',canteen:'#865341',yard:'#445550',roof:'#465561'};
    if(outside)skyline(c,t);else r(0,0,640,400,ink);
    r(0,164,640,236,outside?'#3d525a':'#37464a');
    for(let i=0;i<12;i++)for(let j=0;j<19;j++)r(j*37,164+i*21,36,20,rand(67*i+j)>.5?'#a0bdad12':'#08151d10');
    if(outside){
      r(0,151,640,15,'#223336');r(0,151,640,2,'#8a9684');
      for(let i=0;i<100;i++)r(rand(i)*640,172+rand(i+16)*195,9+rand(i+3)*29,2,'#b8d6d020');
      if(z==='yard'){
        tree(c,21,178,127,11);tree(c,495,173,126,15);tree(c,305,177,109,9);
        for(let i=0;i<116;i++)r(rand(i)*640,178+rand(12+i)*208,4,2,i%3?'#ca9654':'#8d7247');
        for(let i=0;i<5;i++)r(117,241+i*8,120,6,'#946643');
        r(128,277,7,15,ink);r(216,277,7,15,ink);
      }else{
        for(let i=0;i<12;i++){r(45+i*49,105,3,54,ink);r(65+i*51,309,41,29,'#734e39');
          for(let j=0;j<9;j++)r(69+i*51+rand(j+i)*34,300-rand(i*11+j)*14,6,18,j%2?'#638452':'#7c974f');}
        r(0,105,640,3,ink);r(123,244,105,40,'#496263');r(123,245,105,3,teal);
        for(let i=0;i<5;i++){r(133+18*i,224,13,28,'#7baba4');r(136+18*i,221,7,5,cream);}
      }
    }else{
      r(16,42,608,122,palette[z]);r(16,147,608,18,'#202e33');
      for(let j=0;j<3;j++){
        const x=80+j*201;r(x,48,76,8,'#263b42');r(x+4,52,68,5,z==='library'?cream:'#c5ddc7');g(x+37,63,89,'#cde4cc38');
      }
      if(z==='stairs'){
        for(let i=0;i<12;i++){
          r(158,68+i*8,100,7,i%2?'#758280':'#596866');
          r(373,162-i*8,98,7,i%2?'#39444b':'#4e5f65');
        }
        label('4F',23,97,26,cream);r(140,235,72,50,'#79775a');
        for(let j=0;j<3;j++){r(143,239+j*15,65,13,'#505447');r(170,243+j*15,10,3,cream);}
        line(371,161,470,76,cream,2);
      }else if(z==='library'){
        for(let i=0;i<2;i++){
          const x=151+i*224;r(x,61,103,96,'#392e2b');
          for(let j=0;j<4;j++){r(x,80+j*23,103,4,'#ac7957');for(let k=0;k<14;k++)r(x+3+k*7,65+j*23+rand(k)*3,6,15,['#9a694b','#82633f','#c1a372','#516665'][Math.floor(rand(k*7+j)*4)]);}
        }
        r(119,237,109,50,'#a27d52');r(119,277,109,10,'#624436');r(134,245,46,21,cream);
        r(446,298,105,36,'#77553e');for(let i=0;i<10;i++)r(454+i*9,303,7,23,i%2?'#ae8867':'#445d59');
      }else if(z==='clinic'){
        r(277,60,77,76,'#cae0c9');r(305,70,20,55,'#ae524a');r(287,88,55,19,'#ae524a');
        r(115,232,118,52,'#99b5a6');r(121,241,104,38,'#647e77');
        for(let j=0;j<5;j++){r(127+j*19,248,13,22,'#d4debd');r(130+j*19,245,7,4,'#9d554e');}
        r(404,279,143,47,'#648e90');r(411,281,130,32,'#ccdcc5');r(450,281,90,33,'#88bcb3');
      }else{
        for(let j=0;j<6;j++){r(192+j*45,81,41,53,'#d5b986');r(197+j*45,88,31,23,'#974940');label('0'+(j+1),205+j*45,103,11,cream);}
        r(90,243,171,45,'#785647');r(90,238,171,18,'#baa279');for(let j=0;j<4;j++)r(99+j*40,242,32,10,'#5b5b54');
        for(let i=0;i<2;i++){r(372+i*128,289,91,36,'#804d34');r(372+i*128,288,91,25,'#b68b5a');}
      }
    }
    E.AREAS[z].links.forEach((id,i)=>{
      const x=ports(z)[i];
      if(!outside){r(x-33,72,66,93,ink);r(x-29,77,58,86,'#635d50');r(x-27,79,48,82,'#827967');r(x+16,130,6,4,cream);}
      else r(x-2,117,4,49,ink);
      r(x-32,104,64,19,'#1f423f');label(id.toUpperCase(),x-26,117,10,cream);r(x-26,164,52,2,'#a9d5ab');
    });
    if(outside)rain(c,t);
  }
  function death(c,s,t,start) {
    const d=s.death, {box:r,label,glow:g}=brushes(c), a=window.DormArt;
    const ms=t-start, cause=d?.cause, attacked=['bite','claw','ambush','breach'].includes(cause);
    const p=Math.min(1,ms/1080),fall=Math.max(0,Math.min(1,(ms-1120)/800));
    const x=310-24*fall,y=249+5*fall;
    c.save();
    if(ms>1000&&ms<1280)c.translate(Math.sin(ms*.09)*3,Math.cos(ms*.08)*2);
    if(attacked){
      const u=523-177*p*p;
      a.zombie(c,u,250,d.enemy||'walker',Math.min(ms,1660),false,1.68,E.I.profiles[d.variant]);
      if(p>.91 && cause==='bite'){r(323,181,28,20,'#62775b');r(322,194,18,4,'#853b33');}
    }else if(['hunger','thirst','fatigue'].includes(cause)) {
      const color = cause==='thirst' ? '#85d1eb' : '#eca364';
      const status = {hunger:'FOOD',thirst:'WATER',fatigue:'ENERGY'}[cause];
      label(status+'  0',351,197,11,color);
      for(let i=0;i<6;i++)r(350+i*11,204,9,5,i<6-p*6?color:'#533b3b');
    }else if(cause==='rubble'||cause==='watch') {
      for(let j=0;j<6;j++)r(271+j*12,60+p*p*126+j%3*8,12,28,j%2?'#a4805b':'#734c3c');
    }else if(['glass','search'].includes(cause))for(let i=0;i<26;i++)r(270+rand(i)*94,243+rand(36+i)*15,5,2,'#dae4c8');
    c.save();c.translate(x,y);c.rotate(-fall*fall*1.57);c.translate(0,Math.sin(p*6)*4);
    a.sprite(c,0,0,s.look,0,'right',true,null,1.65,s.character);c.restore();
    if(ms>1020&&ms<2120){
      const f=(ms-1020)/1100;
      g(302,212,110,'rgba(210,50,36,'+(.55*(1-f))+')');
      label('−'+(d?.amount||0),276,159-f*24,20,'#ffad86');
      if(attacked)for(let i=0;i<16;i++)r(318+Math.sin(i*7)*f*42,199+Math.cos(i)*f*45+f*f*56,3,3,'#b64c40');
    }
    const v=c.createRadialGradient(304,220,24,304,220,280);
    v.addColorStop(0,'#120c0c00');v.addColorStop(1,'#090609ef');r(0,0,640,400,v);
    r(252,277,120,4,'#291819');r(252,277,120*(1-Math.min(1,Math.max(0,(ms-1020)/460))),4,'#dc7459');
    c.restore();
  }
  window.Campus={title,spots,distance,draw,death};
})();
