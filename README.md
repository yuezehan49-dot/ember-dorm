<div align="center">
  <img src="assets/logo.svg" alt="余烬宿舍 · Ember Dorm Logo" width="168">
  <h1>余烬宿舍 · Ember Dorm</h1>
  <p>停电后的第一天早上八点。你从四号楼 404 醒来，要在雨夜里活过饥渴、尸群和空荡的校园。</p>
  <p>
    <a href="https://yuezehan49-dot.github.io/ember-dorm/">在线试玩</a> ·
    <a href="https://github.com/yuezehan49-dot/ember-dorm/releases/download/v0.28.0/EmberDorm-0.28.0-Playtest.zip">离线试玩包</a> ·
    <a href="docs/PRD.md">产品需求文档</a> ·
    <a href="CHANGELOG.md">版本日志</a> ·
    <a href="docs/Playtest.txt">试玩说明</a>
  </p>
  <p>
    <img alt="version" src="https://img.shields.io/badge/version-0.28.0-ef815a">
    <img alt="javascript" src="https://img.shields.io/badge/JavaScript-ES2022-f7df1e?logo=javascript&logoColor=111">
    <img alt="canvas" src="https://img.shields.io/badge/render-Canvas%202D-2b6cb0">
    <img alt="audio" src="https://img.shields.io/badge/audio-Web%20Audio-6b4c9a">
    <img alt="offline" src="https://img.shields.io/badge/offline-zh--CN%20%7C%20English-3d8b6e">
    <img alt="saves" src="https://img.shields.io/badge/saves-3%20local%20slots-c47b2b">
    <img alt="tests" src="https://img.shields.io/badge/tests-593%20passing-3fb950">
    <img alt="node" src="https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white">
    <img alt="license" src="https://img.shields.io/badge/license-MIT-blue">
    <img alt="pages" src="https://img.shields.io/badge/GitHub%20Pages-live-222?logo=github">
  </p>
</div>

《余烬宿舍》是一款原创像素风校园末日生存游戏。规则写在本地 JavaScript 里，画面由 Canvas 程序化绘制，进度保存在浏览器 `localStorage`。没有远程游戏服务器，也没有第三方运行库。完整产品范围、数值和验收标准见 [docs/PRD.md](docs/PRD.md)。

## 项目截图

以下画面均来自本仓库 v0.28.0 在本地静态服务中的真实运行结果，截取尺寸为 1280 × 800。

| 主菜单 | 创建角色 |
| --- | --- |
| ![主菜单](assets/screenshot-title.png) | ![创建角色与开局金手指](assets/screenshot-creation.png) |

| 404 宿舍 | 城区路线图 |
| --- | --- |
| ![404 宿舍主画面](assets/screenshot-dorm.png) | ![二十处地点的校园地图](assets/screenshot-map.png) |

| 四楼西廊交锋 | 校门超市交易 |
| --- | --- |
| ![走廊追击与闪避迎战](assets/screenshot-combat.png) | ![周岚摊位买入界面](assets/screenshot-trade.png) |

校门超市现场：

![校门超市与商人周岚](assets/screenshot-market.png)

更多历史版本实机图仍保存在 [docs/截图](docs/截图)。

## 安装与离线试玩

本仓库是纯静态网页。开发入口是 `index.html`，独立离线文件是 `余烬宿舍.html`。运行测试和本地预览需要 Node.js 22。

### 1. 克隆仓库

```sh
git clone https://github.com/yuezehan49-dot/ember-dorm.git
cd ember-dorm
```

### 2. 启动本地静态服务

```sh
npm test
npm run preview
```

默认地址是 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。也可以指定端口：

```sh
PORT=4180 npm run preview
```

