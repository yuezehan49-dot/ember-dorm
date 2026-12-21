// Linework for the six objects left on the windowsill at 07:59.
window.Awakening=(()=>{
  const paths={
    vault:'M-25 6L9 -28A15 15 0 1 1 28 -9L-6 25H-25ZM-14 5L-6 13M-6 -3L2 5M17 -19a4 4 0 1 0 .1 0 M-35 35H34M-23 40H20',
    clone:'M-26 -31H12V-19H-12V23H-26ZM-12 -19H26V33L20 29L14 33L8 29L2 33L-5 29L-12 33ZM-4 -10H18M-4 -4H10M3 12H17M10 5V19',
    farm:'M0 32V-16M0 -13Q-14 -24 0 -38Q14 -24 0 -13M0 1Q-18 0 -20 -20Q-1 -18 0 1M0 1Q18 0 20 -20Q1 -18 0 1M0 16Q-18 17 -22 -4Q-3 -1 0 16M0 32Q-25 32 -30 12Q-6 13 0 32Q24 32 29 8Q7 11 0 32M0 16Q18 17 22 -4Q3 -1 0 16',
    gate:'M-32 32H32M-21 32V-31H21V32M-12 31V-21L14 -27V32M-8 30L-27 42M8 30L27 42M-5 2V6M-10 16H11M-10 20H11M-10 24H11',
    rewind:'M0 -26A29 29 0 1 1 -27 -6M-33 -12L-26 -4L-19 -12M-5 -26V-35H5V-26M0 -15V3L-14 10M20 3H23M0 22V25M0 0a3 3 0 1 1 -.1 0',
    hush:'M-35 0Q-4 -34 28 -7M35 0Q4 34 -28 7M-13 3A13 13 0 0 1 7 -11M13 -3A13 13 0 0 1 -7 11M-25 30L25 -30M26 -28L30 -33M-19 26L-13 20'
  };
  function art(id){
    return '<svg viewBox="-125 -76 250 152" aria-hidden="true" fill="none" stroke="currentColor"><circle r="62" opacity=".2"/><circle r="55" stroke-dasharray="1 6.2" opacity=".7"/><path d="M-122 0H-66M66 0H122M0 -70L4 -63L0 -56L-4 -63ZM0 70L4 63L0 56L-4 63ZM-68 0L-80 3L-87 0L-80 -3ZM68 0L80 3L87 0L80 -3Z" opacity=".63"/><path d="'+paths[id]+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }
  const $=id=>document.getElementById(id);
  let hands,index,done,cancel;
  function draw(){
    $('hand').innerHTML=hands[index].map((id,i)=>{
      const p=DormEngine.POWERS[id];
      return '<button data-power="'+id+'" style="--ink:'+p.color+';--delay:'+i*.08+'s"><div>'+p.tag+'</div>'+art(id)+'<strong>'+p.name+'</strong><i>'+p.relic+'</i><span>'+p.detail+'</span><b>选择此能力　→</b></button>';
    }).join('');
    $('redraw').textContent=index?'查看上一批　↺':'换一批　↻';
    $('hand').querySelector('button').focus({preventScroll:true});
  }
  function close(){ $('game').inert=$('creation').inert=false;$('draft').hidden=true; }
  $('redesign').onclick=()=>{close();cancel();};
  $('redraw').onclick=()=>{index=1-index;draw();GameAudio.sound('page');};
  $('hand').onclick=e=>{
    const b=e.target.closest('[data-power]');
    if(b){close();done(b.dataset.power);}
  };
  function open(onSelect,onCancel){
    done=onSelect;cancel=onCancel;hands=DormEngine.draft();index=0;
    $('game').inert=$('creation').inert=true;$('draft').hidden=false;draw();GameAudio.sound('power');
  }
  function key(k){
    if(k==='Escape')$('redesign').click();
    if(/^[123]$/.test(k))$('hand').children[+k-1].click();
  }
  return {open,key,art};
})();
