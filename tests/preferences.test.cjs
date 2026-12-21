const test=require('node:test'),assert=require('node:assert/strict');
const K=require('../controls.js');
const vm=require('node:vm'),fs=require('node:fs');
for(const [id,label,key,contexts] of K.rows)test('改键 · '+label,()=>{
  const map=K.load(JSON.stringify({[id]:'j'}));
  assert.equal(K.conflict(K.defaults,id,key),undefined);
  for(const c of contexts){
    assert.equal(K.translate(K.defaults,key,c),key);
    assert.equal(K.translate(map,'j',c),key);
    assert.equal(K.translate(map,key,c),id==='dodge'?' ':'');
  }
});
test('按场景处理重复分配和冲突，保留系统键',()=>{
  assert.equal(K.conflict(K.defaults,'bag','m')[0],'map');
  assert.equal(K.conflict(K.defaults,'engage','w')[0],'up');
  assert.equal(K.conflict(K.defaults,'collect','f'),undefined);
  assert.equal(K.physical({code:'KeyJ',key:'Process'}),'j');
  for(const k of ['Escape','Enter','3','ArrowDown']){
    assert.equal(K.valid(k),false);
    assert.equal(K.translate(K.defaults,k,'c'),k);
  }
  assert.deepEqual(K.load('{"bag":"m"}'),K.defaults);
  assert.deepEqual(K.load('{"bag":"Escape"}'),K.defaults);
  assert.deepEqual(K.load('not json'),K.defaults);
});
function audio(store){
  const window={},localStorage={getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../audio.js'),'utf8'),{window,document:{addEventListener(){}},localStorage});
  return window.GameAudio;
}
test('兼容旧静音选项，单独恢复环境声，重载仍保留音量',()=>{
  const store={'ember-mix':'{"fx":false,"music":true}'};
  const a=audio(store);
  assert.equal(a.enabled('fx'),false);
  assert.equal(a.enabled('ambient'),false);
  a.volume('ambient',39);a.volume('master',58);a.toggle('music');
  const b=audio(store);
  assert.equal(b.enabled('fx'),false);
  assert.equal(b.enabled('ambient'),true);
  assert.equal(b.volume('ambient'),39);
  assert.equal(b.volume('master'),58);
  assert.equal(b.enabled('music'),false);
  assert.equal(b.volume('music'),64);
  b.volume('music',140);
  assert.equal(b.volume('music'),100);
  b.volume('fx',-1);
  assert.equal(b.volume('fx'),0);
  b.volume('ambient',NaN);
  assert.equal(b.volume('ambient'),39);
});
