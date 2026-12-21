// Original pixel icon, emitted at the sizes macOS requests.
const fs=require('node:fs'), z=require('node:zlib');
function word(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;}
function chunk(type,data){
  const bytes=Buffer.concat([Buffer.from(type),data]);
  return Buffer.concat([word(data.length),bytes,word(z.crc32(bytes))]);
}
const types=['icp4','ic11','icp5','ic12','ic07','ic13','ic08','ic14','ic09','ic10'];
const entries=[];
for(const base of [16,32,128,256,512])for(const scale of [1,2]){
  const size=base*scale, pixels=Buffer.alloc(size*(1+size*4));
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5)*64/size,y=(j+.5)*64/size;
    if(Math.hypot(Math.max(0,Math.abs(x-32)-17),Math.max(0,Math.abs(y-32)-17))>12)continue;
    let color=0x162832ff;
    if(Math.hypot(x-40,y-22)<13)color=0xf7c26cff;
    if(y>38)color=0x324959ff;
    if(x>=14&&x<42&&y>=16&&y<56)color=0x0c171fff;
    if(x>=17&&x<39&&y>=19&&y<54)color=0xffdb85ff;
    if(x>=17&&x<34&&y>=19+(x-17)*.34&&y<54-(x-17)*.19)color=0x527577ff;
    if(x>=28&&x<31&&y>=36&&y<39)color=0xffe7b1ff;
    if(x>=34&&x<39+(y-53)*2&&y>=54)color=0xe99848ff;
    pixels.writeUInt32BE(color,j*(size*4+1)+i*4+1);
  }
  const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([word(size),word(size),Buffer.from([8,6,0,0,0])])),chunk('IDAT',z.deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]);
  entries.push(Buffer.from(types.shift()),word(png.length+8),png);
}
const data=Buffer.concat(entries);
fs.writeFileSync(process.argv[2],Buffer.concat([Buffer.from('icns'),word(data.length+8),data]));
