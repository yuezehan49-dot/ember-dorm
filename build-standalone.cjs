// Bundle a single offline HTML file without dependencies or network requests.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
let html = read('index.html');
html = html.replace('<link rel="stylesheet" href="style.css">', () => '<style>\n' + read('style.css') + '\n</style>');
for (const name of ['engine.js', 'art.js', 'app.js']) html = html.replace(`<script defer src="${name}"></script>`, '');
const scripts = ['engine.js', 'art.js', 'app.js'].map(name => `<script>\n${read(name).replace(/<\/script/gi, '<\\/script')}\n</script>`).join('\n');
html = html.replace('</body>', () => scripts + '\n</body>');
fs.writeFileSync(path.join(__dirname, '余烬宿舍.html'), html);
console.log(`独立试玩文件已生成：余烬宿舍.html (${Buffer.byteLength(html)} bytes)`);
