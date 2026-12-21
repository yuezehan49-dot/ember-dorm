// The map is a schematic. Every edge and itinerary comes from the same graph as travel.
window.Atlas=(()=>{
  const E=DormEngine,{D,F,S,Trail}=E;
  // x, y and original 16-unit silhouette, shared with the sign at each exit.
  const landmarks={
    dorm:[86,45,'M1 8L8 1 15 8H13V15H9V10H7V15H3V8Z'],
    hall:[265,45,'M2 1H14V15H11V4H5V15H2ZM7 8H9V10H7Z'],
    stairs:[444,45,'M1 12H5V8H9V4H13V1H15V15H1Z'],
    roof:[623,45,'M7 15V9Q0 9 1 3Q7 3 8 8Q9 1 15 1Q15 9 9 10V15Z'],
    tower:[802,45,'M2 15L7 6H9L14 15H11L8 10 5 15ZM6 2H10V6H6ZM1 1H3V7H1ZM13 1H15V7H13Z'],
    lab:[981,45,'M5 1H11V3H10V7L15 15H1L6 7V3H5ZM7 4V8L6 10H10L9 8V4Z'],
    gym:[86,144,'M0 5H2V11H0ZM3 3H5V7H11V3H13V13H11V9H5V13H3ZM14 5H16V11H14Z'],
    market:[265,144,'M3 1H13L16 7H0ZM2 8H5V12H9V8H14V15H2Z'],
    yard:[512,144,'M5 1H11V3H13V6H15V10H9V13H12V15H4V13H7V10H1V6H3V3H5Z'],
    clinic:[760,144,'M6 1H10V6H15V10H10V15H6V10H1V6H6Z'],
    garage:[86,244,'M12 1L9 4 12 7 15 4V9L10 10 4 16 0 12 6 6 7 1Z'],
    metro:[265,244,'M2 2L5 0H11L14 2V12H12L14 15H11L9 12H7L5 15H2L4 12H2ZM4 3V7H12V3ZM4 9V11H6V9ZM10 9V11H12V9Z'],
    canteen:[444,244,'M2 1H3V5H4V1H5V5H6V1H7V7H6V15H3V7H2ZM10 2L14 0V15H12V9H10Z'],
    library:[709,244,'M0 2L7 4V15L0 13ZM16 2L9 4V15L16 13Z'],
    greenhouse:[981,244,'M0 7L8 0 16 7V15H0ZM2 8V13H6V8ZM10 8V13H14V8ZM8 3L5 6H11Z'],
    pier:[86,345,'M7 0L1 9H7ZM9 2V9H15ZM0 10H16L12 15H4Z'],
    camp:[265,345,'M1 15L7 4 5 1H8L9 2 10 1H13L10 5 16 15H11L8 9 5 15Z'],
    park:[444,345,'M8 0L2 7H5L0 12H7V16H9V12H16L11 7H14Z'],
    pump:[709,345,'M8 0Q0 10 3 13Q8 18 13 13Q16 9 8 0ZM5 9H7V12H5Z'],
    farm:[981,345,'M7 16V11L1 9V5L7 8V6L4 4V0L9 3V8L15 4V9L9 12V16Z']
  };
  const sigil=id=>landmarks[id]?'<svg class="sigil" aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" fill-rule="evenodd" d="'+landmarks[id][2]+'"/></svg>':'';
  function show(s,modal,read){
    const trail=Trail.clue(s),target=trail.zone,ids=D.layout;
    let paths='',places='';const details={},itineraries={};
    for(const id of ids){
      const [x,y]=landmarks[id],place=E.AREAS[id],here=id===s.zone,near=E.AREAS[s.zone].links.includes(id);
      for(const dest of place.links)if(ids.indexOf(dest)>ids.indexOf(id)){
        const [u,v]=landmarks[dest];
        paths+='<line data-edge="'+id+' '+dest+'" x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'"/>';
      }
      const path=itineraries[id]=id==='dorm'&&!here?['dorm']:D.route(E.AREAS,s.zone,id);
      const rooms=F.links[id]||[],zones=[id,...rooms];
      const known=[...new Set(zones.flatMap(z=>S.seen(s,z)))];
      const parked=zones.flatMap(z=>S.deposits(s,z).map(v=>({...v,at:(F.rooms[z]?.name||'')+v.name})));
      const staples=[...new Set(S.catalog[id].flatMap((_,i)=>Trail.contents(s,id,i)))];
      const firstHall=id==='hall'&&s.zone==='dorm'&&s.trips<2&&!s.clearedRooms.includes(['403','402'].find(n=>!s.searchedRooms.includes(n))||'403');
      const danger=!E.cloaked(s)&&(here?s.threat:firstHall||s.life.cycle===s.day&&s.life.rolls[id]);
      const label=here?'当前':parked.length?'暂存 ×'+parked.length:known.length?'已发现':staples.length?'可搜':'搜空';
      const branch=z=>[...new Set(S.catalog[z].flatMap((_,i)=>Trail.contents(s,z,i)))].slice(0,2).map(k=>D.items[k][0]).join('、');
      const risks=rooms.map(z=>(s.search.patrols?.[z]&&!E.cloaked(s)?'! ':'')+F.rooms[z].name+' '+S.count(s,z)+'/3'+(branch(z)?' · '+branch(z):'')).join('　');
      const goods=[...new Set([...parked.map(v=>v.item),...known,...staples])];
      const goodsText=staples.slice(0,4).map(k=>D.items[k][0]).join('、');
      const detail=known.length?'未取 '+known.slice(0,5).map(k=>D.items[k][0]).join('、'):goodsText?'可找 '+goodsText:s.base.refresh[id]?'第 '+s.base.refresh[id]+' 天补货':'已搜空';
      const title=here?'你在这里':id==='dorm'?'直接撤回 404 · 半小时'+(s.threat&&s.noise>=45?' · 可能负伤':''):path.length*.5+' 小时　'+path.map(k=>E.AREAS[k].name).join(' › ');
      details[id]='<b>'+place.name+(id==='market'?' · 商人周岚（交易与委托）':'')+'</b>　'+title+'<br>外区 '+S.count(s,id)+'/3　'+risks+'　'+detail+(D.sites[id]?'　·　'+D.sites[id][4]:'')+
        (parked.length?'<br><b>暂存</b>　'+parked.map(v=>v.at+' · '+D.items[v.item][0]+' ×'+v.n).join('　'):'');
      places+='<button class="'+(here?'here':near?'near':'')+(target===id?' lead':'')+'" data-to="'+id+'" style="left:'+x+'px;top:'+y+'px"><strong>'+sigil(id)+place.name+(danger?' <em>!</em>':'')+'</strong><div><small>'+label+'</small>'+goods.slice(0,3).map(k=>Locker.icons[k]).join('')+'</div></button>';
    }
    const lead=target?E.AREAS[target].name+' · '+trail.target:'回信已送达';
    modal('城区路线　/　点击地点赶路，遇敌或跨夜停下　·　红色 ! 为已知威胁　·　虚线框为录音线索',
      '<button class="trail" data-read><b>三短一长　/　'+trail.title+'</b><span>'+lead+'　›</span></button>'+
      '<div class="atlas"><svg class="streets" width="1074" height="390">'+paths+'<path/></svg>'+places+'</div><div id="routeInfo"></div>');
    const info=document.getElementById('routeInfo'),layer=document.querySelector('.streets');
    function preview(id){
      const route=[s.zone,...itineraries[id]];
      info.innerHTML=details[id];info.scrollTop=0;
      const shortcut=id==='dorm'&&s.zone!=='hall';
      layer.querySelector('path').setAttribute('d',shortcut||route.length<2?'':'M'+route.map(k=>landmarks[k].slice(0,2).join(' ')).join(' L'));
      for(const b of document.querySelectorAll('.atlas [data-to]'))b.classList.toggle('along',route.includes(b.dataset.to));
    }
    preview(target||s.zone);
    document.querySelector('[data-read]').onclick=read;
    for(const b of document.querySelectorAll('.atlas [data-to]'))b.onmouseenter=b.onfocus=()=>preview(b.dataset.to);
  }
  return {show,sigil,landmarks};
})();
