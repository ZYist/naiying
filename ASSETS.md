# 奶影工坊 · 资产索引

工坊 v1.3.0。要排戏，打开 [index.html](index.html)。要改画，使用下列原件。离线包内 `catalog.html` 可按类别浏览并逐件下载 SVG，开发者可用 `npm run catalog` 生成。贡献新资产请读 [CONTRIBUTING.md](CONTRIBUTING.md)。

| 内容 | 当前数量 | 登记位置 | 适合怎样用 |
| --- | ---: | --- | --- |
| 角色 | 2 | [角色清单](characters/catalog.json) | 「导入角色」。旧版按 ID 和版本独立保存 |
| 幕景 | 6 | [分层清单](stage/catalog.json)及[程序绘景](stage/scenes.js) | 花园可分层编辑，六景均有空台 SVG |
| 道具 | 6 | [道具清单](props/catalog.json) | 四件可换装，两件用于《奶影学剑》 |
| 动作 | 30 | [动作谱](ACTIONS.md)与[动作图谱](actions.jpg) | 两副影偶共用，30 fps，全部连播 91.8 秒 |
| 练习样板 | 3 | [青衣](characters/template.svg) · [春云](stage/template.svg) · [素面茶盏](props/template.svg) | 分别试导入角色、幕景、道具，不计入内置数 |

## 角色原件

| 名称 | 当前 | 可并存的旧版 | 记录 |
| --- | --- | --- | --- |
| 奶影 · 原色 | [1.2.1](characters/naiying/1.2.1.svg) | [1.2](characters/naiying/1.2.svg) · [1.1](characters/naiying/1.1.svg) | [变更](characters/naiying/CHANGELOG.md) |
| 奶花 · 雕花 | [1.2.1](characters/naihua/1.2.1.svg) | [1.2](characters/naihua/1.2.svg) · [1.1](characters/naihua/1.1.svg) | [变更](characters/naihua/CHANGELOG.md) |

[角色规范](characters/FORMAT.md)定义刚性皮片及骨眼。两位角色的定稿捧腹动作可看[四帧对照](laugh.jpg)。

## 幕景

[七层花园原件](stage/garden/1.0.svg)含 23 件可选景物，使用[幕景规范](stage/FORMAT.md)。表中的空台图适合「导入背景」或观看，不能恢复景物编辑状态。另有[六景图录](stage/gallery.jpg)。

| 幕景 | 空台 SVG | 奶影 | 奶花 |
| --- | --- | --- | --- |
| 花园戏台 | [garden](stage/backdrops/garden.svg) | [定格](stage/previews/naiying-garden.jpg) | [定格](stage/previews/naihua-garden.jpg) |
| 云山古寺 | [temple](stage/backdrops/temple.svg) | [定格](stage/previews/naiying-temple.jpg) | [定格](stage/previews/naihua-temple.jpg) |
| 书斋灯火 | [study](stage/backdrops/study.svg) | [定格](stage/previews/naiying-study.jpg) | [定格](stage/previews/naihua-study.jpg) |
| 荷塘月色 | [pond](stage/backdrops/pond.svg) | [定格](stage/previews/naiying-pond.jpg) | [定格](stage/previews/naihua-pond.jpg) |
| 边关落日 | [pass](stage/backdrops/pass.svg) | [定格](stage/previews/naiying-pass.jpg) | [定格](stage/previews/naihua-pass.jpg) |
| 素绢影窗 | [silk](stage/backdrops/silk.svg) | [定格](stage/previews/naiying-silk.jpg) | [定格](stage/previews/naihua-silk.jpg) |

## 道具

[统一规范](props/FORMAT.md) · [逐帧复查](props/README.md)。每个道具原件声明自己的握位、手型和操签点。独立长签数不含角色自身的三签。