然后打开 [http://127.0.0.1:4180/](http://127.0.0.1:4180/)。

### 3. 直接打开文件

不启动服务也可以试玩：

- 开发源码：用桌面浏览器打开仓库根目录的 `index.html`
- 独立网页：先运行 `npm run build`，再打开生成的 `余烬宿舍.html`
- 已发布试玩包：下载 [EmberDorm-0.28.0-Playtest.zip](https://github.com/yuezehan49-dot/ember-dorm/releases/download/v0.28.0/EmberDorm-0.28.0-Playtest.zip)，完整解压后打开 `EmberDorm.html`

进度写在当前浏览器、当前入口的本地存储里。换浏览器、换端口、从 `file://` 改到 `http://`，都会得到另一套存档。请沿用同一入口继续游戏，并避免无痕窗口。

### 4. GitHub Pages

当前公开试玩地址是 [https://yuezehan49-dot.github.io/ember-dorm/](https://yuezehan49-dot.github.io/ember-dorm/)，页面版本为 0.28.0。

若要在自己的仓库重新部署：

1. 把本仓库推到 GitHub。
2. 打开 **Settings → Pages**。
3. Source 选择 **Deploy from a branch**。
4. Branch 选择 `main`，目录选择 `/ (root)`。
5. 等待 Pages 发布后访问 `https://<user>.github.io/<repo>/`。

Pages 直接托管 `index.html` 及其脚本，不需要构建步骤。更新 `main` 后，线上页面会跟着仓库根目录刷新。

### 5. 其他启动方式

```sh
npm run build    # 把样式和脚本内联进 余烬宿舍.html
npm run share    # 先构建，再在仓库上一级目录生成 EmberDorm-<version>-Playtest.zip
npm run mac      # 仅 macOS：构建独立 HTML，并编译 余烬宿舍.app
```

Apple 芯片 Mac 也可运行 `zsh 开始游戏.command`。桌面应用使用系统 WebKit，进度与浏览器分开保存。当前构建使用本机临时签名，没有经过 Apple 公证。

## 功能排期

对照当前源码，已经落地和尚未提供的范围如下。

| 状态 | 内容 |
| --- | --- |
| Done | 中英文离线界面，语言写入 `ember-language`，与三角色档分开 |
| Done | 主菜单、创建角色、四种身份、自定义外观、六种开局金手指 |
| Done | 404 自由生活：躺卧、等待、看书、看雨、交谈、广播、小灶、储物柜 |
| Done | 20 处校园与城区地点、38 间内室、路线图、逐格搜寻、一键搜集、原地暂存 |
| Done | 饱食度、口渴度、食物持续效果、午夜饥渴结算 |
| Done | 即时追击、闪避、迎战、冲刺、武器战技、八种技能与四槽技能栏 |
| Done | 击倒搜身、金币掉落、武器工坊、四件护甲、装备锁定、快速拆解 |
| Done | 校门超市周岚交易、每日委托、快速出售、校园团购 |
| Done | 种植、钓鱼、幸存者委托、三短一长磁带线、三种文字尾声 |
| Done | 三档本地存档、每档备份、坐标朝向还原、旧档迁移 |
| Done | 独立章节试玩《明天的早饭》，不写入正式档 |
| Done | 593 项 Node 规则测试、Mac 冒烟与存档自检入口 |
| Todo | 多人联机 |
| Todo | 云存档或跨设备同步 |
| Todo | 已公证的 Mac 安装包 |
| Todo | 游戏内语音。当前剧情只用文字，`audio.js` 生成配乐与音效 |
| Todo | 针对不同分辨率、语言切换和长期存档的持续回归 |

## 生成结果示例

规则引擎可以在 Node 里直接调用，不会改动玩家存档。

```js
const game = require('./engine.js')
const start = game.create()
const result = game.apply(start, 'lieDown')
console.log(result.ok, result.state.posture, result.state.hour)
// true lying 8
```

实际返回提示为：「你爬上自己的床，拉过有些潮的薄被。雨声隔着窗帘传来。你可以就这样躺着。」姿态变为 `lying`，时钟仍是第 1 天 08:00。候选项可用 `game.actions(start)` 查询。

新档经 `create()` 后，核心字段如下。完整存档还会包含搜寻、追击、日志和制作进度。

```json
{
  "version": 3,
  "name": "林晚",
  "character": "engineer",
  "look": "student",
  "traits": ["calm", "helpful"],
  "weapon": "pipe",
  "day": 1,
  "hour": 8,
  "hp": 100,
  "energy": 85,
  "satiety": 85,
  "thirst": 15,
  "door": 35,
  "noise": 0,
  "food": 3,
  "water": 4,
  "scrap": 3,
  "medicine": 1,
  "zone": "dorm",
  "location": "dorm",
  "posture": "standing",
  "bag": { "food": 0, "water": 0, "scrap": 0, "medicine": 0 },
  "base": { "credit": 36, "built": [], "bought": [] }
}
```

出门后的战报来自同一套状态。默认新档执行 `depart` 后进入四楼西廊，首日首次外出保留入门遭遇：

```text
zone: hall
threat: walker
notice: 走廊尽头能看到楼梯。丧尸听到门响，正朝你扑来！随时可以回 404。
```

对应画面见上方「四楼西廊交锋」。商人目录由 `District.marketRows(state, 'buy')` 生成，第一天补给示例为口粮 4 金、饮水 3 金、绷带 6 金，与交易截图一致。

浏览器存档是上述状态对象的 JSON 字符串。读取时走 `DormEngine.hydrate`，版本只接受 1、2、3，并会把旧档补到当前结构。

## 核心流程

```mermaid
flowchart TD
  A[主菜单 / 创建角色] --> B[进入 404 宿舍]
  B --> C[调查家具、进食、制作、休息]
  C --> D[出门探索 20 处地点]
  D --> E[逐格搜刮或快搜]
  E --> F{噪音、巡逻或剧情遭遇}
  F -->|安全| G[把物资带回背包或暂存在当地]
  F -->|遇敌| H[空格闪避 / F 迎战 / 技能与冲刺]
  H -->|甩开或清场| E
  H -->|倒下| I[死亡记录；末日回档可回溯一次]
  G --> J[回宿舍入库、烹饪、种植]
  J --> K[校门超市交易与委托]
  K --> L[写入当前存档位与备份]
  L --> C
  I --> L
```

分步说明：

1. **开局。** 选择身份、神态、两项性格、宿舍工具和一项金手指，再指定三个存档位之一。新角色饱食度 85%、口渴度 15%、金币 36。
2. **探索与搜刮。** WASD 移动，E 交互。家具首次打开生成 2、4、6 或 9 格。野外首次开柜花半小时；快搜不耗这段时间，但噪音 +32。
3. **状态管理。** 每游戏小时饱食度 −2、口渴度 +4。两者都达到安全线时，探索和实时战斗每秒回复 1 点体力。午夜饱食度 0% 或口渴度 100% 各扣 25 健康。
4. **交锋。** 感染者追击并预警扑击。空格闪避，F 迎战，Z X V T 释放技能，Shift 冲刺。跑远、进房间或清场后才能安心翻找。
5. **交易与存档。** 脱离追击后在校门超市找周岚买卖、接委托。停步、行动和暂停时写入当前档；连续移动期间每秒保存一次。每档另有一份备份。

## 技术栈

| 模块 | 实现 |
| --- | --- |
| 页面与样式 | `index.html`、`style.css`，舞台固定 1280 × 800，按窗口等比缩放 |
| 规则引擎 | `engine.js` 暴露 `DormEngine` / CommonJS，动作为纯本地状态变换 |
| 地图与物资 | `district.js`、`floors.js`、`search.js`、`campus.js`、`atlas.js` |
| 生存与成长 | `life.js`、`equipment.js`、`trail.js`、`breakfast.js` |
| 战斗 | `hunt.js`、`pursuit.js`、`infected.js`、`impact.js`、`skillbar.js`、`spellfx.js` |
| 像素绘制 | `art.js`、`campus.js`、`infected.js`、`inventory.js`、`rummage.js`、`awakening.js`，全部程序化绘制 |
| 声音 | `audio.js` 用 Web Audio 生成配乐、动作音和环境声 |
| 本地存储 | `saves.js` 管理三档与备份；语言、键位、音量、震动分开保存 |
| 双语 | `locale.js` 在显示层翻译，`english.js` 提供词表；存档和动作 ID 保持原文 |
| 工具链 | Node.js 22 内置 `node:test`、`server.cjs`、`build-standalone.cjs`、`share.cjs` |
| 桌面壳 | `mac/main.m` + WebKit，构建脚本 `mac/build.zsh` |

## 项目结构

```text
ember-dorm/
├── index.html                 开发入口，按顺序加载全部脚本
├── 余烬宿舍.html              构建后的单文件离线版
├── style.css                  界面、面板、搜寻与交易样式
├── app.js                     主循环、菜单、键鼠、存档时机
├── engine.js                  生存规则、行动结算、存档校验
├── district.js                城区、物品、制作、商人、团购、尾声
├── life.js                    外观、技能、种植、幸存者委托
├── equipment.js               武器品质、护甲、专属改造
├── search.js                  家具格子、搜身、金币
├── floors.js                  内室布局与房门
├── hunt.js                    追击编队、闪避冷却
├── pursuit.js                 追击移动与扑击预警
├── infected.js                20 种感染者外形与招式
├── campus.js                  室内外场景与交互点
├── art.js                     宿舍、角色与死亡动画
├── atlas.js                   路线图
├── inventory.js               格子背包与图标
├── rummage.js                 翻找特写
├── field.js                   钓鱼与点灯终端
├── skillbar.js                技能栏
├── spellfx.js                 技能动作与品质特效
├── impact.js                  打击停顿、震动与粒子
├── audio.js                   配乐与音效
├── awakening.js               金手指卡面
├── breakfast.js               《明天的早饭》特写
├── trail.js                   三短一长线索
├── controls.js                键位、冲突检测
├── saves.js                   三档读写与备份
├── locale.js / english.js     中英显示层
├── server.cjs                 本地静态预览
├── build-standalone.cjs       生成单文件 HTML
├── share.cjs                  打包试玩 ZIP
├── package.json               版本 0.28.0 与脚本入口
├── assets/                    本 README 使用的 Logo 与实机截图
├── docs/                      PRD、试玩说明、历史截图与验收记录
├── tests/                     Node 规则测试
├── mac/                       macOS 窗口、图标与构建
├── CHANGELOG.md
├── LICENSE
└── THIRD_PARTY_NOTICES.md
```

`tests/gallery.cjs` 和 `tests/search-steps.cjs` 是辅助脚本，不包含在 `npm test` 的 `*.test.cjs` 匹配里。`docs/历史版本/` 保留 v0.1、v0.2 独立网页，供存档迁移对照。

## 接口方式

游戏没有 HTTP 游戏 API。浏览器通过全局对象协作，Node 测试通过 CommonJS 调用同一套规则。

### 规则引擎

| 入口 | 作用 |
| --- | --- |
| `DormEngine.create(options)` | 新建角色。可传入 `name`、`character`、`look`、`traits`、`weapon`、`appearance`、`power` |
| `DormEngine.apply(state, id, payload)` | 执行一个动作，返回 `{ state, ok, reason }` |
| `DormEngine.actions(state)` | 列出当前可选项 |
| `DormEngine.hydrate(raw)` | 校验并迁移存档，失败返回 `null` |
| `DormEngine.preview(late)` | 生成章节试玩档。`false` 为第三天 08:00，`true` 为 23:30 |
| `DormSaves.slots(storage, key, hydrate)` | 管理三档。正式键名是 `ember-dorm-save-v1` |

常用动作 ID 包括 `lieDown`、`depart`、`inspectBox`、`unseal`、`pick`、`dodge`、`engage`、`cast`、`trade`、`use`、`make`。完整列表以 `engine.js` 的 `resolve` 与各模块 `handle` 为准。

### 三档存储格式

| 键 | 内容 |
| --- | --- |
| `ember-dorm-save-v1` | 第 1 档，兼容最早的单档键名 |
| `ember-dorm-save-v1-2` | 第 2 档 |
| `ember-dorm-save-v1-3` | 第 3 档 |
| `ember-dorm-save-v1-backup` 等 | 对应档的上一份有效备份 |
| `ember-dorm-save-v1-active` | 上次使用的档位，值为 `1`、`2` 或 `3` |

每档保存完整状态对象，其中必须能通过 `hydrate`。`position` 记录 `{ zone, room, x, y, dir }`。坐标失效时只丢弃位置，不毁掉整份进度。章节试玩不写这些键。

### 语言与本地偏好

| 键 | 格式 | 作用 |
| --- | --- | --- |
| `ember-language` | `'en'` 或 `'zh-CN'` | 界面语言。缺省为中文 |
| `ember-controls` | 动作 ID 到按键的 JSON | 自定义键位 |
| `ember-volume` | `{ master, music, fx, ambient }`，0–100 | 音量 |
| `ember-mix` | 各声道是否静音 | 声音开关 |
| `ember-motion` | `'low'` 或 `'normal'` | 打击震动 |

主菜单右上角和设置页都可以切换语言。玩家输入的姓名保持原样。

### 默认操作

| 按键 | 作用 |
| --- | --- |
| WASD / 方向键 | 移动，也可点击地面 |
| E | 与附近物件交互；搜寻中继续当前格 |
| B / M / G | 背包、地图、金手指 |
| C / P | 制作台、校园团购 |
| R | 离开房间，或从室外返回 404 |
| 空格 | 仅在战斗中闪避 |
| F | 迎战，或在搜寻界面一键搜集 |
| Q / H | 武器战技；校队生推开，护理生快速包扎 |
| Z X V T | 四个技能槽 |
| Shift | 冲刺；搜寻中切换快搜 |
| Tab | 场景标记；隔空搜寻时切换家具 |
| Esc | 收起面板、暂停或取消改键 |
| 1–9 | 选择动作或搜寻格子 |

方向键、Esc、数字选择、回车确认和 Shift 拖动一件保持固定。其余键可在设置中重绑。空格不能改去其他动作。

## 测试方式

### 自动化规则测试

```sh
npm test
```

当前命令是 `node --test tests/*.test.cjs`。本次在 Node.js 22.24.0 下实测 **593 项全部通过，0 失败**。

| 文件 | 覆盖 |
| --- | --- |
| `tests/engine.test.cjs` | 日常生存、性格、路线与基础循环 |
| `tests/breakfast.test.cjs` | 首章凭单与试玩档 |
| `tests/campus.test.cjs` | 校园移动 |
| `tests/district.test.cjs` | 城区、制作与建设 |
| `tests/expedition.test.cjs` | 烹饪、委托与外出收获 |
| `tests/search` 相关：`scavenging` `containers` `locks` | 搜寻、容器、锁定与拆解 |
| `tests/combat.test.cjs` `pursuit.test.cjs` `escape.test.cjs` | 交锋、追击与撤离 |
| `tests/equipment.test.cjs` `workshop.test.cjs` | 武器、护甲与工坊 |
| `tests/market.test.cjs` | 商人、委托、快速出售 |
| `tests/life.test.cjs` `skillbar.test.cjs` `spellfx.test.cjs` | 技能、种植与特效数据 |
| `tests/powers.test.cjs` | 六种金手指 |
| `tests/checkpoints.test.cjs` | 三档、坐标、备份与回溯 |
| `tests/locale.test.cjs` `preferences.test.cjs` | 双语与键位 |
| `tests/field-progress.test.cjs` `revision.test.cjs` | 地点活动与版本修补 |

Mac 上还可以运行：

```sh
./余烬宿舍.app/Contents/MacOS/EmberDorm --test-saves
./余烬宿舍.app/Contents/MacOS/EmberDorm --smoke-test
```

这两项依赖已经构建的原生应用，本次文档更新没有在 Linux 环境执行。

### 手工验收

1. `npm run preview` 后打开本地地址，确认主菜单版本号为 `0.28.0`。
2. 切换 English，再切回简体中文，确认按钮和地图文字一起变化。
3. 新建角色，进入 404，按 B 打开背包，按 M 打开地图。
4. 出门到西廊，确认出现追击，空格可以闪避。
5. 保存后刷新页面，确认「继续生存」能回到原位置。
6. 打开章节试玩再退出，确认正式档没有被覆盖。
7. 若使用 GitHub Pages，确认线上入口也能新建角色并写入该域名下的本地存档。

## 玩法手册

下面保留当前版本仍然有效的规则，便于对照截图和测试。更完整的系统说明以 [docs/PRD.md](docs/PRD.md) 为准。

### 角色与金手指

| 身份 | 特长 |
| --- | --- |
| 工科生 | 修理只耗 2 体力；加固武器只需 1 零件 |
| 校队生 | 推开敌人耗 4 体力，并造成 6 点伤害 |
| 护理生 | 宿舍包扎恢复 44 健康；战斗可快速包扎 |
| 摄影社学生 | 绕行只耗 2 体力；贴身撤退不会被抓伤 |

开局从六种金手指里带上一种：隔空收仓、万物复刻、随身农场、任意门、气息消隐、末日回档。已有记录可在安全时按 G 觉醒。

### 生存数值

- 新角色：健康 100、体力 85、饱食度 85%、口渴度 15%、门防 35、金币 36。
- 口粮、鲜蔬、鱼汤、罐头分别增加 35、15、45、40 点饱食度。
- 饮水、鱼汤、咖啡分别降低 60、30、12 点口渴度。
- 自然回体需要饱食度至少 50%，且口渴度不超过 50%。
- 宿舍仓库按 38 种物品各占一格；随身背包初始 12 格，其中基础补给预留 4 格，做出登山背包后 20 格。

### 搜刮、战斗与交易

- 普通家具每类奖励独立抽取：普通 20%、精良 15%、优秀 10%、史诗 5%、传说 2%，未掉落 48%。
- 容器首次开格有 22% 概率获得 1–3 金币。普通、精英、首领搜身分别为 35% 得 2–4、75% 得 6–10、95% 得 15–24。
- 闪避耗 6 体力，摄影社学生耗 3；冷却 1.6 秒，无伤 0.64 秒。
- 冲刺耗 10 体力，冷却 2.5 秒，最远 108 场景像素。
- 周岚每天出售 8 种补给、4 把武器、3 件防具、4 本技能书和 4 种配件。技能书买下后直接学习。

### 存档与章节试玩

主菜单可以读取三份记录。暂停菜单可以保存、另存或读档。覆盖已有进度需要确认。主档损坏且备份可用时，菜单会提示恢复。

「章节试玩」提供《明天的早饭》甲档和乙档，退出或刷新即结束，不写入三份正式记录。

## 开发与贡献

修改规则后先跑 `npm test`。若改了前端脚本或样式，再跑 `npm run build`，保证 `余烬宿舍.html` 与源码一致。欢迎通过 [Issues](https://github.com/yuezehan49-dot/ember-dorm/issues) 反馈，并附上浏览器版本、复现步骤和截图。

设计参考与原创实现说明见 [docs/参考与实现.md](docs/参考与实现.md)。打击特效的查阅来源见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。本项目借鉴了部分生存游戏的设计思路，没有复制其源码、图块或角色资源。

## 许可证

本仓库代码、程序化像素画面及随附文档采用 [MIT 许可证](LICENSE)。
