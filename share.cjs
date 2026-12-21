// Whitelist only the offline game and public documentation. Never ship a browser profile.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const version=require('./package.json').version;
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ember-share-'));
const zip='EmberDorm-'+version+'-Playtest.zip';
const out=path.resolve(__dirname,'..',zip);
try{
  const files={'EmberDorm.html':'余烬宿舍.html','README.txt':'docs/Playtest.txt','LICENSE.txt':'LICENSE','THIRD_PARTY_NOTICES.md':'THIRD_PARTY_NOTICES.md'};
  for(const [name,source] of Object.entries(files)) fs.copyFileSync(path.join(__dirname,source),path.join(tmp,name));
  const run=(cmd,args)=>execFileSync(cmd,args,{cwd:tmp,env:{...process.env,COPYFILE_DISABLE:'1'}});
  run('zip',['-X','-q',zip,...Object.keys(files)]);
  run('unzip',['-t',zip]);
  fs.copyFileSync(path.join(tmp,zip),out);
  console.log(out);
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
