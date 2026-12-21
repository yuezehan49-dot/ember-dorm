// Original score in D minor, procedural Foley.
window.GameAudio=(()=>{
  const levels={master:100,music:64,fx:72,ambient:72};
  const buses={}, flags={}, counts={beats:0,hits:0};
  let ctx,noise,weather,space,mode='title',next=0,tick=0;
  try{
    const old=JSON.parse(localStorage.getItem('ember-mix')||'{}');
    const stored=JSON.parse(localStorage.getItem('ember-volume')||'{}');
    for(const k of Object.keys(levels)){
      flags[k]=(k==='ambient'?old.ambient??old.fx:old[k])!==false;
      if(Number.isFinite(stored[k]))levels[k]=Math.round(Math.max(0,Math.min(100,stored[k])));
    }
  }catch{}
  const enabled=k=>flags[k]!==false;
  function gain(out,n){
    const g=ctx.createGain();g.gain.value=n;g.connect(out);return g;
  }
  function filter(out,type,hz,q=.6){
    const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;f.connect(out);return f;
  }
  function ramp(param,to,time=.08){param.setTargetAtTime(to,ctx.currentTime,time);}
  function init(){
    if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return;}
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    ctx=new AC();
    const master=ctx.createDynamicsCompressor();master.threshold.value=-14;master.ratio.value=4;
    buses.master=gain(window.silentSmoke?gain(ctx.destination,0):ctx.destination,level('master'));
    master.connect(buses.master);
    for(const k of ['music','fx','ambient'])buses[k]=gain(master,level(k));
    noise=ctx.createBuffer(2,ctx.sampleRate*4,ctx.sampleRate);
    for(let ch=0;ch<2;ch++){
      const a=noise.getChannelData(ch);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    }
    const rain=ctx.createBufferSource();rain.buffer=noise;rain.loop=true;
    weather=gain(buses.ambient,.043);rain.connect(filter(filter(weather,'lowpass',4200),'highpass',450));rain.start();
    space=ctx.createDelay();space.delayTime.value=.318;
    space.connect(filter(gain(buses.music,.18),'lowpass',2350));
    space.connect(gain(space,.26));
    ctx.resume().catch(()=>{});next=ctx.currentTime+.03;
    setInterval(schedule,65);schedule();
  }
  function envelope(src,out,t,len,volume,attack){
    const g=gain(out,0);g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(volume,t+attack);
    g.gain.exponentialRampToValueAtTime(.0001,t+len);
    src.connect(g);
    if(out===buses.music)g.connect(space);
    src.start(t);src.stop(t+len+.02);
  }
  function tone(out,t,hz,len,vol,shape='sine',attack=.008,end=hz){
    const o=ctx.createOscillator();o.type=shape;o.frequency.setValueAtTime(hz,t);
    if(hz!==end)o.frequency.exponentialRampToValueAtTime(end,t+len*.78);
    envelope(o,out,t,len,vol,attack);
  }
  function air(out,t,hz,len,vol,attack=.005,end=hz){
    const n=ctx.createBufferSource();n.buffer=noise;
    const f=filter(out,'bandpass',hz,1.1);
    f.frequency.exponentialRampToValueAtTime(end,t+len);
    envelope(n,f,t,len,vol,attack);
  }
  const hz=m=>440*2**((m-69)/12);
  const chords=[[38,53,57,64],[34,53,57,62],[41,53,60,64],[36,55,58,64],
    [38,53,57,65],[31,50,58,65],[34,53,60,65],[33,52,55,61]];
  const melody=[76,77,81,74,72,69,70,73,74,69,67,64,65,62,64,61];
  function schedule(){
    if(ctx.state!=='running'||document.hidden)return;
    if(next<ctx.currentTime)next=ctx.currentTime+.02;
    while(next<ctx.currentTime+.24){
      const t=next, chase=mode==='chase',outside=mode==='outside',bar=tick>>3,i=tick%8;
      const c=chords[bar%8],out=buses.music;
      next+=chase?.246:mode==='end'?.55:outside?.348:.405;tick++;counts.beats++;
      if(!enabled('music'))continue;
      if(!i){
        tone(out,t,hz(c[0]),3.8,.135,'sine',.14);
        c.slice(1).forEach((m,j)=>tone(out,t,hz(m)*(1+.001*j),4.6,.033,'triangle',.75));
      }
      if(chase){
        if([0,3,4,6].includes(i))tone(out,t,115,.26,.24,'sine',.003,41);
        if(i%4===2)air(out,t,900,.16,.12);
        tone(out,t,hz(c[0]+(i%3?12:19)),.26,.095,'triangle');
        if(i%2)air(out,t,6600,.08,.045);
      }else if(mode!=='end'&&[0,2,3,5,7].includes(i)){
        const m=i===5?melody[bar%16]:c[[1,2,3,2,1,3,1,2][i]]+(outside?0:12);
        tone(out,t,hz(m),1.95,i===5?.1:.056,'sine',.012);
        tone(out,t,hz(m)*2.003,.55,.017,'triangle');
      }
    }
  }
  function setMode(name){
    if(mode===name)return;
    mode=name;
    if(ctx)ramp(weather.gain,name==='outside'?.078:name==='chase'?.026:.043,.45);
  }
  // A short, band-limited contact sample per weapon. Reuse the buffers on the audio thread.
  const impacts=new Map();
  // body frequency, impact mass, cutting noise, material resonances, ring decay
  const timbre={
    fist:[115,.70,.04,[310,465],.013],
    pipe:[126,.87,.12,[610,1061,2342,3420],.081],
    bat:[101,1,.04,[316,491,810,1355],.027],
    knife:[157,.56,1,[2770,3970,5817],.036],
    spear:[135,.75,.63,[395,720,1240],.031],
    hammer:[76,1.17,.08,[222,627,1215,1993],.047],
    fork:[136,.77,.54,[891,932,1870,2834],.079],
    axe:[87,1.06,.71,[409,893,1687],.049],
    skill:[111,.82,.41,[750,1489,3013],.04]
  };
  function sample(weapon,variant){
    const key=weapon+variant;
    if(impacts.has(key))return impacts.get(key);
    const [base,mass,cut,harmonics,decay]=timbre[weapon],rate=ctx.sampleRate;
    const buffer=ctx.createBuffer(1,Math.ceil(rate*.41),rate),a=buffer.getChannelData(0);
    let seed=117+variant*77+base;
    function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    // Damped, irregular resonances plus a rapidly falling chest impact.
    function mode(start,freq,life,amp,bend=0){
      let phase=0,vol=amp;
      const fall=Math.exp(-1/(life*rate)),factor=2*Math.PI/rate,relax=Math.exp(-1/(.008*rate));
      for(let i=Math.floor(start*rate);i<a.length&&vol>.0001;i++){
        phase+=factor*(freq+bend);a[i]+=Math.sin(phase)*vol;
        vol*=fall;bend*=relax;
      }
    }
    function grain(start,duration,hz,amp,bite){
      const begin=Math.floor(start*rate),len=Math.ceil(duration*rate);
      let low=0,prev=0;
      const coef=1-Math.exp(-6.283*hz/rate);
      for(let j=0;j<len&&begin+j<a.length;j++){
        const white=rnd()*2-1;
        low+=coef*(white-low);
        prev+=.032*(low-prev);
        const env=Math.min(1,j/(.00055*rate))*(1-j/len)**2;
        a[begin+j]+=amp*env*(low-prev+bite*(white-low));
      }
    }
    const shift=.96+.08*rnd();
    mode(.002,base*shift,.033*mass,.62*mass,223);
    mode(.007,base*.72,.044,.19*mass,48);
    grain(0,.024,3600,.75,.08);
    grain(.005,.112,1120,.88*mass,.015);
    // Fibres tearing, short splinters, then the weapon's own ring.
    for(let j=0;j<8;j++)grain(.004+j*(.004+cut*.005)*(.8+.35*rnd()),.01+rnd()*.023,1750+rnd()*3200,.22+cut*.14,.06);
    if(cut>.25){
      grain(.018,.21*cut,4900,.31*cut,.13);
      for(let i=0;i<6;i++)grain(.044+i*.015,.048,4200-i*570,cut*(.13+.1*rnd()),.035);
    }
    for(let i=0;i<4;i++)mode(.023+rnd()*.047,175+rnd()*330,.009,.095,350);
    harmonics.forEach((hz,i)=>mode(.003+i*.0008,hz*shift,decay/(1+.21*i),.145/(1+i*.28),hz*.03));
    if(weapon==='spear'||weapon==='fork')grain(.058,.064,2100,.65,.12);
    for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*1.56)*.83;
    impacts.set(key,buffer);return buffer;
  }
  let strikeNumber=0;
  function contact(out,t,id,key,enemy){
    const weapon=Object.hasOwn(timbre,key)?key:'fist',final=id==='finish',hard=final||id==='heavy';
    const boss=enemy==='boss',elite=enemy==='elite';
    const src=ctx.createBufferSource();
    src.buffer=sample(weapon,strikeNumber++%3);
    src.playbackRate.value=(hard?.89:1)*(.96+Math.random()*.08);
    src.connect(gain(out,final?1.04:hard?.96:.82));
    src.start(t);
    if(timbre[weapon][2]>.45)air(out,t+.035,4600,.22,.21,.014,670);
    if(!hard)return;
    air(out,t+.023,780,.18,.54,.003,230);
    tone(out,t+.026,112,.23,.29,'sine',.005,47);
    if(!final)return;
    // A dry fracture on contact, followed by falling debris and a separate landing.
    const land=boss?.225:elite?.177:.138;
    for(let i=0;i<5;i++)air(out,t+.027+i*.014,1100+Math.random()*3700,.087,.29-i*.024,.001,740);
    air(out,t+.062,1900,.38,.32,.021,160);
    air(out,t+land,510,.34,.8,.004,120);
    tone(out,t+land,107,boss?.5:.29,boss?.5:.32,'sine',.003,42);
    for(let j=0;j<(boss?7:elite?5:3);j++)air(out,t+land+.03+.034*j,3100-j*290,.085,.18/(1+.35*j),.001,550);
    if(boss||elite)air(out,t+land+.095,340,boss?.64:.38,.54,.014,80);
  }
  function sound(id='click',weapon='',enemy='',lethal=false){
    if(!ctx||!enabled('fx')||document.hidden)return;
    const t=ctx.currentTime,out=buses.fx;
    const thud=(delay,pitch,vol,len)=>tone(out,t+delay,pitch,len,vol,'sine',.003,pitch*.32);
    if(id==='skill'){
      // Match the pull, launch and contact phases of the eight casting poses.
      const q=Number(enemy)||0;
      const [from,to,noiseHz,fall,shape]={
        bolt:[620,1670,5400,410,'triangle'],wave:[156,45,760,94,'sine'],
        frost:[1130,2110,7000,2250,'sine'],blood:[365,146,1230,2960,'triangle'],
        aid:[523,784,680,1580,'sine'],wind:[348,1040,3900,760,'sine'],
        breath:[196,392,650,2400,'sine'],rage:[226,49,2900,245,'triangle']
      }[weapon];
      air(out,t,noiseHz,.26,.14,.016,fall);
      tone(out,t,from,.32,.1,shape,.012,to);
      if(weapon==='wave'||weapon==='rage')thud(.11,weapon==='rage'?145:103,.32,.26);
      for(let i=0;i<=q;i++)tone(out,t+.11+i*.047,to*(1+i*.5),.22,.064/(1+i),shape,.006);
      if(['bolt','wave','frost','blood','rage'].includes(weapon)){
        counts.hits++;
        if(!lethal)contact(out,t+.055,weapon==='rage'?'heavy':'hit','skill');
      }
    }else if(['finish','heavy','hit','slice'].includes(id)){
      counts.hits++;
      contact(out,t,id,weapon||(id==='slice'?'knife':'fist'),enemy);
    }else if(id==='splash'){
      air(out,t,410,.5,.17,.02,4200);
      for(let i=0;i<5;i++)tone(out,t+i*.058,410+i*95,.093,.046,'sine',.003,930+i*124);
    }else if(id==='hurt'||id==='death'){
      if(id==='death')thud(0,117,.49,1.9);
      air(out,t,weapon==='counter'?660:1120,.18,weapon==='counter'?.16:.44,.003,260);
      if(id==='death')tone(out,t,294,2.8,.1,'triangle',.08,73);
    }else if(id==='warn'){
      thud(0,130,.24,.31);thud(.26,124,.17,.21);air(out,t,260,.56,.22,.12,880);
    }else if(id==='power'){
      [62,69,76,77,81].forEach((m,i)=>tone(out,t+i*.075,hz(m),1.65,.095,'sine',.02));
      air(out,t,530,.72,.11,.2,4350);
    }else if(id==='step'){
      thud(0,135+Math.random()*35,.092,.13);air(out,t,mode==='outside'?2900:980,.12,.075);
    }else if(id==='radio'){
      air(out,t,1700,.34,.12,.012,960);
      tone(out,t+.08,920,.075,.048);tone(out,t+.18,1280,.092,.034);
    }else if(id==='locker'){
      thud(0,282,.2,.12);tone(out,t+.04,745,.32,.038,'triangle',.01,415);air(out,t+.08,760,.28,.16);
    }else if(['case','drawer','shelf'].includes(id)){
      air(out,t,480,.32,.18,.04,1460);thud(.025,163,.17,.15);thud(.23,id==='case'?130:210,.21,.21);
    }else if(id==='rustle'){
      for(let i=0;i<4;i++)air(out,t+i*.063,1600+Math.random()*2300,.14,.11,.023,6300);
    }else if(id==='coin'){
      [1318,1976].forEach((n,i)=>{tone(out,t+i*.068,n,.21,.048);tone(out,t+i*.068,n*2.04,.09,.014);});
    }else if(id==='collect'){
      thud(0,220,.12,.14);[740,1109].forEach((n,i)=>tone(out,t+i*.076,n,.3,.047,'sine'));
    }else if(id==='door'){
      air(out,t,1440,.16,.2);thud(.095,120,.32,.37);air(out,t+.12,340,.22,.29);
    }else if(id==='sprint'){
      air(out,t,3700,.21,.23,.012,360);thud(.126,107,.12,.1);
    }else if(id==='dodge'||id==='page'){
      air(out,t,260,.37,.32,.07,3900);
    }else{
      air(out,t,2650,.058,.079);tone(out,t,id==='move'?392:660,.124,.03,'sine');
    }
  }
  const level=k=>enabled(k)?levels[k]/100:0;
  function volume(k,value){
    if(!Object.hasOwn(levels,k))return;
    if(Number.isFinite(value)){
      levels[k]=Math.round(Math.max(0,Math.min(100,value)));
      if(levels[k]>0)flags[k]=true;
      if(buses[k])ramp(buses[k].gain,level(k),.015);
      try{
        localStorage.setItem('ember-volume',JSON.stringify(levels));
        localStorage.setItem('ember-mix',JSON.stringify(flags));
      }catch{}
    }
    return levels[k];
  }
  function toggle(k){
    if(!Object.hasOwn(levels,k))return;
    flags[k]=!enabled(k);
    if(buses[k])ramp(buses[k].gain,level(k),.025);
    try{localStorage.setItem('ember-mix',JSON.stringify(flags));}catch{}
  }
  for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,init,true);
  document.addEventListener('visibilitychange',()=>{
    if(!ctx)return;
    if(document.hidden){ctx.suspend().catch(()=>{});}else ctx.resume().catch(()=>{});
  });
  return {sound,mode:setMode,toggle,enabled,volume,check:()=>({...counts,state:ctx?.state})};
})();
