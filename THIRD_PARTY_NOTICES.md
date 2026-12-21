# 《余烬宿舍》0.9.0 特效来源与许可

下列仓库只查阅了文本、许可和有关规范或源码。项目没有导入第三方运行时、素材包或可执行脚本。适配在本游戏的 impact.js 中完成。独立 HTML 与 Mac 版内嵌本说明。

| 项目 | 许可核对 | 使用方式 |
| --- | --- | --- |
| [chaojijunquan/game-hit-feel-guide](https://github.com/chaojijunquan/game-hit-feel-guide) | [MIT](https://github.com/chaojijunquan/game-hit-feel-guide/blob/main/LICENSE) | Godot 和 Unity 示例，未引入 |
| [qiuyq6477/gamefeel](https://github.com/qiuyq6477/gamefeel) | 未找到明确许可 | 仅读说明，未采用代码或素材 |
| [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) | [MIT](https://github.com/patch-gg/pixelfx/blob/main/LICENSE) | 采用 hit-spark 的菱形亮芯、非对称十字光和双色粒子设计。使用原生 Canvas 绘制 |
| [bayshier/pixelfx-zh](https://github.com/bayshier/pixelfx-zh) | [MIT](https://github.com/bayshier/pixelfx-zh/blob/main/LICENSE) | 与 PixelFX 来源重叠，未另行采用 |
| [sparklecatta-lang/XSXB-Slash](https://github.com/sparklecatta-lang/XSXB-Slash) | [MIT](https://github.com/sparklecatta-lang/XSXB-Slash/blob/main/LICENSE) | 依据 SPEC 的拖尾随寿命收窄规则，以二维多边形绘制弧扫和双道短线 |
| [Kelpekk/Juicee](https://github.com/Kelpekk/Juicee) | [MIT](https://github.com/Kelpekk/Juicee/blob/main/LICENSE) | Godot 工具，未引入 |
| [saltmire/saltmire-juice](https://github.com/saltmire/saltmire-juice) | [MIT](https://github.com/saltmire/saltmire-juice/blob/master/LICENSE.txt) | Godot 4 工具，未引入 |
| [villager-dusk/hitfeel](https://github.com/villager-dusk/hitfeel) | [MIT](https://github.com/villager-dusk/hitfeel/blob/main/LICENSE) | 结合 feel.js 的接触时间、衰减和形变思路重写采样，区分轻击、普通、重击、击倒和受伤 |
| [effekseer/Effekseer](https://github.com/effekseer/Effekseer) | [MIT](https://github.com/effekseer/Effekseer/blob/master/LICENSE) | 编辑器和独立运行时，未引入 |
| [00vchannel/00GameDevs-VFX-Library](https://github.com/00vchannel/00GameDevs-VFX-Library) | [导出的原创特效为 MIT](https://github.com/00vchannel/00GameDevs-VFX-Library/blob/main/ASSET-LICENSE.md) | Three.js 特效，未引入 |

## 集成位置

- [PixelFX hit-spark](https://github.com/patch-gg/pixelfx/blob/main/src/fx/impacts/hit-spark.js) 署名包含 Patch 和原始效果作者 Hugo Duprez。
- [XSXB-Slash SPEC](https://github.com/sparklecatta-lang/XSXB-Slash/blob/main/docs/SPEC.md) 使用内外边缘采样思路，未引入着色器、配方或纹理。
- [Hitfeel feel.js](https://github.com/villager-dusk/hitfeel/blob/main/feel.js) 使用分层时间采样思路，数值按 640 × 400 游戏画布调整。
- app.js 接收即时交锋事件，art.js 绘制亮芯和轨迹，pursuit.js 控制受击形变，audio.js 合成声音。单次停顿 36 至 96 毫秒。设置中减弱震动会取消画面位移并降低形变、亮度和粒子数。

## patch-gg/pixelfx

MIT License

Copyright (c) 2026 Patch
Copyright (c) 2026 Hugo Duprez

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## sparklecatta-lang/XSXB-Slash

MIT License

Copyright (c) 2026 sparklecatta-lang

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## villager-dusk/hitfeel

MIT License

Copyright (c) 2026 villager-dusk

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
