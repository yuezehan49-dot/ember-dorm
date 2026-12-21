// Profiles retain walker/runner save IDs. Distance, tell, rush and recovery are in world px / ms.
(function(root){
  'use strict';
  const variants={
    403:['宿舍游荡者','歪肩扑咬','student','#668688',88,62,1450,230,1240,40,0,0],
    402:['护肩前锋','低身突进','captain','#ae5b3c',128,70,1100,180,1300,38,0,0],
    stairs:['巡楼员','踏步猛撞','guard','#446692',91,80,1350,300,1500,45,4,0],
    roof:['雨披花匠','藤蔓缠足','hood','#748e49',76,84,1400,320,1460,45,9,0],
    yard:['落叶清扫工','横扫','broom','#ce7943',82,65,1300,310,1500,53,6,0],
    clinic:['夜班护工','麻痹抓握','medic','#adccc4',100,56,1210,205,1220,34,12,0],
    canteen:['围裙厨工','沉肩碾压','cook','#bfaf8c',72,69,1600,380,1740,51,7,0],
    library:['失声馆员','闭架伏击','books','#65648f',114,91,1250,156,1490,36,0,11],
    tower:['信号检修员','啸叫突袭','antenna','#ce693d',106,86,1450,255,1550,45,0,19],
    gym:['短跑队长','起跑冲刺','sprinter','#b6444c',152,101,1360,155,1700,31,5,0],
    market:['超市理货员','货箱推挤','porter','#498974',83,68,1500,290,1510,48,5,6],
    lab:['隔离实验员','泄压扑击','hazmat','#bea94f',94,73,1560,315,1670,54,10,0],
    garage:['油污机修工','重靴震地','mechanic','#536e81',68,64,1620,365,1750,56,0,12],
    metro:['末班检票员','越闸飞扑','conductor','#475378',138,106,1460,200,1700,35,0,8],
    greenhouse:['寄生育苗员','荆棘缠绕','sprout','#4a936b',74,78,1410,310,1470,49,8,0],
    pier:['溺水渔夫','拖网','fisher','#c3943a',82,90,1560,330,1630,52,11,0],
    camp:['失联背包客','背囊冲撞','pack','#8b5842',90,72,1340,256,1360,46,4,5],
    park:['苔衣巡林员','斜身扑袭','ranger','#66814d',117,83,1180,194,1440,37,6,0],
    pump:['锈水潜工','沉罐震荡','diver','#457e8c',65,70,1680,403,1860,55,7,7],
    farm:['草帽收割者','田埂长扑','farmer','#977746',93,95,1490,263,1570,41,8,0]
  };
  const profiles={};
  for(const [key,[name,skill,look,color,speed,reach,tell,rush,rest,radius,drain,noise]] of Object.entries(variants)){
    const wide=radius>=48;
    const hint=wide?'离开大圈':reach>=83?'提前横移':'避开落点';
    profiles[key]={key,name,skill,look,color,speed,reach,tell,rush,rest,radius,drain,noise,hint};
  }
  function profile(s){
    return profiles[s.hunt?.lead]||profiles[s.zone==='hall'?s.room:s.zone]||profiles[s.threat==='runner'?'402':'403'];
  }
  function onHit(s,received){
    if(received<=0)return;
    const v=profile(s);
    s.energy=Math.max(0,s.energy-v.drain);
    s.noise=Math.min(100,s.noise+v.noise);
  }
// Legs, trunk, shoulders, waist, pelvis, head, arms, limb thickness,
  // forward stoop, stride, knee lift, reach angle (degrees), cadence.
  const bodies={
    student:   [17,20,21,16,16,17,20,6,  4,5,3,18,135],
    captain:   [14,21,34,20,19,15,24,9, 11,9,6,27, 88],
    guard:     [24,23,27,23,20,16,24,7,  1,5,5,55,140],
    hood:      [13,18,16,24,21,16,31,5,  8,3,2,10,180],
    broom:     [22,15,23,15,17,15,28,5, 14,7,2, 4,155],
    medic:     [21,26,16,12,19,14,32,4,  2,5,3,65,112],
    cook:      [12,28,31,42,30,19,19,10, 3,4,4,32,186],
    books:     [28,22,14,10,12,15,34,4,  6,9,7, 3,105],
    antenna:   [18,26,25,17,18,16,23,6, 10,6,4,45,107],
    sprinter:  [26,15,25,12,14,13,22,6, 15,13,10,24,74],
    porter:    [13,16,24,29,26,18,18,8,  6,3,3, 7,154],
    hazmat:    [20,23,30,26,25,22,24,8,  0,6,6,24,126],
    mechanic:  [12,19,39,27,22,17,32,11,11,5,3,44,174],
    conductor: [26,27,20,15,15,16,28,5,  0,11,8,55,89],
    sprout:    [15,26,17,21,13,14,31,5, -4,4,2,12,181],
    fisher:    [17,25,31,18,16,17,37,7, 12,6,2,36,167],
    pack:      [16,15,18,13,17,16,23,6, 11,6,3,67,121],
    ranger:    [24,19,19,14,20,16,20,5,  9,8,5,13, 96],
    diver:     [16,26,37,36,29,22,28,10, 5,3,6,54,210],
    farmer:    [29,21,24,18,16,14,36,5, 14,7,4,20,152]
  };
  for(const v of Object.values(profiles)){
    v.body=bodies[v.look];
    if(['books','sprinter','conductor','ranger'].includes(v.look)){
      v.tracking=.38;v.hint='红圈停下后横移';
    }
    if(['diver','mechanic','cook'].includes(v.look)){
      v.slam=true;v.hint='震地前离开大圈';
    }
    if(['sprout','hood','fisher','medic'].includes(v.look)){
      v.pull=17;v.hint='躲开牵扯';
    }
  }

  // Project each joint separately onto integer pixel coordinates. The mask mode
  // deliberately skips props, costume, eyes and colour for silhouette tests.
  function draw(c,v,t,hit,phase,f=0,mask=false){
    const k=v.look;
    const [legs,trunk,shoulder,waist,pelvis,head,arm,thick,stoop,step,lift,pitch,period]=v.body;
    const warn=phase==='warn',rush=phase==='rush',angle=t/period;
    const still=phase==='recover'||phase==='fall',stride=still?0:Math.sin(angle);
    const skin=hit?'#fff2d5':'#a2af86',dark='#23323b',red='#ab4938',cream='#e4d4ac',gold='#f7bf55';
    const cloth=hit?'#ffdda7':v.color;
    const box=(x,y,w,h,color)=>{c.fillStyle=mask?'#e5d9bf':color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
    function limb(x,y,X,Y,size,color){
      const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/2));
      for(let i=0;i<=n;i++)box(x+(X-x)*i/n-size/2,y+(Y-y)*i/n-size/2,size,size,color);
    }
    const hip=-legs+Math.round(Math.abs(stride)*2+(warn?f*4:0));
    const neck=hip-trunk,forward=stoop+(rush?7:warn?-5*f:stride*1.6);
    const sx=-forward,sy=neck+4;
    if(!mask)box(-pelvis*.86,-2,pelvis*1.72,5,'#0c182184');
    for(const side of [-1,1]){
      const x=side*pelvis*.27,foot=x+side*stride*step;
      const heel=-3-(still?0:Math.max(0,side*Math.cos(angle))*lift);
      const knee=(x+foot)*.5-(side===1?1:3)-Math.abs(heel)*.32;
      const kneeY=(hip+heel)*.52;
      limb(x,hip,knee,kneeY,thick+1,dark);
      limb(knee,kneeY,foot,heel,thick,side===1?'#41545a':'#344049');
      box(foot-thick,heel-1,thick+4,4,k==='diver'||k==='mechanic'?'#b38a4d':dark);
    }
    function hand(side){
      const start=sx+side*shoulder*.38;
      const near=side===-1;
      const alpha=(near?pitch:121)*Math.PI/180+(near?1:-1)*stride*.23;
      const bend=warn?f*.95:rush?-.55:0;
      const settle=phase==='fall'?Math.min(1,f*1.3):0;
      const a=(alpha+bend)*(1-settle)+(Math.PI/2+side*.36)*settle;
      const b=(alpha-(near?.61:1.17)+bend*.64)*(1-settle)+(Math.PI/2-side*.07)*settle;
      const ex=start-Math.cos(a)*arm*.48,ey=sy+Math.sin(a)*arm*.48;
      const hx=ex-Math.cos(b)*arm*.52,hy=Math.min(-6,ey+Math.sin(b)*arm*.52);
      limb(start,sy,ex,ey,thick+2,near?cloth:dark);
      limb(ex,ey,hx,hy,thick,near?skin:'#6f806b');
      box(hx-thick*.65,hy-3,thick+1,thick+2,skin);
    }
    hand(1);
    for(let row=0;row<trunk;row++){
      const q=row/trunk;
      const span=q<.58?shoulder+(waist-shoulder)*Math.sin(q/.58*1.57):waist+(pelvis-waist)*(q-.58)/.42;
      const left=sx*(1-q)-span*.5-Math.max(0,waist-shoulder)*.27*Math.sin(q*Math.PI);
      box(left,neck+row,span,2,cloth);
      box(left+Math.round(span*.7),neck+row,Math.floor(span*.3),2,'#17232a55');
    }
    const headX=sx-head*.28,headY=neck-head*.85;
    box(headX-head*.51,headY,head,head*.94,dark);
    box(headX-head*.51,headY+head*.24,head*.9,head*.74,skin);
    box(headX-head*.56,headY+head*.55,head*.65,4,'#35423d');
    box(headX-head*.56,headY+head*.6,4,2,warn?'#ff5836':'#ffc865');
    box(headX-head*.6,headY+head*.86,head*.49,4,'#503630');
    if(mask){hand(-1);return;}
    const r=(x,y,w,h,color)=>{
      if(y<=-39){
        const scale=head/18;
        box(headX+(x+5)*scale,headY+(y+50)*scale,w*scale,h*scale,color);
      }else{
        const q=(-15-y)/21;
        box(x*shoulder/22+sx*q,hip-q*trunk,w*shoulder/22,h*trunk/21,color);
      }
    };
    const band=(color)=>r(-11,-25,21,4,color);
    const brim=(color)=>{r(-17,-53,22,7,color);r(-22,-48,27,3,color);};
    const cross=(x,y)=>{r(x+2,y,3,8,red);r(x,y+3,8,3,red);};
    switch(k){
      case 'student':r(-3,-33,4,12,cream);r(2,-25,6,7,'#87b8c8');r(-10,-51,10,4,dark);break;
      case 'captain':r(-16,-38,15,9,'#7e8c91');r(5,-37,13,10,'#93a2a6');r(-18,-52,23,4,red);r(4,-51,12,3,red);break;
      case 'guard':brim(dark);r(-12,-52,4,4,gold);band('#95ccae');r(6,-36,7,3,gold);break;
      case 'hood':r(-16,-55,19,9,cloth);r(0,-49,7,15,cloth);r(8,-30,7,20,cloth);r(13,-23,5,14,cloth);break;
      case 'broom':band(gold);r(10,-57,3,47,'#8c573b');r(8,-16,10,11,'#baa572');brim('#d07b49');break;
      case 'medic':brim(cream);cross(-11,-55);r(-16,-38,13,6,'#729f9f');cross(-1,-31);break;
      case 'cook':r(-16,-57,21,11,cream);r(-18,-59,9,8,cream);r(-10,-62,10,8,cream);r(-8,-29,16,16,cream);r(0,-21,5,5,red);break;
      case 'books':r(-18,-43,8,6,'#92bcca');r(-8,-43,7,6,'#82a9bf');r(6,-31,11,16,'#733d39');r(6,-29,10,3,cream);r(-5,-35,6,18,'#b18d62');break;
      case 'antenna':box(sx+9,neck-1,13,23,dark);box(sx+16,neck-27,2,29,'#a3b5b1');box(sx+15,neck-29,4,4,warn?cream:red);r(-2,-49,8,13,dark);band(cream);break;
      case 'sprinter':r(-14,-51,21,4,cream);r(5,-50,14,3,cream);r(-5,-30,11,11,cream);r(0,-29,3,8,red);break;
      case 'porter':brim(cloth);r(4,-31,18,17,'#956448');r(11,-31,4,17,'#e7c48a');band('#d6ab66');break;
      case 'hazmat':r(-17,-55,23,10,cloth);r(2,-46,6,14,cloth);r(-18,-44,18,7,'#356679');r(-20,-38,10,7,dark);r(-9,-42,5,3,'#a1eaed');band(dark);break;
      case 'mechanic':r(-16,-53,21,10,'#4e5459');r(-18,-48,14,4,'#92b6bc');r(5,-37,9,11,'#735b45');band('#312e2e');break;
      case 'conductor':brim('#243454');r(-18,-56,23,6,'#293b5b');r(-18,-50,23,2,gold);r(-5,-35,4,15,red);r(3,-31,6,4,cream);break;
      case 'sprout':for(let i=0;i<5;i++){r(i*5-15,-54-i%3*4,4,12,'#93af54');r(i*5-17,-55-i%3*4,8,5,'#c7bd58');}r(4,-33,11,11,'#9dac4e');break;
      case 'fisher':brim(gold);r(4,-49,6,17,'#d1a654');r(-15,-33,26,6,'#823d29');for(let i=0;i<4;i++)box(sx+13+i*3,neck+12,1,13,cream);break;
      case 'pack':r(5,-38,16,28,'#703931');r(6,-38,13,4,'#d6a765');r(9,-24,12,9,'#985540');r(-6,-35,5,21,'#c5ac79');break;
      case 'ranger':brim('#465e36');r(-15,-55,13,5,'#637444');r(-13,-35,22,6,red);r(6,-35,13,4,red);break;
      case 'diver':r(-19,-55,25,23,'#a47a42');r(-21,-50,18,13,'#253d48');r(-18,-47,9,4,'#b2e2e2');r(9,-38,8,21,'#75938b');band('#c49d5e');break;
      case 'farmer':r(-15,-58,18,12,'#bb9049');r(-26,-49,38,4,'#dfb45a');r(-16,-52,21,3,red);r(-7,-29,15,16,'#46647b');break;
    }
    hand(-1);
    if(warn){r(-17,-41,5,3,'#fff2ae');r(-21,-40,12,1,'#ff7040');}
  }
  const api={profiles,profile,onHit,draw};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Infected=api;
})(globalThis);
