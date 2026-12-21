// Optional hands-on alternatives to the one-click field actions.
window.Field=(()=>{
  const $=id=>document.getElementById(id);
  function play(s,modal,commit){
    const a=District.activity(s);
    if(!a||a.reason)return;
    const take=()=>commit(null);
    const actions=[{label:'普通收获',run:take}];
    if(s.zone==='pier'){
      modal('旧码头　 /　 海边垂钓','<h2>等鱼游到浮标下</h2><p>体力 '+s.energy+' → '+(s.energy-6)+'　·　提竿耗时 1 小时。金色水域内收获 4 条，其他位置 2 条。</p><div id="pool"><i></i><div id="shoal">'+Locker.icons.fish+'</div><span></span></div><button id="reel" class="primary">提竿</button>',[{label:'收竿离开'}]);
      GameAudio.sound('splash');
      const track=$('shoal'),pond=$('pool'),start=performance.now();
      let x=0;
      function swim(t){
        if(!pond.isConnected||$('modal').hidden)return;
        const phase=(t-start)/720;
        x=.5-.43*Math.cos(phase);
        track.style.left=(100*x)+'%';track.style.transform='translate(-50%,-50%) scaleX('+(Math.sin(phase)>0?-1:1)+')';
        pond.classList.toggle('ready',Math.abs(x-.5)<=.15);requestAnimationFrame(swim);
      }
      requestAnimationFrame(swim);
      $('reel').onclick=()=>{GameAudio.sound('splash');commit({float:x});};
    }else{
      const start=District.signal(s);
      modal(a.name+'　 /　 调试终端','<h2>点亮六盏灯</h2><p>点一盏灯，它与上下左右的灯会一起切换。全部点亮后可额外获得一份首项物资。</p><div id="lights">'+Array.from({length:6},(_,i)=>'<button aria-label="灯 '+(i+1)+'" data-lamp="'+i+'"><i></i></button>').join('')+'</div><div id="lampFooter"><button id="resetLight">复位</button><button class="primary" id="connect" disabled>接通电源</button></div>',actions);
      let mask=start;
      function paint(){
        [...$('lights').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',!!(mask&(1<<i))));
        $('connect').disabled=mask!==63;
      }
      let moves=[];
      $('lights').onclick=e=>{
        const b=e.target.closest('[data-lamp]');if(!b)return;
        const i=+b.dataset.lamp;
        mask=District.flip(mask,i);moves.push(i);GameAudio.sound(mask===63?'power':'click');paint();
      };
      $('resetLight').onclick=()=>{moves=[];mask=start;paint();};
      $('connect').onclick=()=>commit({moves});paint();
    }
  }
  function cook(s,k,modal,commit){
    const D=District,plan=D.kitchen(s,k);
    if(plan.reason)return;
    const marks=[],recipe=D.cooking[k],name=D.recipes[k][0];
    const start=performance.now();
    modal('窗下小灶　 /　 半小时　·　取消不消耗材料',
      '<section class="cook"><h2>'+Locker.icons[plan.item]+name+'</h2><p>'+plan.source+'　→　背包 '+D.text(plan.out)+'</p>'+
      '<div class="stove"><div class="pan"><i></i><i></i><i></i></div></div>'+
      '<div id="heat"><span></span><b></b></div><div class="timing"><span id="timingStatus">两次都在金色区按下，多得一份。错过照常出锅。</span><button id="turnFood" class="primary"></button></div></section>',
      [{label:'取消'},{label:'快捷烹饪 · 原产量',run:()=>commit([])}]);
    const meter=$('heat'),needle=meter.querySelector('b'),press=$('turnFood');
    let pos=0;
    function stage(){
      const i=marks.length;
      meter.querySelector('span').style.left=(recipe[i+2]-.14)*100+'%';
      press.textContent=(i+1)+' / 2　'+recipe[i];
    }
    function frame(t){
      if(!meter.isConnected||$('modal').hidden)return;
      pos=.5-.5*Math.cos((t-start)*Math.PI/1800);
      needle.style.left=pos*100+'%';
      requestAnimationFrame(frame);
    }
    press.onclick=()=>{
      marks.push(pos);
      if(marks.length===2){press.disabled=true;commit(marks);return;}
      const hit=Math.abs(pos-recipe[2])<=.14;
      $('timingStatus').textContent=hit?'正好！再把握一次就能多做一份。':'略偏了，仍可做出标准份量。';
      GameAudio.sound(hit?'collect':'rustle');stage();
    };
    stage();requestAnimationFrame(frame);
  }
  return {play,cook};
})();
