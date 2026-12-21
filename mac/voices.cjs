// Optional offline asset regeneration on macOS. The game ships with the result.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const exec=require('node:child_process').execFileSync;
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'ember-lines-'));
const lines={
  draw:['广播','停电前的最后一分钟。你会留下什么？',166],
  gate:['林默','这扇门，能通到食堂？',195],
  farm:['林默','快看，窗台上的麦子熟了。',177],
  clone:['林默','等等，刚才明明只有一份。',183],
  rewind:['林默','这块表，怎么在倒着走？',180],
  vault:['林默','那些物资，真的都装进去了？',187],
  hush:['林默','别出声。它们看不见你。',156],
  danger:['林默','小心！它追过来了！',214],
  home:['林默','你回来了。快，进屋。',175],
  radio:['广播','这里是东翼。收到请回答。',164],
  loot:['心声','这些，够撑一阵了。',176],
  midnight:['心声','又熬过了一夜。',158],
  reborn:['心声','我还活着？这一次，得换条路。',176],
  kill:['心声','嘘。好像没动静了。',154],
  dead:['广播','四零四，听得到吗？',142],
  chat:['林默','等雨停了，咱们一起下楼吧。',169],
};
for(const [id,line] of Object.entries(lines)){
  const base=path.join(folder,id);
  const voice=line[0]==='广播'?'Reed (中文（中国大陆）)':'Tingting';
  exec('say',['-v',voice,'-r',String(line[2]),'-o',base+'.aiff',line[1]]);
  if(fs.statSync(base+'.aiff').size<10000)throw Error('Empty voice '+id);
  exec('afconvert',[base+'.aiff','-f','m4af','-d','aac','-b','48000',base+'.m4a']);
  line[2]=fs.readFileSync(base+'.m4a').toString('base64');
}
fs.writeFileSync(path.join(__dirname,'../voices.js'),'// Offline Mandarin dialogue. Regenerate with mac/voices.cjs.\nwindow.DormVoices='+JSON.stringify(lines,null,2)+';\n');
console.log(Object.keys(lines).length+' lines rendered.');
