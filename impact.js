// Canvas adaptation notes and MIT notices in THIRD_PARTY_NOTICES.md.
// Time comes from the scene, not a second animation loop.
(function(root){
  'use strict';
  function profile(h){
    const tier=!h.damage?'hurt':h.finish?'finish':h.heavy?'heavy':h.weapon==='knife'?'cut':'normal';
    const [stop,shake,count,size]={
      hurt:[36,1.2,6,15],cut:[39,1.1,8,19],normal:[54,1.65,11,23],
      heavy:[78,2.65,16,30],finish:[96,3.25,21,36]
    }[tier];
    return {tier,stop,shake,count,size};
  }
  // Hitfeel: separate elapsed motion from contact time; damp the displacement quadratically.
  function sample(h,ms,reduced=false){
    const p=profile(h),t=Math.max(0,ms-p.stop),w=Math.max(0,1-t/225)**2;
    const magnitude=reduced?0:w*p.shake;
    return {...p,t,dx:Math.cos(ms*.14)*magnitude*h.face,dy:Math.sin(ms*.19)*magnitude*.45,
      stretch:1-(reduced?.02:.105)*w*Math.cos(t/39),flash:ms<p.stop,done:t>=465};
  }
  function polygon(c,points,color){
    c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();c.fill();
  }
  // XSXB-Slash ribbon: sample the motion backwards, shrinking width towards the tail.
  function trail(c,len,t,weapon,color){
    const straight=weapon==='spear'||weapon==='knife';
    for(let n=0;n<(weapon==='knife'?2:1);n++){
      const u=(t-n*62)/210;
      if(u<0||u>=1)continue;
      const outer=[],inner=[];
      for(let i=0;i<=18;i++){
        const age=i/18,q=Math.min(1,u*1.55)-age*.87;
        const width=(1-age)*8*(1-u*.58);
        if(straight){
          const x=len*(.95+u*.38-age*.87),y=(n?-1:1)*(age-.25)*(weapon==='knife'?28:4);
          outer.push([x,y-width*.36]);inner.push([x,y+width*.36]);
        }else{
          const a=q*1.86-.62,r=len+5;
          outer.push([Math.cos(a)*r,Math.sin(a)*r]);inner.push([Math.cos(a)*(r-width),Math.sin(a)*(r-width)]);
        }
      }
      c.globalAlpha=(1-u)*.82;polygon(c,outer.concat(inner.reverse()),color);
      c.strokeStyle='#fff5cc';c.lineWidth=1.5;c.beginPath();for(const xy of outer)c.lineTo(...xy);c.stroke();
    }
  }
  function draw(c,a,h,time,reduced=false){
    const ms=time-h.at,{t,count,size,done}=sample(h,ms,reduced);
    if(ms<0||done)return;
    const x=h.cx,y=h.cy,angle=Math.atan2(y-h.ay,x-h.ax);
    const color=!h.damage?'#ff775d':h.finish?'#ffb044':h.weapon==='spear'||h.weapon==='knife'?'#79deec':'#ffca68';
    c.save();c.globalCompositeOperation='lighter';
    if(h.damage){
      c.save();c.translate(h.ax,h.ay);c.rotate(angle);
      trail(c,Math.max(22,Math.hypot(x-h.ax,y-h.ay)),t,h.weapon,color);c.restore();
    }
    c.translate(x,y);c.rotate(h.damage?angle:angle+Math.PI);
    // PixelFX hit-spark: asymmetric contact cross, diamond, two-temperature directional spray.
    if(t<112){
      c.globalAlpha=(1-t/112)*(reduced?.4:.88);
      const r=size*(1+t/160);
      for(const [theta,scale] of [[0,1.32],[Math.PI,.65],[1.36,.84],[-1.8,.98]]){
        c.save();c.rotate(theta);polygon(c,[[0,-4],[r*scale,0],[0,4]],color);c.restore();
      }
      polygon(c,[[-9,0],[0,-10],[11,0],[0,10]],'#fff4be');
    }
    if(h.heavy&&t<240){
      c.globalAlpha=(1-t/240)*.7;c.strokeStyle=color;c.lineWidth=3-2*t/240;
      c.beginPath();c.arc(0,0,9+size*(1-(1-t/240)**3),0,Math.PI*2);c.stroke();
    }
    const u=t/465;
    for(let i=0;i<(reduced?5:count);i++){
      const theta=(i%4?1:2.9)*Math.sin(i*7.1+h.at);
      const travel=size*(.65+i%5*.43)*(1-(1-u)**3);
      c.save();c.globalAlpha=(1-u)**1.4;c.translate(Math.cos(theta)*travel,Math.sin(theta)*travel+33*u*u);
      c.rotate(theta+u*.8);c.fillStyle=i%3?color:'#fff3cc';c.fillRect(0,0,(1-u)*(i%4+2)*1.8,2);c.restore();
    }
    c.restore();
  }
  const api={profile,sample,draw};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Impact=api;
})(globalThis);
