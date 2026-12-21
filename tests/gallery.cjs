// QA rendering fixture for the local game's actual sprite renderer.
const fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../infected.js'),'utf8');
const html=`<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#0c181f;display:grid;place-items:center;height:100vh}canvas{width:min(100vw,125vh);image-rendering:pixelated}</style>
<canvas width="960" height="768"></canvas><script>${src}</script>
<script>
const c=document.querySelector("canvas").getContext("2d"),mask=location.hash==='#mask';
c.fillStyle="#101e23";c.fillRect(0,0,960,768);
c.fillStyle="#eecd8e";c.font="bold 20px sans-serif";c.fillText('余烬宿舍    /    '+(mask?'感染者轮廓 · 无服饰与配件':'感染者图鉴 · 场景与招式'),24,32);
Object.values(Infected.profiles).forEach((v,i)=>{
 const x=i%5*192,y=Math.floor(i/5)*178+48;
 c.fillStyle=i%2?'#192d32':'#17272d';c.fillRect(x+3,y,186,174);
 c.fillStyle='#48605d';c.fillRect(x+13,y+124,166,1);
 c.save();c.translate(x+107,y+122);c.scale(1.5,1.5);Infected.draw(c,v,0,false,'recover',0,mask);c.restore();
 c.textAlign='center';c.fillStyle='#f6dbac';c.font='bold 16px sans-serif';c.fillText(v.name,x+96,y+144);
 c.font='13px sans-serif';c.fillStyle='#9bc1b2';c.fillText(v.skill,x+96,y+164);
});
</script>`;
fs.writeFileSync('/private/tmp/ember-rigs.html',html);
