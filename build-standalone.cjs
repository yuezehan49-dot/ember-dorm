// Bundle a single offline HTML file without dependencies or network requests.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
let html = read('index.html');
html = html.replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + read('style.css') + '\n</style>');
const notices=read('THIRD_PARTY_NOTICES.md');
if(notices.includes('-->'))throw new Error('Invalid notice');
html=html.replace('</body>',()=> '<!--\n'+notices+'\n-->\n</body>');
const files = ['english.js', 'locale.js', 'life.js', 'equipment.js', 'district.js', 'floors.js', 'hunt.js', 'search.js', 'trail.js', 'infected.js', 'impact.js', 'engine.js', 'campus.js', 'pursuit.js', 'spellfx.js', 'art.js', 'breakfast.js', 'audio.js', 'awakening.js', 'field.js', 'skillbar.js', 'inventory.js', 'rummage.js', 'controls.js', 'saves.js', 'atlas.js', 'app.js'];
for (const name of files) html = html.replace(`  <script defer src="${name}"></script>\n`, '');
const scripts = files.map(name => `<script>\n${read(name).replace(/<\/script/gi, '<\\/script')}\n</script>`).join('\n');
html = html.replace('</body>', () => scripts + '\n</body>');
fs.writeFileSync(path.join(__dirname, '余烬宿舍.html'), html);
console.log(`独立试玩文件已生成：余烬宿舍.html (${Buffer.byteLength(html)} bytes)`);
