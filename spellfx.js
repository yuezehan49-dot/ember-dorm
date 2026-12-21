// Skill choreography in world coordinates. Ages advance on the game's simulation clock.
(function(root){
  'use strict';
  const pi=Math.PI,tau=2*pi,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3;
  const palette={
    bolt:'#75e6ff',wave:'#ffc46a',frost:'#87c5ff',blood:'#ff527b',
    aid:'#62ffa9',wind:'#8effef',breath:'#63a5ff',rage:'#ff863e'
  };
  const durations={bolt:630,wave:710,frost:940,blood:870,aid:950,wind:680,breath:780,rage:740};
  function create(id,q,tier,a,targets,values,reduced){
    return {id,q,tier,color:palette[id],age:0,duration:durations[id],reduced,
      face:targets[0].x<a.x?-1:1,targets,...values};
  }
  // Each action has two hand paths, a weight shift, and an independent foot stance.
  function pose(f){
    if(!f||f.age>=490)return null;
    const t=f.age,prep=ease(t/115),release=ease((t-90)/145),rest=1-ease((t-260)/230);
    const p=prep*rest,r=release*rest,k=p-r,small=f.reduced?.55:1;
    const hands=(left,right,lean,lift,step,stride)=>({
      hands:[left,right],lean:lean*small,lift:lift*small,step:step*small,stride,face:f.face,id:f.id,p,r,k,color:f.color
    });
    switch(f.id){
      case 'bolt':return hands([-10+14*r,-14-11*p],[11+11*p,-14-12*p],-.12*p+.2*r,0,-3*k,1.7*p);
      case 'wave':return hands([-10-5*p,-14-24*k+7*r],[11+5*p,-14-24*k+7*r],.24*r,5*k-4*r,4*r,2.6*p);
      case 'frost':return hands([-10+11*p,-14-7*p],[11+10*r,-14-30*k-15*r],-.12*k+.14*r,1*p,3*r,1.5*p);
      case 'blood':return hands([-10+9*p,-14-8*p],[11+15*k-9*r,-14-14*p],.24*k-.17*r,0,5*k-4*r,1.5*p);
      case 'aid':return hands([-10+15*p,-14-7*p],[11-15*p,-14-10*p],.08*p,-5*p,0,-2*p);
      case 'wind':return hands([-10-12*p,-14-9*p],[11+5*p,-14-15*r],.41*p,4*p,10*r,4*p);
      case 'breath':return hands([-10+8*k-8*r,-14-13*p],[11-8*k+8*r,-14-13*p],-.08*r,6*r-3*k,0,1.4*p);
      case 'rage':return hands([-10+22*r,-14-29*k-6*r],[11-12*k+11*r,-14-31*k-4*r],-.32*k+.38*r,14*k-3*r,10*r,3*p);
    }
  }
  function path(c,pts,color,w=1){
    c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke();}
    else{c.closePath();c.fillStyle=color;c.fill();}
  }
  function ring(c,x,y,r,h,col,w=1,start=0,end=tau){
    c.beginPath();c.ellipse(x,y,r,h,0,start,end);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function pixel(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);}
  function diamond(c,x,y,d,col){path(c,[[x-d*.55,y],[x,y-d],[x+d*.55,y],[x,y+d]],col,0);}
  function label(c,x,y,str,col){
    c.font='bold 13px monospace';c.lineWidth=3;c.strokeStyle='#10151e';c.textAlign='center';
    c.strokeText(globalThis.DormLocale?.text(str)??str,x,y);c.fillStyle=col;c.fillText(globalThis.DormLocale?.text(str)??str,x,y);
  }
  function glow(c,x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col+'87');g.addColorStop(1,col+'00');pixel(c,x-r,y-r,2*r,2*r,g);
  }
  // Thin curved blade, with independent inner and outer radii.
  function crescent(c,x,y,r,a,b,w,col){
    const edge=[],inner=[];
    for(let j=0;j<=22;j++){
      const u=j/22,t=a+(b-a)*u,v=r-w*Math.sin(pi*u);
      edge.push([x+Math.cos(t)*r,y+Math.sin(t)*r]);
      inner.unshift([x+Math.cos(t)*v,y+Math.sin(t)*v]);
    }
    path(c,edge.concat(inner),col,0);
  }
  function hands(c,b,p,skin,bracer){
    const [left,right]=b.hands;
    for(const [i,[x,y]] of b.hands.entries()){
      const side=i?1:-1,sx=side*8,sy=-26,mx=(sx+x)/2+side*3,my=(sy+y)/2+3;
      const arm=[[sx,sy],[mx,my],[x,y]];
      path(c,arm,'#172633',7);path(c,arm,i?p.dark:p.top,5);
      if(bracer)path(c,[[mx,my],[x,y]],'#bc9a69',5);
      pixel(c,x-2,y-2,5,5,skin);
    }
    if(b.id==='bolt'){
      const [x,y]=right,r=15*b.p;
      path(c,[[x-5,y-r],[x+2,y-r*.4],[x+2,y+r*.4],[x-5,y+r]],b.color,3);
      path(c,[[x-5,y-r],left,[x-5,y+r]],'#fbffff',1);
    }
    if(b.id==='rage'){
      const [x,y]=right,angle=-2.25*b.k+.48*b.r;
      c.save();c.translate(x,y);c.rotate(angle);pixel(c,-9,-2,30,4,'#ffe2a1');
      path(c,[[11,-4],[24,-12],[30,1],[23,12],[11,4]],b.color,0);
      path(c,[[24,-12],[30,1],[23,12]],'#fffbdf',2);c.restore();
    }
  }
  function draw(c,f,a){
    const {id,q,tier,color,face,targets,age:t,duration,reduced}=f,z=targets[0];
    const u=clamp(t/duration),v=clamp((t-110)/(duration-110)),p=ease(v);
    const fade=clamp((1-u)*3),amp=(1+q*.18)*(reduced?.78:1),n=(reduced?4:9)+q*(reduced?1:4);
    const x=a.x,y=a.y,X=z.x,Y=z.y-26,S=x+face*14,T=y-25;
    const self=['aid','wind','breath'].includes(id),cx=self?x:X,cy=self?y-24:Y;
    c.save();c.lineJoin='round';c.globalAlpha=fade;
    if(!reduced)glow(c,cx,cy,24*amp,color);
    if(id==='bolt'){
      const dx=X-S,dy=Y-T,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),travel=clamp((t-75)/135);
      c.save();c.translate(S,T);c.rotate(a);
      const end=travel*d+24*p;
      if(t>=75){
        for(let j=-q;j<=q;j++){
          const h=j*4;
          path(c,[[end*(.15+v*.6),h],[end-13,h],[end,0]],j?tier+'9a':color,j?1:4);
        }
        path(c,[[end+9,0],[end-9,-6],[end-5,0],[end-9,6]],'#f0ffff',0);
        path(c,[[end-34,0],[end,0]],'#ffffff',2);
      }
      for(let j=0;j<=q;j++){
        const r=amp*(4+10*p);ring(c,d*(j+1)/(q+2),0,r*.3,r,j%2?tier:color,1.5);
      }
      c.restore();
    }else if(id==='wave'){
      for(let i=0;i<2+q;i++){
        const b=clamp((t-90-i*48)/410);
        if(!b||b===1)continue;
        const r=ease(b)*65*amp;
        c.save();c.globalAlpha*=1-b;ring(c,x,y,r,r*.38,i%2?tier:color,4-i*.48);c.restore();
      }
      for(const target of targets){
        const dx=target.x-x,dy=target.y-y;
        const pts=Array.from({length:11},(_,j)=>[x+dx*j/10,y+dy*j/10+(j%2?4:-3)]);
        path(c,pts.slice(0,2+Math.round(p*9)),color,1+q*.45);
        ring(c,target.x,target.y,25*p*amp,9*p*amp,tier,2);
        for(let i=-2;i<=2;i++){
          const h=Math.sin(pi*v)*amp*(i%2?19:11);
          pixel(c,target.x+9*i,target.y-h,5,5,i%2?color:'#fff3cb');
        }
      }
    }else if(id==='frost'){
      for(let i=0;i<3+q;i++){
        const j=i/(2+q)-.5,s=X+j*38*amp,h=(26+Math.cos(i*4)*11)*amp*ease((t-50-i*20)/220),b=z.y+2;
        path(c,[[s-7,b],[s+j*13,b-h],[s+7,b-2]],'#4195e0b8',0);
        path(c,[[s-6,b],[s+j*13,b-h],[s,b-3]],'#d8faff',0);
      }
      for(let i=0;i<6;i++){
        const r=16*amp*ease(t/175);
        c.save();c.translate(X,Y-20);c.rotate(i*pi/3+v*.75);
        path(c,[[0,0],[r,0]],color,2);path(c,[[r*.48,-4],[r*.72,0],[r*.48,4]],'#f6ffff',2);
        if(q>1)diamond(c,r+3,0,q,tier);c.restore();
      }
    }else if(id==='blood'){
      for(let i=0;i<2+q;i++){
        const pts=[];
        for(let j=0;j<=28;j++){
          const k=j/28;
          pts.push([X+(S-X)*k,Y+(T-Y)*k+Math.sin(k*pi)*Math.sin(k*7+i*2.4-u*8)*14*amp]);
        }
        path(c,pts,i===0?'#ff709fbf':color+'7e',i===0?3:1);
        const k=Math.min(28,Math.floor(clamp((t-i*58)/465)*28));
        diamond(c,...pts[k],6+i%3,i%2?tier:'#ffccd4');
      }
      ring(c,x,y-21,15*p*amp,19*p*amp,color,2);
    }else if(id==='aid'){
      const d=5+q*1.25;
      for(let i=0;i<=q+2;i++){
        const b=(u+i*.31)%1,h=i?2:d,xx=i?x+Math.cos(i*4.7)*17*amp:x,yy=i?y-65*b:y-24-26*p;
        pixel(c,xx-h*1.5,yy-h/2,h*3,h,i?tier:color);pixel(c,xx-h/2,yy-h*1.5,h,h*3,i?tier:color);
      }
      ring(c,x,y,21*amp,7*amp,color,2);
      for(let i=0;i<=q;i++)ring(c,x,y-(v*44+i*6)%48,19*amp,6*amp,i?tier:color,1,u*5+i*2,u*5+i*2+pi);
    }else if(id==='wind'){
      for(let i=0;i<4+q;i++){
        const h=y-5-i*5,w=amp*(16+i*3),xx=x+face*(p*30-19);
        path(c,[[xx-face*w,h+3],[xx,h],[xx+face*w*.65,h-2]],i%2?color:tier,1+i%3);
      }
      for(let i=0;i<2+q;i++)crescent(c,x,y-23,22+4*i,u*7+i*pi,u*7+i*pi+1.9,4,i%2?color:'#e7ffff');
    }else if(id==='breath'){
      for(let i=0;i<n;i++){
        const r=(1-u)**2*49*amp+4,theta=i*2.4+u*4;
        const xx=x+Math.cos(theta)*r,yy=y-24+Math.sin(theta)*r*.7;
        diamond(c,xx,yy,2+q*.5,i%3?tier:color);
      }
      for(let i=0;i<2+q;i++){
        const yy=y-4-43*p-i*6;
        path(c,[[x-8,yy+5],[x,yy],[x+8,yy+5]],i%2?color:'#dcffff',3);
      }
    }else if(id==='rage'){
      c.save();c.translate(X,Y);c.scale(face,1);
      for(let j=0;j<2+q;j++){
        const k=clamp((t-j*38)/315);if(!k)continue;
        const r=(24+j*3)*amp,theta=j%2?pi:0;
        crescent(c,-7,0,r,theta-2.3+1.4*k,theta-2.3+3.45*ease(k),6+q,j%2?tier:color);
      }
      for(const side of [-1,1]){
        const d=29*p*amp;
        path(c,[[-d,-d*side],[-6*side,0],[d,d*side],[5*side,0]],'#ffecb9',0);
      }
      c.restore();
    }
    // Rank increases the reach, number of sparks and secondary outlines, never screen shake.
    if(v>0){
      for(let i=0;i<n;i++){
        const phi=i*2.4,r=(8+((i*31)%24))*amp*p,xx=cx+Math.cos(phi)*r,yy=cy+Math.sin(phi)*r+v*(self?-18:7);
        pixel(c,xx,yy,i%3+1,2,i%3?tier:'#fffde5');
      }
      if(q>=3)for(let i=0;i<(q===4?8:4);i++){
        const theta=i*tau/(q===4?8:4)+v*.55;
        diamond(c,cx+Math.cos(theta)*29*amp,cy+Math.sin(theta)*24*amp,4,tier);
      }
      // Keep numbers beside silhouettes and below the wall signs.
      if(f.damage)label(c,X+(X<100?1:X>540?-1:face)*(30+9*p),Y-5-14*p,'−'+f.damage,tier);
      if(f.splash)for(const [target,damage] of f.splash)if(damage)label(c,target.x+27,target.y-25-14*p,'−'+damage,tier);
      if(f.healing>0)label(c,x+(x>535?-1:x<105?1:-face)*32,y-24-15*p,'+'+f.healing,'#91ffbc');
      if(f.energy>0)label(c,x+(x>535?-1:x<105?1:-face)*32,y-24-15*p,'+'+f.energy,'#a4dfff');
    }
    c.restore();
  }
  function status(c,a,h,mobs){
    c.save();
    if(h.wind>0){
      const u=(h.wind%1200)/1200;
      for(let i=0;i<3;i++)ring(c,a.x,a.y-9,23,10,palette.wind,1.6,u*tau+i*2,u*tau+i*2+1.55);
    }
    for(const z of mobs)if(z.frozen){
      const u=1-clamp(z.time/z.duration);
      ring(c,z.x,z.y-2,21,7,'#84daff',2,0,tau*u);
      for(let j=-2;j<=2;j++)diamond(c,z.x+j*8,z.y-5-(j%2?5:0),6+u*4,'#aceaff');
    }
    c.restore();
  }
  const api={create,pose,hands,draw,status,palette};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SpellFX=api;
})(globalThis);