| 原件 | 动作 | 道具签 | 使用入口 |
| --- | --- | ---: | --- |
| [丹桂折扇](props/fan.svg) | `fold` | 2 | 持具小戏 · 拈扇开屏 |
| [青釉茶盏](props/tea.svg) | `serve` | 1 | 持具小戏 · 端茶轻啜 |
| [赤缨长枪](props/spear.svg) | `thrust` | 1 | 持具小戏 · 架枪出锋 |
| [八瓣绣球](props/ball.svg) | `pass` | 1 | 持具小戏 · 飞球传喜 |
| [青锋剑](props/jian.svg) | `duel` | 2 | 奶影学剑 · 双签正片 |
| [盘云棍](props/staff.svg) | `duel` | 1 | 奶影学剑 · 双手持棍 |

## 演出、检查与实验

| 项目 | 可观看的文件 | 复现命令 |
| --- | --- | --- |
| 笑满影窗 · 53.6 秒 | [六折双人展演](showcase.svg) | `npm run showcase` |
| 四件小戏 · 19.2 秒 | `renders/props/show.mp4`、`rods.mp4`、`diagram.jpg`、`layers.jpg` | `npm run props` |
| 奶影学剑 · 15.6 秒 | `renders/nine/naiying-sword.mp4`、`slow-motion.mp4`、`rods.jpg` | `npm run sword` |
| 三式试签 | `renders/rig-lab/index.html`，详见[模型与边界](lab/README.md) | `npm run rig-lab` |
| 双人 21 式对照 · 旧版 | [定格图](comparison.jpg) · [原视频](https://raw.githubusercontent.com/ZYist/naiying/348f4e430cd4be3754487410e5e03c628fcdee7e/compare.mp4) | 按 README 中的双人对照命令重建 |

`renders/` 下是可再生成的文件。工程包随附四段持具、九签正片与检查 SVG、独立试签页和验证报告。MP4、过程图和大视频另行存放。导出动画用于播放，保存工坊得到的 HTML 可继续编辑。

## 首页演示与表情

[折扇](examples/fan.svg) · [折扇操签](examples/fan-rods.svg) · [茶盏](examples/tea.svg) · [长枪](examples/spear.svg) · [绣球](examples/ball.svg) · [九签学剑](examples/sword.svg) · [透明 GIF](examples/laugh.gif)

运行 `npm run examples` 从工坊重建。SVG 演示可用「SVG 转 GIF」截取。要修改皮片，请用上方原件。

## 历史发行

历版附件按原发行页保存。后续版本统一使用 GitHub Releases，无需检出历史下载分支。

| 发布内容 | 文件 |
| --- | --- |
| [《奶影戏》平台发布片 V2](https://github.com/ZYist/naiying/releases/tag/film/v2) | [横版](https://github.com/ZYist/naiying/releases/download/film/v2/naiying-v2-16x9.mp4) · [竖版](https://github.com/ZYist/naiying/releases/download/film/v2/naiying-v2-9x16.mp4) · [字幕](https://github.com/ZYist/naiying/releases/download/film/v2/naiying-v2.zh.srt) |
| [工坊 v1.2.1](https://github.com/ZYist/naiying/releases/tag/studio/v1.2.1) | 工坊、两个独立角色包、展演 MP4 和双人捧腹 GIF |
| [工坊 v1.2](https://github.com/ZYist/naiying/releases/tag/studio/v1.2) | 工坊、展演 MP4 与捧腹 GIF |
| [工坊 v1.1](https://github.com/ZYist/naiying/releases/tag/studio/v1.1) | 工坊与展演 MP4 |
| 独立角色 v1.0 | [奶影](https://github.com/ZYist/naiying/releases/tag/naiying/v1.0) · [奶花](https://github.com/ZYist/naiying/releases/tag/naihua/v1.0) |

## 权利说明

代码与文档遵循 [MIT 许可](LICENSE)。角色、引用来源与第三方素材见 [README](README.md#参考与致谢)。提交者须说明自己有权分发新增内容。
