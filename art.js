/* Original procedural pixel scenes and 32×48 character animation. */
(function () {
  'use strict';
  const P = { ink: '#101c21', wall: '#3b4d50', wallLight: '#506363', floor: '#394647', seam: '#303c3f', wood: '#766853', woodDark: '#493e35', mint: '#a5c78b', blue: '#609999', red: '#a46355' };
  const rect = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
  function line(c, x, y, w, color) { rect(c, x, y, w, 1, color); }
  function text(c, str, x, y, color = '#b9c4b6', size = 10) { c.fillStyle = color; c.font = `${size}px monospace`; c.fillText(globalThis.DormLocale?.text(str)??str, x, y); }
  function shadow(c, x, y, w, h) { rect(c, x + 6, y + 8, w, h, '#243136'); }
  function bed(c, x, y, alt = false) {
    shadow(c, x, y, 70, 105);
    rect(c, x, y, 70, 108, '#1a282d');
    rect(c, x + 4, y + 4, 62, 97, '#728283');
    rect(c, x + 7, y + 8, 56, 83, alt ? '#626f65' : '#597c7e');
    rect(c, x + 9, y + 27, 52, 67, alt ? '#6b766a' : '#52777a');
    for (let j = 31; j < 90; j += 10) line(c, x + 11, y + j, 49, alt ? '#788071' : '#638a89');
    rect(c, x + 14, y + 8, 41, 17, '#b1b4a0');
    rect(c, x + 17, y + 9, 36, 11, '#c9c8af');
    rect(c, x + 1, y - 6, 4, 119, '#627574');
    rect(c, x + 65, y - 6, 4, 119, '#627574');
    rect(c, x, y - 6, 70, 4, '#85928a');
    rect(c, x, y + 100, 70, 4, '#96a096');
    rect(c, x + 3, y + 105, 5, 10, '#223237');
    rect(c, x + 60, y + 105, 5, 10, '#223237');
    // Folded campus hoodie.
    rect(c, x + 40, y + 67, 17, 21, '#3e5153');
    rect(c, x + 43, y + 69, 11, 6, '#9ca891');
  }
  function desk(c, x, y, width = 94) {
    shadow(c, x, y, width, 34);
    rect(c, x + 4, y + 25, 5, 29, '#332f2b');
    rect(c, x + width - 10, y + 25, 5, 29, '#332f2b');
    rect(c, x, y + 9, width, 26, '#504536');
    rect(c, x, y, width, 24, '#8a795b');
    rect(c, x, y, width, 3, '#a39472');
    line(c, x + 3, y + 20, width - 6, '#6a5a44');
    rect(c, x + 12, y - 10, 28, 23, '#263238');
    rect(c, x + 15, y - 7, 22, 15, '#395055');
    rect(c, x + 9, y + 12, 36, 7, '#afb2a0');
    line(c, x + 12, y + 14, 27, '#6c7c76');
    rect(c, x + width - 29, y + 4, 12, 15, '#a87360');
    rect(c, x + width - 27, y + 1, 12, 13, '#bec1a5');
    line(c, x + width - 25, y + 5, 7, '#808d7d');
  }
  function cabinet(c, x, y, s, t) {
    shadow(c, x, y, 65, 84);
    rect(c, x, y, 65, 85, '#213337');
    rect(c, x + 3, y + 2, 59, 76, '#61716b');
    rect(c, x + 6, y + 6, 25, 67, '#718079');
    rect(c, x + 34, y + 6, 25, 67, '#53675f');
    for (let j = 13; j < 25; j += 4) { line(c, x + 10, y + j, 17, '#485f57'); line(c, x + 38, y + j, 17, '#3f534d'); }
    rect(c, x + 25, y + 36, 3, 8, '#b8bba2');
    rect(c, x + 37, y + 36, 3, 8, '#b8bba2');
    rect(c, x + 6, y + 80, 4, 8, '#15262a');
    rect(c, x + 56, y + 80, 4, 8, '#15262a');
    rect(c, x + 15, y - 11, 29, 11, '#9b8966');
    rect(c, x + 28, y - 11, 4, 10, '#b1ac8c');
    if (s.counted) {
      rect(c, x + 5, y + 29, 55, 42, '#1b2e2e');
      for (const shelf of [49, 69]) rect(c, x + 5, y + shelf, 55, 3, '#a3926d');
      for (let i = 0; i < Math.min(16, s.food); i++) {
        const px = x + 8 + (i % 8) * 6, py = y + 58 - Math.floor(i / 8) * 20;
        rect(c, px, py, 5, 11, '#d39253');
        rect(c, px, py + 3, 5, 4, '#fff3ba');
        c.globalAlpha = 1;
      }
    }
  }
  function plant(c, x, y) {
    rect(c, x - 7, y, 15, 12, '#9b7360'); rect(c, x - 9, y - 2, 19, 4, '#c09873');
    rect(c, x, y - 22, 2, 22, '#4c775c');
    rect(c, x - 9, y - 18, 10, 7, '#70956b'); rect(c, x + 2, y - 26, 10, 7, '#547e60');
    rect(c, x - 5, y - 29, 6, 11, '#83a277'); rect(c, x + 3, y - 12, 10, 5, '#87a678');
  }
  function bottle(c, x, y) { rect(c, x + 2, y, 4, 3, '#b6cbbd'); rect(c, x, y + 3, 8, 13, '#78a5a2'); rect(c, x + 1, y + 7, 6, 5, '#ccd0b8'); }
  function floor(c, x, y, w, h, corridor = false) {
    rect(c, x, y, w, h, corridor ? '#343f43' : P.floor);
    for (let r = 0; r < h; r += 24) {
      for (let col = 0; col < w; col += 32) {
        rect(c, x + col, y + r, 31, 23, (r / 24 + col / 32) % 3 === 0 ? '#3d4a4a' : corridor ? '#374247' : '#404d4c');
        line(c, x + col + 1, y + r + 1, 28, '#455251');
        if ((col + r) % 5 === 0) { rect(c, x + col + 10, y + r + 10, 2, 1, '#56605b'); rect(c, x + col + 17, y + r + 16, 3, 1, '#2e3d3f'); }
      }
    }
  }
  const costumes = {
    engineer: { top: '#8ba579', dark: '#516a56', hair: '#24383b', height: 1, width: 1 },
    athlete: { top: '#ca8654', dark: '#805137', hair: '#433529', height: 1.12, width: 1.16 },
    medic: { top: '#d0c7a8', dark: '#8d9e94', hair: '#724f43', height: .94, width: .91 },
    scout: { top: '#8c87b1', dark: '#534f75', hair: '#30313d', height: 1.04, width: .91 },
    roommate: { top: '#a0b6b7', dark: '#677c89', hair: '#353d4c', height: .94, width: .93 },
    stranger: { top: '#b3a05f', dark: '#73653b', hair: '#513e2d', height: 1.06, width: 1.04 }
  };
  function tool(c, id, x, y) {
    if(id==='axe'){rect(c,x,y-26,3,37,'#b88050');rect(c,x-4,y-25,17,8,'#c24a37');rect(c,x+8,y-27,6,14,'#c24a37');rect(c,x+12,y-26,3,12,'#f3e6d4');}
    if(id==='hammer'){rect(c,x,y-26,4,36,'#d8a046');rect(c,x-9,y-30,22,10,'#4a585b');rect(c,x-10,y-29,23,5,'#8fa5a0');rect(c,x+8,y-30,5,10,'#d1e5db');}
    if(id==='fork'){rect(c,x,y-37,3,53,'#879999');rect(c,x-5,y-34,13,3,'#95d4c9');for(let i=-5;i<=5;i+=5)rect(c,x+i,y-46,2,14,'#b7e4da');rect(c,x,y-19,3,14,'#c6874e');}
    if (id === 'pipe') { rect(c, x, y - 23, 3, 32, '#a4b9b3'); rect(c, x + 1, y - 23, 2, 26, '#d1d7bf'); rect(c, x - 1, y, 5, 6, '#4a655d'); }
    if (id === 'knife') { rect(c, x, y - 13, 3, 14, '#d5ddcd'); rect(c, x + 1, y - 16, 2, 5, '#e5e5cc'); rect(c, x - 1, y + 1, 5, 7, '#675342'); }
    if (id === 'bat') { rect(c, x - 2, y - 27, 7, 23, '#bf9561'); rect(c, x - 1, y - 27, 3, 20, '#e0ba7e'); rect(c, x, y - 4, 3, 15, '#95734b'); rect(c, x - 1, y + 2, 5, 7, '#d0c1a0'); }
    if (id === 'spear') { rect(c, x, y - 39, 3, 57, '#a28c66'); rect(c, x - 2, y - 40, 7, 7, '#bcc6b8'); rect(c, x, y - 48, 3, 9, '#e0d6b6'); rect(c, x - 2, y - 31, 7, 7, '#657c71'); }
  }
  function sprite(c, x, y, appearance = 'student', frame = 0, direction = 'down', wounded = false, equipped = null, scale = 1, character = 'engineer', swing=0,lean=0,armor,custom={},casting=null) {
    const base=costumes[character]||costumes.engineer;
    const clothes=['','engineer','athlete','medic','scout'][custom.coat]||character;
    const hair=['','engineer','medic','scout','athlete'][custom.hair]||character;
    const [width,height]=[null,[.81,.99],[1.26,1.04],[.96,1.12],[.93,.88]][custom.body]||[base.width,base.height];
    const [top,dark]=[null,['#83ab78','#465941'],['#cd605a','#813e3a'],['#6896c5','#3c557e'],['#e6ac56','#925331'],['#e6e7d0','#82979c']][custom.tint]||[costumes[clothes].top,costumes[clothes].dark];
    const p={width,height,top,dark,hair:['','#20212b','#914a3b','#c7d3dc','#c39261'][custom.dye]||base.hair};
    const skin=['','#f6d1b1','#cca079','#965f44'][custom.skin]||'#deb893';
    const shoe=['','#f7eee0','#513931','#d66343'][custom.shoes]||'#d2cfb6';
    c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(scale * p.width, scale * p.height);
    rect(c, -11, -2, 23, 5, '#1b2b2d');
    if(direction==='left'){c.scale(-1,1);direction='right';}
    if(casting){c.translate(casting.step,-casting.lift);lean=casting.lean;}
    if(lean||swing)c.rotate(lean+swing*.18);
    const stride = casting?casting.stride:frame ? Math.sin(frame * Math.PI / 2) * 3 : 0;
    c.translate(0, frame ? -Math.abs(stride) / 2 : Math.sin(Date.now() / 700) > .4 ? -1 : 0);
    const shorts = custom.pants?custom.pants===2||custom.pants===4:character==='athlete';
    const reach=direction==='right'?stride*1.8:0;
    rect(c, -7-reach/2, -16, 6, 14 + stride, shorts?skin:custom.pants===3?'#53583d':'#2a3d4d'); rect(c, 2+reach/2, -16, 6, 14 - stride, shorts?skin:custom.pants===3?'#717756':'#344b59');
    if (shorts) { rect(c, -8, -17, 17, 8, '#394a48'); rect(c, -8, -8, 7, 5, '#3c5553'); }
    if(custom.pants===4){rect(c,-10,-16,20,9,'#584464');for(let j=-9;j<=9;j+=4)rect(c,j,-15,2,8,'#957198');}
    if(custom.pants===3)for(const x of [-8,3])rect(c,x,-11,6,5,'#948058');
    const boot=custom.shoes===2||armor?.boots?4:0;
    for(const [x,y] of [[-8-reach,-3+stride],[2+reach,-3-stride]]){
      rect(c,x,y-boot,9,4+boot,armor?.boots?'#775641':shoe);rect(c,x,y+1,9,1,'#283139');
      if(boot)rect(c,x,y-boot,9,2,'#c7a77d');
    }
    rect(c, -9, -30, 18, 18, p.dark); rect(c, -7, -29, 14, 15, p.top);
    if(!casting){
      rect(c, -12, -28 + stride, 4, 12, p.top); rect(c, 9, -28 - stride, 4, 12, p.dark);
      rect(c,-12,-17+stride,4,5,skin);rect(c,9,-17-stride,4,5,skin);
    }
    c.save();c.translate(0,-33);c.scale([1,1.1,1.2,.87][custom.face||0],custom.face===1?1.05:1);c.translate(0,33);
    rect(c, -3, -33, 6, 5, '#bb8d71');
    if (hair === 'medic') { rect(c, -9, -42, 18, 19, p.hair); rect(c, -11, -37, 4, 14, p.hair); }
    if (hair === 'scout') { rect(c, -11, -44, 22, 17, p.dark); rect(c, 8, -37, 5, 20, p.hair); rect(c, 11, -25, 4, 12, p.hair); }
    rect(c,-7,-42,15,12,custom.skin?skin:'#d0aa86');rect(c,-5,-39,13,8,skin);
    if(custom.face===1)rect(c,-5,-31,11,2,skin);
    if(custom.face===3)rect(c,-3,-31,7,3,skin);
    if(custom.face===2)rect(c,-8,-36,17,6,skin);
    rect(c, -8, -44, 15, hair === 'athlete' ? 3 : 5, p.hair); rect(c, -9, -41, 4, hair === 'athlete' ? 4 : 9, p.hair);
    if (hair === 'medic') { rect(c, -7, -44, 3, 10, p.hair); rect(c, 6, -42, 3, 12, p.hair); rect(c, 5, -41, 4, 2, '#c8b77f'); }
    if (character === 'roommate') { rect(c, -6, -47, 6, 4, p.hair); rect(c, 3, -46, 5, 4, p.hair); }
    if (character === 'stranger') { rect(c, -8, -46, 17, 7, '#7e8152'); rect(c, -13, -40, 23, 3, '#b6ab70'); }
    if (direction !== 'up') {
      const look = direction === 'left' ? -2 : direction === 'right' ? 2 : 0;
      rect(c, -4 + look, -36, 2, 2, '#273233'); rect(c, 3 + look, -36, 2, 2, '#273233');
      if (custom.eyes===1||!custom.eyes&&character==='engineer') { rect(c, -6 + look, -38, 6, 5, '#526b60'); rect(c, 1 + look, -38, 6, 5, '#526b60'); rect(c, -5 + look, -37, 4, 3, '#a8c1af'); rect(c, 2 + look, -37, 4, 3, '#a8c1af'); }
      if(custom.eyes===2){rect(c,-6+look,-38,7,6,'#312c30');line(c,-7,-37,15,'#363139');}
      if (appearance === 'fierce') { line(c, -5 + look, -39, 4, '#423b34'); line(c, 2 + look, -39, 4, '#423b34'); }
      line(c, -1, -31, 4, '#9b6c56');
    } else rect(c, -7, -42, 14, 12, p.hair);
    if(armor?.helmet){rect(c,-10,-46,21,7,'#536757');rect(c,-11,-41,23,3,'#324b46');rect(c,-5,-47,11,2,'#b3bd93');}
    c.restore();
    if (clothes === 'engineer') { rect(c, -5, -28, 2, 15, '#d4cbac'); rect(c, 6, -24, 6, 11, '#897454'); rect(c, 7, -25, 1, 5, '#b6c6bc'); }
    if (clothes === 'athlete') { rect(c, -8, -30, 3, 17, '#e3cfab'); rect(c, 6, -30, 3, 17, '#e3cfab'); text(c, '7', -3, -19, '#f2e4bf', 9); }
    if (clothes === 'medic') { rect(c, -2, -29, 4, 16, '#f0d8bd'); rect(c, 5, -19, 9, 8, '#b7715e'); rect(c, 9, -18, 1, 5, '#f0d8bd'); line(c, 7, -16, 5, '#f0d8bd'); }
    if (clothes === 'scout') { rect(c, -4, -28, 3, 10, '#d6c4a8'); rect(c, -5, -23, 12, 8, '#293f45'); rect(c, -1, -22, 5, 5, '#8ea9a3'); rect(c, -10, -16, 8, 7, '#83735a'); }
    if (character === 'roommate') { for (let j = -28; j < -12; j += 5) line(c, -7, j, 14, '#b9c4bd'); rect(c, -13, -18, 8, 8, '#ac9978'); }
    if (character === 'stranger') { rect(c, -8, -31, 18, 6, '#af715b'); rect(c, -9, -25, 5, 11, '#af715b'); rect(c, 7, -23, 9, 14, '#4c6b68'); }
    if (direction === 'up') { rect(c, -7, -28, 14, 15, p.dark); rect(c, -5, -25, 10, 9, p.top); }
    if(armor?.vest){
      rect(c,-8,-27,16,13,'#192c30');
      rect(c,-7,-26,14,8,'#4a716e');rect(c,-6,-25,12,2,'#91aea1');
      for(let i=-7;i<7;i+=5)rect(c,i,-19,4,4,'#86937a');
      rect(c,-1,-26,2,8,'#293e45');
    }
    if(casting)window.SpellFX.hands(c,casting,p,skin,armor?.bracer);
    else if(armor?.bracer)for(const side of [-1,1]){
      const x=side===1?9:-13,y=-22-side*stride;
      rect(c,x,y,5,7,'#253337');rect(c,x,y,5,2,'#d8b777');rect(c,x,y+3,5,2,'#88b9bb');
    }
    if (wounded) { rect(c, -8, -23, 6, 4, '#ae6353'); rect(c, 4, -11, 3, 4, '#8e594f'); }
    if (equipped) {
      c.save();c.translate(14+swing*4,-16-stride-swing*7);
      c.rotate(swing*(equipped==='spear'?1.4:1.65)+stride*.05);
      tool(c,equipped,0,0);c.restore();
    }
    c.restore();
  }
  function zombie(c,x,y,type,t,hit=false,scale=1.3,variant,phase='chase',f=0){
    const I=window.DormEngine.I;
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
    I.draw(c,variant||I.profile({threat:type}),t,hit,phase,f);c.restore();
  }
  function dorm(c, s, t) {
    rect(c, 0, 0, 640, 400, '#142328');
    // Rain and campus silhouette beyond the window.
    rect(c, 244, 37, 148, 75, '#6b8b85');
    for (let i = 0; i < 9; i++) { const x = 244 + i * 18; rect(c, x, 64 - (i % 3) * 9, 15, 48, '#405f62'); for (let k = 0; k < 3; k++) rect(c, x + 4, 70 + k * 10, 3, 4, i === 5 ? '#9f9674' : '#779086'); }
    floor(c, 58, 110, 524, 240);
    rect(c, 47, 49, 546, 65, P.wall); rect(c, 47, 49, 546, 6, P.wallLight);
    rect(c, 47, 107, 546, 7, '#26393c');
    rect(c, 47, 49, 11, 308, '#52625e'); rect(c, 582, 49, 11, 308, '#33464a');
    rect(c, 47, 350, 546, 12, '#243639'); rect(c, 47, 350, 546, 3, '#66716a');
    // Blue-grey window, with slim curtains.
    rect(c, 236, 42, 164, 68, '#233c41'); rect(c, 244, 48, 148, 52, '#688983');
    for (let i = 0; i < 9; i++) { rect(c, 245 + i * 18, 75 - i % 3 * 8, 14, 25 + i % 3 * 8, '#425f61'); rect(c, 249 + i * 18, 80, 3, 5, '#96a28d'); }
    for (let i = 0; i < 15; i++) rect(c, 246 + (i * 37) % 145, 50 + ((t * .025 + i * 13) % 44), 1, 7, '#98b1a2');
    rect(c, 314, 48, 6, 54, '#adc1ad'); rect(c, 244, 73, 148, 3, '#8fa89c');
    rect(c, 234, 100, 168, 7, '#a9b4a0');
    rect(c, 228, 41, 15, 66, '#526e70'); rect(c, 393, 41, 16, 66, '#456669');
    for (let x of [230, 236, 396, 402]) rect(c, x, 43, 2, 60, '#70918b');
    // Soft stepped daylight, keeping the palette pixel based.
    c.globalAlpha = .08; for (let i = 0; i < 6; i++) rect(c, 239 - i * 5, 111 + i * 25, 166 + i * 12, 25, '#b5cdba'); c.globalAlpha = 1;
    bed(c, 75, 125); bed(c, 491, 125, true);
    cabinet(c, 163, 105, s, t);
    desk(c, 86, 289, 125); desk(c, 428, 290, 125);
    // Original desk chair, visible whether occupied or not.
    rect(c, 221, 277, 24, 6, '#8a7d61'); rect(c, 221, 283, 3, 21, '#5b6758');
    rect(c, 242, 283, 3, 21, '#5b6758'); rect(c, 221, 299, 24, 7, '#8a7d61');
    rect(c, 223, 305, 3, 9, '#46564f'); rect(c, 240, 305, 3, 9, '#46564f');
    plant(c, 268, 106); bottle(c, 369, 91);
    // Wall poster, timetable and shelf.
    rect(c, 104, 65, 49, 35, '#a7ad92'); rect(c, 109, 69, 39, 13, '#557b76');
    line(c, 111, 87, 31, '#6c7969'); line(c, 111, 92, 24, '#768470');
    rect(c, 449, 69, 47, 30, '#a6a58a'); for (let i = 0; i < 4; i++) line(c, 454, 75 + i * 5, 30 - i * 3, '#7c8973');
    rect(c, 508, 90, 53, 5, '#907b5d');
    for (let i = 0; i < 6; i++) rect(c, 512 + i * 6, 74 - i % 2 * 3, 5, 16 + i % 2 * 3, ['#769082', '#ae936e', '#8c6e62'][i % 3]);
    // Door, shoes and debris.
    rect(c, 283, 332, 74, 29, '#1a2b2e'); rect(c, 288, 335, 64, 21, '#6d6653');
    for (let i = 0; i < 4; i++) rect(c, 290 + i * 16, 336, 2, 19, '#857a5f');
    if (s.fortified) { rect(c, 279, 325, 83, 6, '#b39d70'); rect(c, 279, 335, 83, 5, '#806b4e'); rect(c, 291, 321, 5, 24, '#5b4b3a'); rect(c, 346, 321, 5, 24, '#5b4b3a'); }
    rect(c, 250, 322, 13, 7, '#838c7b'); rect(c, 266, 324, 10, 7, '#6d796e');
    rect(c, 232, 259, 12, 8, '#b0b09a'); line(c, 234, 262, 7, '#7f8c7d');
    rect(c, 389, 270, 9, 13, '#a59272'); rect(c, 387, 272, 12, 2, '#c0b795');
    // Red emergency light, backpack and transistor radio.
    rect(c, 63, 75, 14, 20, '#263b3e'); rect(c, 67, 80, 6, 9, Math.sin(t / 1000) > 0 ? '#bc8265' : '#856653');
    rect(c, 445, 276, 18, 13, '#2a3e40'); rect(c, 448, 279, 9, 7, '#718e78'); rect(c, 458, 272, 2, 10, '#abb4a1');
    rect(c, 461, 249, 23, 28, '#787a52'); rect(c, 465, 245, 15, 7, '#4a5e50'); rect(c, 464, 258, 18, 12, '#92966b');
    sprite(c, 527, 184, 'student', 0, 'down', false, null, .8, 'roommate');
    text(c, '404', 305, 381, '#6b827e', 12);
  }
  function corridor(c, s, t) {
    rect(c, 0, 0, 640, 400, '#142128');
    floor(c, 38, 151, 568, 160, true);
    rect(c, 28, 72, 588, 82, '#3e5052'); rect(c, 28, 72, 588, 5, '#6b7770');
    rect(c, 28, 140, 588, 14, '#2a3e43'); rect(c, 28, 309, 588, 17, '#26383e'); rect(c, 28, 309, 588, 4, '#68746a');
    for (const x of [85, 273, 463]) {
      rect(c, x - 6, 80, 73, 74, '#213237'); rect(c, x, 85, 60, 66, '#746f5d');
      rect(c, x + 4, 89, 51, 57, '#807965'); line(c, x + 6, 118, 46, '#615d50');
      rect(c, x + 47, 122, 5, 3, '#d0c7a5'); rect(c, x + 15, 94, 29, 13, '#283e41');
      text(c, x === 85 ? '404' : x === 273 ? '403' : '402', x + 20, 104, '#c6c9ae', 9);
      if (x!==85 && s.searchedRooms.includes(x===273?'403':'402')) { rect(c, x, 85, 44, 66, '#1b2b31'); rect(c, x + 38, 87, 14, 62, '#6c6754'); }
    }
    rect(c, 39, 214, 548, 3, '#60685c'); rect(c, 39, 217, 548, 1, '#25383d');
    // Fallen lockers and spilled papers.
    rect(c, 384, 264, 99, 39, '#22373b'); rect(c, 385, 256, 90, 39, '#5c6f68'); rect(c, 389, 258, 83, 5, '#8a9784');
    for (let i = 0; i < 5; i++) rect(c, 394 + i * 15, 267, 9, 2, '#354e4b');
    rect(c, 337, 285, 12, 8, '#a1aa91'); rect(c, 324, 271, 15, 10, '#778d7f');
    bottle(c, 240, 284);
    // Stairwell at the right, with silhouettes kept distant.
    rect(c, 563, 156, 43, 154, '#17282e'); for (let i = 0; i < 7; i++) rect(c, 567, 163 + i * 20, 36, 3, '#3e5255');
    rect(c, 561, 156, 3, 155, '#6e7d74');
    rect(c, 503, 79, 44, 17, '#355c4d'); text(c, 'EXIT', 509, 91, '#9dc49c');
    rect(c, 207, 85, 28, 40, '#9c9b80'); text(c, '!', 217, 108, '#795b47', 18);
    rect(c, 364, 90, 7, 16, '#b87356');
    c.globalAlpha = .04 + Math.sin(t / 800) * .015; rect(c, 350, 130, 40, 172, '#ffc69a'); c.globalAlpha = 1;
    if (s.encounter && !s.dead) {
      sprite(c, 403, 219, 'fierce', 0, 'left', false, null, 1, 'stranger');
      if (s.breakfast?.found) {
        rect(c, 393, 189, 20, 3, '#d5824c');
        rect(c, 395, 194, 12, 10, '#e3cd99');
        rect(c, 396, 196, 10, 8, '#8e5241');
        line(c, 398, 198, 6, '#edcf89');
      }
    }
    text(c, '4F / WEST WING', 42, 350, '#69817b', 10);
  }
  const spots = {
    dorm: [
      { id: 'cabinet', name: '储物柜', x: 196, y: 127, tx: 240, ty: 210 },
      { id: 'window', name: '窗边', x: 316, y: 104, tx: 320, ty: 155 },
      { id: 'roommate', name: '室友 · 林默', x: 531, y: 155, tx: 465, ty: 201 },
      { id: 'bed', name: '床铺', x: 109, y: 246, tx: 168, ty: 240 },
      { id: 'chair', name: '书桌旁的椅子', x: 235, y: 325, tx: 233, ty: 295 },
      { id: 'workbench', name: '工具桌', x: 155, y: 290, tx: 225, ty: 281 },
      { id: 'door', name: '房门', x: 320, y: 345, tx: 319, ty: 308 },
      { id: 'radio', name: '对讲机', x: 458, y: 288, tx: 413, ty: 271 }
    ],
    corridor: [
      { id: 'door', name: '返回 404', x: 115, y: 122, tx: 115, ty: 202 },
      { id: 'room', name: '搜索相邻房间', x: 304, y: 121, tx: 305, ty: 201 },
      { id: 'stairs', name: '楼梯间 · 危险', x: 570, y: 195, tx: 542, ty: 239 }
    ]
  };
  function lyingSprite(c, s, t) {
    const x = 109, breath = Math.sin(t / 950) > .2 ? 1 : 0;
    rect(c, x - 15, 133, 32, 20, '#d1cdb0');
    rect(c, x - 10, 137, 20, 17, '#26363a'); rect(c, x - 8, 142, 17, 13, '#d9b491');
    line(c, x - 5, 148, 4, '#5e5345'); line(c, x + 3, 148, 4, '#5e5345');
    if (s.character === 'engineer') { rect(c, 139, 139, 5, 3, '#7d9882'); rect(c, 145, 139, 5, 3, '#7d9882'); }
    if (s.character === 'scout') rect(c, x + 9, 140, 5, 29, costumes.scout.hair);
    if (s.character === 'medic') { rect(c, x - 11, 139, 4, 18, costumes.medic.hair); rect(c, x + 8, 139, 4, 18, costumes.medic.hair); }
    rect(c, x - 11, 155 + breath, 23, 24, costumes[s.character].top);
    rect(c, x - 14, 163 + breath, 5, 16, '#c99f7e'); rect(c, x + 10, 163 + breath, 5, 16, '#c99f7e');
    rect(c, x - 26, 178 + breath, 54, 43, '#638688'); line(c, x - 26, 178 + breath, 54, '#91a79d');
    for (let y = 188; y < 219; y += 10) line(c, x - 23, y, 48, '#759694');
    text(c, '·  ·  ·', 121, 130 - Math.round(Math.sin(t / 1000) * 2), '#c5d7b3', 10);
    if (s.equipped) tool(c, s.weapon, 151, 198);
  }
  function seatedSprite(c, s, t) {
    c.save(); c.beginPath(); c.rect(216, 252, 36, 38); c.clip();
    sprite(c, 233, 303, s.look, 0, 'down', s.hp < 75, null, 1, s.character,0,0,s.armor,s.appearance); c.restore();
    rect(c, 225, 289, 8, 13, '#304958'); rect(c, 236, 289, 8, 13, '#3e5661');
    rect(c, 224, 301, 10, 4, '#bac4b2'); rect(c, 236, 301, 10, 4, '#bac4b2');
    const page = Math.sin(t / 1400) > 0 ? 1 : 0;
    rect(c, 221, 283, 25, 10, '#b6b89a'); line(c, 233, 283, 1, '#637a68');
    line(c, 224, 286 + page, 7, '#7c8a73'); line(c, 236, 286, 7, '#7c8a73');
  }
  const poseTargets = { lying: { x: 168, y: 240 }, sitting: { x: 233, y: 295 }, window: { x: 320, y: 155 } };
  function aura(c,a,t,pulse,cloak){
    const u=pulse?(t-pulse.at)/900:2;
    if(u>1&&!cloak)return;
    c.save();c.translate(a.x,a.y);
    c.globalCompositeOperation='lighter';
    const color=cloak?'#84e5c6':pulse.color;
    c.strokeStyle=color;c.fillStyle=color;
    if(u>=0&&u<1){
      c.globalAlpha=1-u;
      const r=10+75*(1-(1-u)**3);
      c.beginPath();c.ellipse(0,0,r,r*.33,0,0,Math.PI*2);c.stroke();
      for(let i=0;i<24;i++){
        const k=2*Math.PI*i/24;
        c.fillRect(Math.cos(k)*r*.74,Math.sin(k)*r*.19-u*(36+i%7*13),2,2+(i%3)*2);
      }
    }
    if(cloak)for(let i=0;i<12;i++){
      const k=t/640+i*2.4;
      c.globalAlpha=.4+Math.sin(k)*.3;c.fillRect(Math.cos(k)*18,-(t/32+i*17)%55,2,3);
    }
    c.restore();
  }
  class Scene {
    constructor(canvas, getState) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.state = getState;
      this.actor = { x: 320, y: 247, dir: 'down', moving: false }; this.path = []; this.keys = {};
      this.lastEvent = 0; this.hitUntil = 0;
      this.scene = 'dorm'; this.flash = 0; this.lastTime = 0;
      this.pose = 'standing'; this.lastPosture = 'standing'; this.pendingPose = null;
      this.raf = requestAnimationFrame(t => this.frame(t));
    }
    passable(x, y) {
      return window.DormEngine.F.walkable(this.scene,this.interior,x,y);
    }
    enter(s) {
      const {F}=window.DormEngine;
      this.scene=s.zone;this.interior=F.inside(s);
      this.sprint=this.dash=this.counter=this.pendingPose=null;
      this.path=[];this.keys={};this.pose=this.lastPosture='standing';
      const p=F.validPosition(s,s.position)?s.position:null;
      const x=p?.x??(this.scene==='hall'&&!this.interior?115:320);
      const y=p?.y??(this.interior?295:this.scene==='dorm'?280:220);
      Object.assign(this.actor,{x,y,dir:p?.dir||'down',moving:false,stride:0});
    }
    position() {
      const {x,y,dir}=this.actor;
      return {zone:this.scene,room:this.interior,x,y,dir};
    }
    go(x, y) { this.path=this.plan(this.actor,x,y); }
    plan(origin,x,y) {
      // A small grid path keeps the student from walking through furniture.
      const step = 8, start = [Math.round(origin.x / step), Math.round(origin.y / step)], end = [Math.round(x / step), Math.round(y / step)];
      const q = [start], seen = new Map([[start.join(','), null]]); let found = null;
      for (let i = 0; i < q.length && i < 4000; i++) {
        const p = q[i];
        if (Math.abs(p[0] - end[0]) + Math.abs(p[1] - end[1]) <= 1) { found = p; break; }
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [p[0] + d[0], p[1] + d[1]], k = n.join(','); if (!seen.has(k) && this.passable(n[0] * step, n[1] * step)) { seen.set(k, p); q.push(n); } }
      }
      const path = [];
      while (found && seen.get(found.join(','))) { path.unshift({ x: found[0] * step, y: found[1] * step }); found = seen.get(found.join(',')); }
      return path;
    }
    frame(t) {
      if (this.canvas.parentElement.hidden) { this.raf=requestAnimationFrame(n=>this.frame(n));return; }
      const s = this.state(), c = this.ctx, dt = Math.min(40, t - (this.lastTime || t)); this.lastTime = t;
      const zone = window.DormEngine.area(s);
      const room=window.DormEngine.F.inside(s);
      if(this.scene!==zone||this.interior!==room)this.enter(s);
      if (s.posture !== this.lastPosture) {
        this.lastPosture = s.posture; this.pose = 'standing'; this.pendingPose = null;
        if (this.scene === 'dorm' && poseTargets[s.posture]) { const p = poseTargets[s.posture]; this.go(p.x, p.y); this.pendingPose = s.posture; }
      }
      const a = this.actor,oldX=a.x,oldY=a.y; let dx = 0, dy = 0;
      if (!this.paused && !(t<this.stopUntil) && !s.dead && !s.encounter && !s.combat && (this.pose === 'standing' || this.pendingPose)) {
        if(this.sprint){
          if(!window.DormEngine.H.advanceSprint(a,this.sprint,dt,this.passable.bind(this)))this.sprint=null;
        }else{
          dx = s.posture === 'standing' ? (this.keys.d || this.keys.ArrowRight ? 1 : 0) - (this.keys.a || this.keys.ArrowLeft ? 1 : 0) : 0;
          dy = s.posture === 'standing' ? (this.keys.s || this.keys.ArrowDown ? 1 : 0) - (this.keys.w || this.keys.ArrowUp ? 1 : 0) : 0;
          if (dx || dy) this.path = [];
          else if (this.path.length) { const target = this.path[0]; const distance = Math.hypot(target.x - a.x, target.y - a.y); if (distance < 3) { a.x = target.x; a.y = target.y; this.path.shift(); } else { dx = (target.x - a.x) / distance; dy = (target.y - a.y) / distance; } }
          const len = Math.hypot(dx, dy) || 1, speed = dt * (s.threat?.166:.13);
          if (this.passable(a.x + dx / len * speed, a.y)) a.x += dx / len * speed;
          if (this.passable(a.x, a.y + dy / len * speed)) a.y += dy / len * speed;
          if (dx) a.dir = dx > 0 ? 'right' : 'left'; else if (dy) a.dir = dy > 0 ? 'down' : 'up';
        }
      }
      if (this.pendingPose && this.path.length === 0) { this.pose = this.pendingPose; this.pendingPose = null; }
      this.canvas.dataset.pose = this.pendingPose ? 'walking' : this.pose;
      const travel=Math.hypot(a.x-oldX,a.y-oldY);
      a.moving=travel>.01;
      if(a.moving){
        const stride=a.stride||0;a.stride=stride+travel;
        if(Math.floor(stride/27)!==Math.floor(a.stride/27))window.GameAudio.sound('step');
      }
      const casts=this.casts||[];
      if(casts.length&&!this.paused&&!document.hidden){
        for(const f of casts)f.age+=dt;
        while(casts.length&&casts[0].age>=casts[0].duration)casts.shift();
      }
      const fx=this.counter&&window.Impact.sample(this.counter,t-this.counter.at,this.counter.reduced);
      if(fx&&!fx.done&&(fx.dx||fx.dy))this.canvas.style.transform='translate('+fx.dx+'px,'+fx.dy+'px) scale(1.008)';
      else if(this.canvas.style.transform)this.canvas.style.transform='';
      c.imageSmoothingEnabled = false;
      if(room)window.DormEngine.F.draw(c,s,t);
      else if (this.scene === 'dorm') {
        dorm(c,s,t);
        const built=s.base.built;
        if(built.includes('planter')){
          rect(c,269,143,81,14,'#9d603e');rect(c,269,143,81,3,'#d39a56');
          for(let i=0;i<8;i++){rect(c,273+i*10,130+i%3*3,4,13,'#78a94c');rect(c,270+i*10,134,9,5,i%2?'#5b914e':'#a9c264');}
        }
        if(built.includes('purifier')){
          rect(c,379,124,29,45,'#44778e');rect(c,381,128,25,23,'#8fc9d1');rect(c,382,154,10,6,'#a4dfe5');rect(c,377,123,33,4,'#d2e2ce');
        }
        if(built.includes('solar')){
          for(let i=0;i<4;i++)for(let j=0;j<3;j++)rect(c,256+i*13,76+j*10,12,9,'#417491');
        }
        if(built.includes('frame'))for(const x of [274,361])rect(c,x,315,7,44,'#b18d5e');
      }
      else if (this.scene === 'hall') corridor(c,s,t);
      else window.Campus.draw(c,s,t);
      if(!room)window.DormEngine.F.draw(c,s,t);
      window.Rummage?.draw(c,s);
      const L=window.DormEngine.L,npc=L.person(s);
      if(!room&&s.zone==='dorm'){
        rect(c,238,184,56,25,'#452f27');rect(c,238,181,56,6,'#ad8357');
        rect(c,244,188,44,18,'#6c4b36');rect(c,246,189,40,3,'#986748');
        rect(c,250,178,32,5,'#ed8343');rect(c,253,168,26,12,'#718589');
        rect(c,248,167,36,4,'#b5beb0');rect(c,259,164,11,3,'#3e5150');
        for(let i=0;i<3;i++)rect(c,255+i*9+2*Math.sin(t*.004+i),162-(t*.014+i*7)%17,2,6,'#ede9d475');
      }
      if(!room&&s.zone==='roof'){
        rect(c,260,255,86,52,'#5b918a73');rect(c,260,254,86,4,'#aac6b0');
        rect(c,260,306,86,4,'#314e43');
        for(let i=0;i<4;i++){
          const x=260+i*28;
          rect(c,x,255,3,54,'#83aca0');if(i===3)break;
          rect(c,x+4,289,23,13,'#88533c');rect(c,x+3,288,24,4,'#c6916c');
          const r=s.life.beds[i];if(r===null)continue;
          const size=r<=L.time(s)?22:r-L.time(s)>4?7:14;
          rect(c,x+14,289-size,3,size,'#63954d');rect(c,x+7,289-size,10,5,'#98cf62');rect(c,x+15,284-size,8,7,'#63b665');
          if(size===22)rect(c,x+7,275,6,6,'#ed9956');
        }
      }
      if(zone==='market'&&!room&&!s.threat){
        // A saffron apron, striped cap and the brass scale on the counter.
        sprite(c,223,229,'student',0,'down',false,null,1,'medic',0,0,null,{hair:2,dye:2,tint:4,eyes:1});
        rect(c,212,181,22,5,'#8b4830');rect(c,210,185,26,3,'#efba66');
        rect(c,218,200,11,16,'#753d29');rect(c,219,208,9,4,'#dfac58');
        rect(c,197,222,49,8,'#6c4930');rect(c,197,221,49,3,'#e4b575');
        rect(c,201,213,11,7,'#996234');rect(c,200,212,13,2,'#ffcf62');
        rect(c,193,157,60,17,'#132326');text(c,'商人 周岚',199,169,'#ffdb88',10);
      }
      if(npc?.job&&!s.threat){
        sprite(c,npc.x,npc.y,'student',0,'down',false,null,1.04,npc.job);
        text(c,npc.name,npc.x-12,npc.y-54,'#ffe5ab',11);
      }
      if (s.dead) {
        this.deathStart ??= t;
        window.Campus.death(c,s,t,this.deathStart);
        this.raf = requestAnimationFrame(n=>this.frame(n)); return;
      }
      this.deathStart = null;
      const {S,I}=window.DormEngine;
      for(const b of S.bodies(s)){
        if(this.fallen?.some(z=>z.body?.id===b.id))continue;
        c.save();
        c.fillStyle='#06101699';c.beginPath();c.ellipse(b.x,b.y+4,34,9,0,0,Math.PI*2);c.fill();
        c.globalAlpha=S.empty(b)?.54:.94;
        c.translate(b.x-28*b.face,b.y);c.scale(b.face,1);c.rotate(Math.PI/2);
        zombie(c,0,0,'walker',0,false,1.18,I.profiles[b.variant],'fall',1);
        c.restore();
      }
      if (s.combatEvent !== this.lastEvent) { this.lastEvent = s.combatEvent; this.hitUntil = t + 550; }
      this.canvas.dataset.combat = s.combat ? s.combat.enemy : 'none';
      this.canvas.dataset.avatar = s.character;
      const hit = this.hitUntil > t && s.lastCombat, inFight = s.combat || (hit && s.location === 'corridor');
      if (inFight) {
        this.path = []; this.keys = {};
        const distance = s.combat ? s.combat.distance : s.lastCombat.distance;
        const targetX = 205 + distance * 75, bounce = hit ? Math.sin((550 - (this.hitUntil - t)) / 550 * Math.PI) * 12 : 0;
        for (let i = 1; i <= 3; i++) { rect(c, 203 + i * 75, 267, 8, 3, i <= distance ? '#b8bb8a' : '#4e655e'); }
        const attacking = hit && ['strike', 'heavy', 'technique'].includes(s.lastCombat.id);
        sprite(c, 205 + (attacking ? bounce : 0), 252, s.look, 0, 'right', s.hp < 75, attacking ? null : s.weapon, 1.5, s.character,0,0,s.armor,s.appearance);
        if (attacking) {
          c.save(); c.translate(225 + bounce, 224);
          c.rotate((s.weapon === 'spear' || s.weapon === 'knife' ? 1.5 : .4 + bounce / 9));
          c.scale(1.5, 1.5); tool(c, s.weapon, 0, 0); c.restore();
        }
        if (s.combat) {
          zombie(c, targetX + (hit && s.lastCombat.damage ? bounce : 0), 252, s.combat.enemy, t, Boolean(hit && s.lastCombat.damage), 1.5,window.DormEngine.I.profile(s));
          rect(c, targetX - 24, 163, 48, 5, '#253d3b'); rect(c, targetX - 24, 163, 48 * s.combat.hp / window.DormEngine.ENEMIES[s.combat.enemy].hp, 5, '#c08763');
        }
        if (hit && s.lastCombat.damage) {
          c.globalAlpha = (this.hitUntil - t) / 550;
          line(c, 230, 214 - bounce, Math.max(20, targetX - 242), '#ecdbac'); line(c, targetX - 15, 201, 26, '#e0ba84');
          text(c, '-' + s.lastCombat.damage, targetX, 151 - bounce, '#e9cf9f', 18); c.globalAlpha = 1;
        }
        if (hit && s.lastCombat.received) text(c, '-' + s.lastCombat.received, 186, 157 - bounce, '#e4a08b', 18);
        if (s.combat) text(c, distance + ' STEPS / ' + window.DormEngine.WEAPONS[s.weapon].reach + ' REACH', 220, 294, '#c4c7a5', 11);
      }
      else if (this.pose === 'lying') lyingSprite(c, s, t);
      else if (this.pose === 'sitting') seatedSprite(c, s, t);
      else {
        const dash=this.dash, k=dash?Math.max(0,1-(t-dash.at)/235):0;
        c.save();
        if(this.sprint&&!this.sprint.reduced){
          const {dx,dy,age,reach}=this.sprint;
          const progress=1-(1-Math.min(1,age/window.DormEngine.L.sprint.duration))**2;
          for(let i=3;i>0;i--){
            const lag=Math.min(reach*progress,13*i);
            c.globalAlpha=(4-i)*.12;
            sprite(c,a.x-dx*lag,a.y-dy*lag,s.look,i,a.dir,false,null,1,s.character,0,.28,s.armor,s.appearance);
          }
          c.globalAlpha=1;
        }
        if(k>0)for(let i=1;i<=3;i++){
          c.globalAlpha=k*(.44-.09*i);
          const lag=48*Math.min(1,k*k+.22*i);
          sprite(c,a.x-dash.dx*lag,a.y-dash.dy*lag,s.look,i,a.dir,false,null,1,s.character,0,.26,s.armor,s.appearance);
        }
        const last=casts.at(-1),casting=window.SpellFX.pose(last);
        if(casting){
          const dir=casting.face===1?'right':'left';
          if(last.id==='wind'&&!last.reduced)for(let i=last.q+2;i>0;i--){
            c.globalAlpha=.27*casting.p*(1-i/(last.q+3));
            sprite(c,a.x-casting.face*i*8,a.y,s.look,0,dir,false,null,1,s.character,0,0,s.armor,s.appearance,casting);
          }
          c.globalAlpha=1;
          sprite(c,a.x,a.y,s.look,0,dir,s.hp<75,null,1,s.character,0,0,s.armor,s.appearance,casting);
        }else{
        const strike=this.counter,u=strike?Math.max(0,Math.min(1,(fx.t+58)/390)):1;
        const swing=strike?.damage?Math.sin(Math.PI*Math.min(1,u*1.34))**.55:0;
        const step=strike?(strike.damage?swing*10:-Math.sin(u*Math.PI)*8)*strike.face:0;
        c.globalAlpha=window.DormEngine.cloaked(s)?.53:1;
        const lean=this.sprint?.26:k*.29+(a.moving&&['left','right'].includes(a.dir)?.09:0);
        sprite(c,a.x-(dash?.dx||0)*(dash?.reach||48)*k*k+step,a.y-(dash?.dy||0)*(dash?.reach||48)*k*k-6*Math.sin(k*Math.PI),s.look,a.moving?a.stride/13.5:0,this.pose==='window'?'up':a.dir,s.hp<75,this.pose==='window'?null:s.equipped?s.weapon:null,1,s.character,swing,lean,s.armor,s.appearance);
        }
        c.restore();
      }
      aura(c,a,t,this.pulse,window.DormEngine.cloaked(s));
      for(const z of [...(this.mobs||[]),...(this.fallen||[])]){
        z.draw(c,a,t);
      }
      if(this.mobs?.length)window.SpellFX.status(c,a,s.hunt,this.mobs);
      for(const f of casts)if(f.age<f.duration)window.SpellFX.draw(c,f,a);
      if(this.shield&&t-this.shield.at<900){
        const u=(t-this.shield.at)/900;
        c.save();c.globalAlpha=Math.min(1,2-2*u);
        text(c,'格挡 '+this.shield.amount,a.x-23,a.y-50-u*20,'#99f8ed',12);
        c.restore();
      }
      if(this.counter)window.Impact.draw(c,a,this.counter,t,this.counter.reduced);
      if (s.hour >= 19 || s.hour < 6) {
        const dark=c.createRadialGradient(a.x,a.y-26,30,a.x,a.y-26,282);
        dark.addColorStop(0,'#ffcb7611'); dark.addColorStop(1,'#07133772'); rect(c,0,0,640,400,dark);
      }
      if (this.path.length) { const p = this.path[this.path.length - 1]; rect(c, p.x - 4, p.y, 9, 1, '#a8bb8b'); rect(c, p.x, p.y - 4, 1, 9, '#a8bb8b'); }
      if (this.flash > t) { c.globalAlpha = .14 * ((this.flash - t) / 450); rect(c, 0, 0, 640, 400, '#cc6752'); c.globalAlpha = 1; }
      // Vignette and an original low-frequency dust pattern.
      const v = c.createRadialGradient(320, 200, 100, 320, 200, 370); v.addColorStop(0, 'transparent'); v.addColorStop(1, '#07171a99'); c.fillStyle = v; c.fillRect(0, 0, 640, 400);
      for (let i = 0; i < 12; i++) { c.globalAlpha = .13; rect(c, 80 + (i * 47 + t * .005) % 470, 140 + (i * 23 + t * .003) % 170, 1, 1, '#e5e3c1'); } c.globalAlpha = 1;
      this.raf = requestAnimationFrame(n => this.frame(n));
    }
  }
  window.DormArt = { Scene, zombie, sprite, dorm, spots, costumes };
})();
