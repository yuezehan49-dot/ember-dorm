/* Movement and telegraph timing are independent of inventory and damage rules. */
(function(root){
  const I=typeof module!=='undefined'&&module.exports?require('./infected.js'):root.Infected;
  const H=typeof module!=='undefined'&&module.exports?require('./hunt.js'):root.Hunt;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  class Pursuit {
    constructor(s){
      this.tier=s.threat==='boss'?2:s.threat==='elite'?1:0;this.size=1.18+.16*this.tier;
      this.enemy=s.threat;this.variant=I.profile(s);
      this.x=460;this.y=215;this.phase='chase';this.time=0;
      this.runner=s.threat==='runner';this.face=1;
      this.path=[];this.routeIn=0;
    }
    phaseFor(name,duration){
      this.phase=name;this.time=0;this.duration=duration;this.frozen=false;
    }
    recoilFrom(a,walkable,effect){
      const d=distance(this,a);
      const dx=d?(this.x-a.x)/d:this.face,dy=d?(this.y-a.y)/d:0;
      const amount=effect.knockback?effect.knockback*38:effect.damage?34:20;
      this.recoil=0;this.origin={x:this.x,y:this.y};
      for(let i=0;i<amount;i++){
        if(!walkable(this.x+dx,this.y+dy))break;
        this.x+=dx;this.y+=dy;this.recoil++;
      }
      this.path=[];this.routeIn=0;
      if(effect.stun||effect.knockback)this.phaseFor('recover',effect.stun?1650:850);
    }
    static visible(z,a,walkable){
      const n=Math.ceil(distance(z,a)/5);
      for(let i=1;i<n;i++)if(!walkable(z.x+(a.x-z.x)*i/n,z.y+(a.y-z.y)*i/n))return false;
      return true;
    }
    static group(s){
      const starters=[[492,215],[97,212],[318,183]];
      if(s.zone==='hall')starters[1]=[390,235];
      return Array.from({length:H.count(s)},(_,i)=>{
        const z=new Pursuit(s);
        if(i)z.variant=I.profiles[s.hunt.wings[i-1].key];
        [z.x,z.y]=starters[i];
        if(s.search.inside){z.x=[520,106,306][i];z.y=196;}
        z.delay=(s.day===1&&s.zone==='hall'?1650:780)+i*775;
        return z;
      });
    }
    static advance(group,s,dt,a,walkable,route,range){
      const moved=group.last?distance(a,group.last):0;
      group.last={x:a.x,y:a.y};
      // Knockback and an unfinished attack must not count as the player escaping.
      const far=group.every(z=>z.phase==='chase'&&
        (distance(a,z)>155||distance(a,z)>83&&!Pursuit.visible(z,a,walkable)));
      if(H.tick(s,dt,moved,far))return {kind:'escaped'};
      group.gap=Math.max(0,(group.gap||0)-dt);
      const busy=group.some(z=>z.phase==='warn'||z.phase==='rush');
      let warning=false;
      for(const [slot,z] of group.entries()){
        z.health=slot?s.hunt.wings[slot-1].hp:s.duel?.hp;
        if(z.delay>0){z.delay-=dt;continue;}
        const blocked=busy||warning||group.gap>0||s.hunt.immune>0;
        const kind=z.step(dt,a,walkable,route,!!s.duel?.ready,range,blocked);
        if(kind==='warn')warning=true;
        if(kind==='miss'){z.contact=null;z.received=z.damage=z.recoil=0;group.gap=420;}
        if(kind==='hit'||kind==='firstStrike'){
          group.gap=kind==='hit'?720:320;
          return {kind,z,slot};
        }
        if(z.phase==='chase'){
          for(const other of group){
            if(other===z)continue;
            const d=distance(other,z);
            if(d>=35)continue;
            const ux=d?(z.x-other.x)/d:0,uy=d?(z.y-other.y)/d:1;
            const x=z.x+ux*dt*.068,y=z.y+uy*dt*.068;
            if(walkable(x,y)){z.x=x;z.y=y;}
          }
        }
      }
      return {kind:warning?'warn':'moving'};
    }
    step(dt,a,walkable,route,ready,range=0,blocked=false){
      this.time+=dt;
      const d=distance(this,a);
      if(this.phase==='recover'){
        if(this.time>=this.duration)this.phaseFor('chase',0);
        return;
      }
      if(range>0 && d<=range && Pursuit.visible(this,a,walkable) && ['chase','warn','rush'].includes(this.phase)){
        this.face=a.x<this.x?1:-1;
        this.phaseFor('recover',450);
        return 'firstStrike';
      }
      const v=this.variant;
      if(this.phase==='chase'){
        this.face=a.x<this.x?1:-1;
        if(d<v.reach&&Pursuit.visible(this,a,walkable)){
          if(blocked)return;
          this.target={x:a.x,y:a.y};
          this.phaseFor('warn',ready?Math.round(v.tell*.42):v.tell);
          return 'warn';
        }
        const speed=v.speed*(this.tier===1?1.18:this.tier===2?.95:1)*dt/1000;
        this.routeIn-=dt;
        if(this.routeIn<=0){
          this.path=route(this,a.x,a.y);
          this.routeIn=180;
        }
        let remaining=speed;
        while(remaining>0 && this.path.length){
          const p=this.path[0],n=distance(this,p);
          if(n<=remaining){this.x=p.x;this.y=p.y;this.path.shift();remaining-=n;}
          else{this.x+=(p.x-this.x)*remaining/n;this.y+=(p.y-this.y)*remaining/n;break;}
        }
        if(!this.path.length && remaining>0 && d>0){
          const x=this.x+(a.x-this.x)*remaining/d,y=this.y+(a.y-this.y)*remaining/d;
          if(walkable(x,y)){this.x=x;this.y=y;}
        }
      }else if(this.phase==='warn' && this.time<this.duration*v.tracking){
        // The runner follows the target only early in the wind-up.
        const dx=a.x-this.x,dy=a.y-this.y,f=Math.min(1,v.reach/Math.max(1,d));
        this.target={x:this.x+dx*f,y:this.y+dy*f};
      }else if(this.phase==='warn' && this.time>=this.duration){
        this.from={x:this.x,y:this.y};this.phaseFor('rush',v.rush);
      }else if(this.phase==='rush'){
        const f=Math.min(1,this.time/this.duration);
        const progress=v.slam?f*f*.73:f*.76;
        const x=this.from.x+(this.target.x-this.from.x)*progress;
        const y=this.from.y+(this.target.y-this.from.y)*progress;
        if(walkable(x,y)){this.x=x;this.y=y;}
        if(f===1){
          this.origin=null;this.path=[];this.routeIn=0;this.phaseFor('recover',ready?Math.round(v.rest*.56):v.rest);
          const hit=distance(this.target,a)<v.radius&&distance(this,a)<v.radius+20&&Pursuit.visible(this,a,walkable);
          if(hit&&v.pull){
            const n=distance(this,a),amount=Math.min(v.pull,Math.max(0,n-10));
            if(amount){
              const x=a.x+(this.x-a.x)*amount/n,y=a.y+(this.y-a.y)*amount/n;
              if(walkable(x,y)){a.x=x;a.y=y;}
            }
          }
          return hit?'hit':'miss';
        }
      }
    }
    draw(c,a,t){
      const f=Math.min(1,this.time/(this.duration||1)), out=this.phase==='evade'||this.phase==='fall';
      const hit=this.phase==='recover'||this.phase==='fall';
      c.save();
      if(this.phase==='warn'||this.phase==='rush'){
        c.beginPath();c.ellipse(this.target.x,this.target.y,this.variant.radius,this.variant.radius,0,0,Math.PI*2);
        c.fillStyle='#ff604533';c.fill();c.strokeStyle='#fc926b';c.stroke();
        c.beginPath();c.ellipse(this.target.x,this.target.y,this.variant.radius,this.variant.radius,0,-Math.PI/2,Math.PI*2*f-Math.PI/2);
        c.strokeStyle='#ffe0a2';c.lineWidth=2;c.stroke();
      }
      if(this.variant.slam&&this.phase==='recover'&&this.target&&this.time<400){
        const age=this.time/400;
        c.save();c.globalAlpha=1-age;c.strokeStyle='#eec77f';c.lineWidth=3;
        c.beginPath();c.arc(this.target.x,this.target.y,this.variant.radius*Math.sqrt(age),0,Math.PI*2);c.stroke();c.restore();
      }
      if(this.delay>0)c.globalAlpha=.62;
      if(this.phase==='evade')c.globalAlpha=1-f;
      const fall=this.phase==='fall'?Math.min(1,f*1.3):0;
      const slide=this.phase==='evade'?this.face*f*58:0;
      const ease=this.phase==='recover'&&this.origin?Math.max(0,1-this.time/235)**3:0;
      const x=this.x+((this.origin?.x??this.x)-this.x)*ease;
      const y=this.y+((this.origin?.y??this.y)-this.y)*ease;
      const dx=this.body?this.body.x-28*this.face-x:0,dy=this.body?this.body.y-y:0;
      c.translate(Math.round(x+slide+dx*fall),Math.round(y+dy*fall));
      c.scale(this.face,1);
      if(this.phase==='fall')c.rotate(fall*fall*Math.PI/2);
      if(this.contact){
        const fx=root.Impact.sample(this.contact,t-this.contact.at,this.contact.reduced);
        c.scale(fx.stretch,1/fx.stretch);
      }
      if(this.phase==='warn')c.rotate(.18*f);
      if(this.phase==='rush')c.rotate(-.36*f);
      if(this.phase==='recover'&&this.damage)c.rotate(.43*Math.sin(Math.PI*(1-ease)));
      window.DormArt.zombie(c,0,0,this.enemy,t,hit&&this.damage&&f<.35,this.size,this.variant,this.phase,f);
      c.restore();
      if(this.tier&&!out){
        c.fillStyle=this.tier===2?'#ff6653':'#d396ff';
        c.beginPath();c.ellipse(this.x,this.y+1,this.tier===2?32:24,5,0,0,Math.PI*2);
        c.globalAlpha=.55;c.fill();c.globalAlpha=1;
      }
      if(this.health&&!out&&this.phase!=='warn'){
        const y=Math.round(this.y-(this.variant.body[0]+this.variant.body[1]+this.variant.body[5]+11)*this.size);
        c.fillStyle='#281e20';c.fillRect(this.x-15,y,30,3);
        c.fillStyle='#f49871';c.fillRect(this.x-15,y,30*this.health/window.DormEngine.ENEMIES[this.enemy].hp,3);
      }
      if(this.phase==='warn'){
        c.fillStyle='#ffbe8c';c.font='bold 18px monospace';c.fillText('!',this.x-6,this.y-(this.variant.body[0]+this.variant.body[1]+this.variant.body[5]+15)*this.size);
      }
      if(hit&&!this.contact?.skill){
        c.save();c.globalAlpha=1-f;c.font='bold 13px monospace';
        if(this.damage){
          const label='−'+this.damage;
          c.font='bold '+Math.round(14+6*ease)+'px monospace';c.lineWidth=3;c.strokeStyle='#35251f';
          c.strokeText(label,x-6,y-58-28*Math.sqrt(f));c.fillStyle='#ffdf90';c.fillText(label,x-6,y-58-28*Math.sqrt(f));
        }
        c.fillStyle=this.received?'#ff8972':'#8deccd';
        const result=this.phase==='fall'?'击倒':this.received?'−'+this.received:this.damage?'格挡':'闪避';
        c.fillText(globalThis.DormLocale?.text(result)??result,a.x-13,a.y-74-20*f);
        c.restore();
      }
    }
  }
  if(typeof module!=='undefined')module.exports=Pursuit;else root.Pursuit=Pursuit;
})(globalThis);
