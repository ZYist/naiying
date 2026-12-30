# 奶影工坊 v1.3.0 · 布景与持具

用一份 HTML 排演《奶影戏》。两副独立影偶、六景、30 式动作和六件道具都已内嵌。下载本版 [index.html](index.html)，在 Chrome 或 Edge 打开即可离线使用。

**[资产索引](ASSETS.md)　·　[版本记录](CHANGELOG.md)　·　[贡献指南](CONTRIBUTING.md)　·　[MIT 许可](LICENSE)**

| 想做什么 | 从哪里开始 |
| --- | --- |
| 自己排一段戏 | 选角色与动作，调整姿势和速度，点「导出动态 SVG」 |
| 改画或替换素材 | [角色规范](characters/FORMAT.md) · [幕景规范](stage/FORMAT.md) · [道具规范](props/FORMAT.md) |
| 观察操签和遮挡 | 顶栏「持具小戏」「奶影学剑」，打开「操签检查」 |
| 浏览和下载原件 | 离线包内打开 `catalog.html`。源码目录也可运行 `npm run catalog` 生成 |

### 选哪个包

| 文件 | 用途 |
| --- | --- |
| `naiying-studio-v1.3.0.zip` | 离线排戏。解压打开 `index.html`，或用 `catalog.html` 按名称和 ID 找原件 |
| `naiying-assets-v1.3.0.zip` | 集中改画。含 22 份 SVG、三类清单和格式规范，保留角色旧版 |
| `naiying-project-v1.3.0.zip` | 开发与复查。含工坊、源码、图录、动作样片、操签检查和报告 |

在源码目录运行 `npm run release` 可生成这三种包和 `SHA256SUMS`。历版大文件和平台成片见[历史发行](ASSETS.md#历史发行)。

## 四件小戏

打开[离线工坊](index.html)，点「持具小戏」。从菜单选丹桂折扇、青釉茶盏、赤缨长枪或八瓣绣球。每段 4.8 秒。奶影和奶花都能领演。换角保留当前帧。

- 点关键帧，再点「握位特写」。用「只留掌底」「隐去前指」「完整皮片」查看叠层。操签检查可突出显示主签、腕签或道具签。
- 选「下载道具原件」可编辑 SVG，另取标识后用「导入道具 SVG」重新排演。回到主界面「保存工坊」可把新皮片一并打包。
- 「保存演出 SVG」和「保存检查 SVG」分别保留自然杆影和操签色线。两者均恢复全景与完整皮片。

[统一道具 SVG 规范](props/FORMAT.md)　·　[折扇](props/fan.svg)　·　[茶杯](props/tea.svg)　·　[长枪](props/spear.svg)　·　[绣球](props/ball.svg)

运行 `npm run props` 可重新生成四段动画、原速正片、半速拆解和两张图版。输出在 `renders/props/`。工坊本身不依赖网络。四种动作谱使用刚性皮片与预排操签，支持同类道具替换。具体签位和幕后分工仍需实物验证。

## 奶影学剑 · 九签版

打开[离线工坊](index.html)，在顶栏点「奶影学剑」。奶影拔剑，奶花架棍。再挑一下，剑倒是站稳了。全剧 15.6 秒，保留花园戏台、两副 1.2.1 影偶和原版捧腹动作。

1. 点「架棍」和「操签检查」。两根金色主签、四根青色手签、朱红剑尾甲签、紫色护手乙签和一根橙色棍签合计九根。
2. 点「挑剑」停在 F181，筛选「只看剑签」，再走一帧看张掌。甲乙两签始终扣在原孔。点「飞转」看双签错层，点「落定」看柄动尖停。
3. 上方菜单可切换固定签、活动签和双签。三段试签均覆盖 F166–261，支持同帧切换、逐帧、慢放和导出干净的动态 SVG。工坊可断网使用。

[九签演出与复查](props/README.md)　·　[持具皮片与操签 SVG 规范](props/FORMAT.md)　·　[青锋剑](props/jian.svg)　·　[盘云棍](props/staff.svg)

本版用刚片约束和预排操签完成武打，活动签另用移动支点摆动模型，无第三方物理引擎。双签分工与实物操控尚待试演。运行 `npm run sword` 可重建正片、签头拆解、新旧对照和检查动画。

## 三式试签 · 独立验证样板

运行 `npm run rig-lab`，打开 `renders/rig-lab/index.html`。在同一个松手帧切换固定签、活动签与双签，观察剑尖路径和首触位置。可改变操签节拍、按常速校准尾签、偏移第二根签。运行 `npm run rig-film` 可重建原速演出和操签拆解。详见[机构、假设及复验步骤](lab/README.md)。原八签版演出保留作参照。

## 花园戏台样板

打开 [index.html](index.html)，点「布景」，即可从七层里挑一件景物拖动。勾选「空台」和「道具签」，看一只彩蝶怎样从梅梢飞起。勾选「骨眼与签头」，可单步查看签头如何跟随蝶身。把西侧牡丹拖到脚前，再把花栏拖到同处，可以看出影偶前后的遮挡关系。

[幕景与操签规范](stage/FORMAT.md)　·　[花园分层原件](stage/garden/1.0.svg)　·　[双签练习样板](stage/template.svg)　·　[角色规范](characters/FORMAT.md)

![花园戏台与奶影](stage/previews/naiying-garden.jpg)

花园支持七层布景。其余五景沿用程序绘制。奶影、奶花各自保留 v1.2.1。

### 重建样板演示

安装下文列出的 Node.js 依赖和 Chromium，准备 FFmpeg 及 Noto CJK 字体。传入旧版离线工坊可重做同帧对照。图集、演示视频和可独立播放的两个 SVG 均写入 `renders/garden/`。

```sh
npm run showcase
npm test
node tools/garden-review.cjs ./old-index.html
node tools/garden-demo.cjs | ffmpeg -f image2pipe -framerate 30 -vcodec mjpeg -i - -pix_fmt yuv420p -c:v libx264 -crf 15 -movflags +faststart renders/garden/garden-demo.mp4
```

## 笑满影窗 · 六折双人展演

一张影窗，两副影偶，六幅幕景。打开离线 HTML，给奶影和奶花排一段皮影戏，再导出能循环播放的 SVG。

**[历史工坊 v1.2.1](https://github.com/ZYist/naiying/raw/767138dfec376729ac4fb3fa7d7a5e902b81e969/naiying-studio-v1.2.1.zip)**　·　[发行说明](https://github.com/ZYist/naiying/releases/tag/studio/v1.2.1)　·　[30 式动作图谱](actions.jpg)　·　[角色 SVG 规范](characters/FORMAT.md)　·　[MIT 许可](LICENSE)

[![《笑满影窗》双人皮影戏。左边的奶影和右边的奶花一起捧腹大笑。](showcase.svg)](showcase.svg)

**《笑满影窗》**　奶影刚笑弯了腰，奶花又仰起了头。两人好不容易站稳，便要比一比谁的台步更稳，谁的跟头翻得更好。

[播放 v1.3.0 展演](showcase.svg)　·　[历史 MP4 · v1.2.1](https://github.com/ZYist/naiying/raw/767138dfec376729ac4fb3fa7d7a5e902b81e969/naiying-showcase-v1.2.1.mp4)　·　[六景图录](stage/gallery.jpg)　·　[动作谱与参考](ACTIONS.md)

全片 53.6 秒，六折戏里穿插了全部 30 个动作，静音循环。页面只显示首帧时，可以在浏览器中单独打开 SVG，或播放 MP4。

## 一笑之间

v1.2.1 重排了 5.4 秒的[捧腹大笑](https://github.com/ZYist/naiying/raw/767138dfec376729ac4fb3fa7d7a5e902b81e969/naiying-laugh-duo-v1.2.1.gif)。两手先分开，跟着笑声往上一提。等笑弯了腰，指尖才在肚皮下方碰到一起。抬头睁眼，刚缓过一口气，又笑起来了。

![奶影与奶花捧腹大笑的四个瞬间。第 22 帧仰笑，第 69 帧提手，第 89 帧扣腹，第 106 帧睁眼回气。](laugh.jpg)

### 打开工坊试一试

1. 解压下载包，用新版 Chrome 或 Edge 打开 `index.html`。角色、幕景和播放器都在文件里，可断网使用。
2. 默认播放「捧腹大笑」。按「看定格」停在第 22 帧，换成奶花，仍会停在同一帧。调到 0.25 倍速，看两手如何扣腹、仰笑后怎样弯腰、屈膝和回弹。
3. 选「身段」后点「身段连播」，比较四种台步。按「导出动态 SVG」可保存一个动作或整组连播。
4. 顶部「双人展演」播放预先编排的两条动作轨道。可以跳折、暂停或保存整出戏的 SVG。返回工坊时会保留单人编辑进度。

## 30 个动作

| 分组 | 动作 | 连播 |
| --- | --- | ---: |
| 笑场 | 捧腹大笑、捂嘴偷笑、拍手叫好、点头、吓一跳、笑翻在地 | 19.0 秒 |
| 基础 | 眨眼、挥手、下蹲、走路、转身、跳跃、摔倒、抱拳、说话 | 25.1 秒 |
| 通用 | 待机、奔跑、后闪、出拳、踢腿、受击 | 14.4 秒 |
| 身段 | 文生徐步、花旦掐腰、老生登场、武生疾步、风摆柳、扭身亮相、提脚回身、双袖抖、翻跟头 | 33.3 秒 |

[双人同步对照](https://raw.githubusercontent.com/ZYist/naiying/348f4e430cd4be3754487410e5e03c628fcdee7e/compare.mp4)在花园戏台演示笑场、通用、身段三组共 21 个动作，时长 66.7 秒。「全部连播」含 30 个动作，时长 91.8 秒。说话只演示下颌、眨眼与手势。

想自己排戏，先看[动作谱](ACTIONS.md)。里面有这 21 个动作的定格帧、重拍和收势，以及三家像素素材库和冀东等地皮影表演资料的出处。各组的时间由工坊按每秒 30 帧编排。

<details>
<summary>展开全部 30 式定格图，查看每个动作的帧号</summary>

![笑场、基础、通用与身段共 30 式](actions.jpg)

</details>

## 六折节目单

| 起点 | 折目 | 幕景 | 奶影 | 奶花 |
| ---: | --- | --- | --- | --- |
| 0.0 秒 | 捧腹开场 | [花园戏台](stage/backdrops/garden.svg) | 仰头大笑 | 错开半拍弯腰再笑 |
| 4.9 秒 | 各有步法 | [云山古寺](stage/backdrops/temple.svg) | 文生徐步、风摆柳 | 花旦掐腰、武生疾步、眨眼 |
| 13.9 秒 | 书斋逗趣 | [书斋灯火](stage/backdrops/study.svg) | 老生登场、说话 | 双袖抖、捂嘴偷笑、点头、眨眼 |
| 23.9 秒 | 荷畔翻身 | [荷塘月色](stage/backdrops/pond.svg) | 走路、跳跃、翻跟头 | 奔跑、下蹲、提脚回身、吓一跳 |
| 34.1 秒 | 关前过招 | [边关落日](stage/backdrops/pass.svg) | 扭身亮相、出拳、踢腿、转身 | 待机、后闪、受击、摔倒 |
| 44.3 秒 | 笑翻谢幕 | [素绢影窗](stage/backdrops/silk.svg) | 拍手叫好、挥手、抱拳 | 挥手、笑翻在地、抱拳 |

<details>
<summary>查看双人动作定格和骨架说明</summary>

![捧腹、笑翻、奔跑、踢腿、风摆柳与翻跟头](comparison.jpg)

胸片、腰片和腹片绕固定铆点旋转，通过遮挡交代屈身和起伏。捧腹时，七张头片轮流扣在颈根，远臂分成两段，两只掌片绕腕点转动。膝盖真实弯折，肢段长度保持不变。转身时整副影偶翻面。三根操纵杆分别连接颈根和双腕，杆尾根据过去十帧的转角回摆。

在「舞台与拆解」中打开「显示骨骼」和「三签连接点」，用「−1 帧」与「+1 帧」查看动作。也可以关闭「杆尾惯性」对照。导出整副影偶前，请关闭「拆解部件」。

</details>


## 导入和保存

| 想做什么 | 工坊里的操作 |
| --- | --- |
| 画一个新角色 | [下载青衣样板](characters/template.svg)，按[角色规范](characters/FORMAT.md)保留部件 ID 和铆点，更新名称、ID 和版本后点「导入角色」。 |
| 编辑幕景 | 「导入幕景」载入[七层花园](stage/garden/1.0.svg)，修改后点「保存幕景」。 |
| 替换道具 | 「持具小戏」内导入[茶盏样板](props/template.svg)。保存工坊会包含新增皮片。 |
| 用自己的背景 | 点「导入背景」。支持 20 MB 以内的 PNG、JPEG、WebP、静态 SVG。图片居中裁切为 848 × 551 的影窗比例，并以双倍分辨率内嵌为 PNG。 |
| 保存可继续编辑的项目 | 点「保存工坊」，新 HTML 会带上素材、所选角色、幕景、动作、速度与姿态偏移。原文件不会自动改写。再次打开从动作开头播放。 |
| 只取一件素材 | 「保存角色 SVG」保留可导入的原始角色。「保存背景」导出空舞台。「保存定格」截取当前姿态。 |
| 分享会动的片段 | 用「导出动态 SVG」保存当前动作或连播。展演窗口中的「保存展演 SVG」导出完整的六折双人戏。 |

## 角色版本与指令

| 角色 | 独立角色包 | 角色原件 | 版本记录 |
| --- | --- | --- | --- |
| 奶影 · 黄身白肚，黑掌黑足 | [奶影 v1.2.1](https://github.com/ZYist/naiying/raw/767138dfec376729ac4fb3fa7d7a5e902b81e969/naiying-v1.2.1.zip) | [导入用 SVG](characters/naiying/1.2.1.svg) | [奶影更新记录](characters/naiying/CHANGELOG.md) |
| 奶花 · 镂花腹片，石绿护腕，红飘带 | [奶花 v1.2.1](https://github.com/ZYist/naiying/raw/767138dfec376729ac4fb3fa7d7a5e902b81e969/naihua-v1.2.1.zip) | [导入用 SVG](characters/naihua/1.2.1.svg) | [奶花更新记录](characters/naihua/CHANGELOG.md) |

工坊、奶影和奶花分别维护版本。每个角色包都含一份可导入的角色原件和一段可播放的捧腹大笑 SVG。两位角色的 v1.1 和 v1.2 原件仍在各自目录里，可与新版同时载入。

将这段指令粘贴到「动作指令 · JSON」，点击「载入指令」，即可让奶花在古寺前以半速捧腹大笑。

```json
{
  "actor": "naihua@1.2.1",
  "action": "捧腹大笑",
  "scene": "temple",
  "land": true,
  "speed": 0.5,
  "offsets": [0, 0, 0, 0, 0, 0, 0]
}
```

`actor` 按 ID 和版本选角，旧指令可按 `skin` 匹配。七项偏移依次是闭眼、抬臂、下蹲、前倾、头部、远臂和腹片转角。幕景编号为 `garden`、`temple`、`pond`、`study`、`pass`、`silk`。自定义素材需已载入当前工坊。

## 从源码构建

[如何提交改动](CONTRIBUTING.md) · [各类资产的登记位置](ASSETS.md)。`npm run check:assets` 会验证清单、内嵌资产、版本与文档链接。`npm run release` 验证并生成本地发行文件，输出在 `dist/`。需要 Git、zip 和 unzip，命令不会推送或发布。

使用下载包无需开发环境。修改源码后，`npm run build` 用 Node.js 生成独立的 `index.html`。修改展演时，编辑 [workshop/showcase.js](workshop/showcase.js) 中的节目单，运行以下命令重新生成首页动画并检查播放。

```sh
npm ci
npx playwright install chromium
npm run showcase
npm test
```

可通过 `CHROME` 指定本地 Chromium。角色原件位于 `characters/<id>/<version>.svg`，内置版本由[目录清单](characters/catalog.json)决定。生成单独角色包时，安装命令行工具 `zip`，运行 `node tools/pack-roles.cjs naiying` 或 `node tools/pack-roles.cjs naihua`。省略角色 ID 会按清单逐个打包，文件保存在 `renders/` 下。

共享幕景在 `stage/`，刚性骨架在 [rig.js](tools/rig.js) 和 [legs.js](tools/legs.js)。

<details>
<summary>重新生成图录、并排视频和展演视频</summary>

以下命令使用 Bash、FFmpeg 和 Noto Serif CJK 字体。

```sh
node tools/gallery.cjs
node tools/atlas.cjs
bash tools/make.sh naiying garden
bash tools/make.sh naihua garden
bash tools/compare.sh garden
node tools/showcase-video.cjs | ffmpeg -f image2pipe -framerate 30 -vcodec mjpeg -i - -pix_fmt yuv420p -c:v libx264 -crf 17 -movflags +faststart renders/showcase.mp4
```

</details>

## 参考与致谢

影窗与摆台参考中国文化研究院[《皮影戏是如何运作？》](https://chiculture.org.hk/sc/china-five-thousand-years/1826)，场景参考[《人民日报》刊载的博物馆供图](http://sc.people.com.cn/n2/2023/0126/c345167-40278371.html)。造型参考[奶小蛙桌宠](https://github.com/runnerww/naiwa-4skins)，工艺参考[华州皮影制作技艺](https://i.ifeng.com/c/8COVZ3vQxvY)和[Denison Museum 影偶构造资料](https://denison.edu/places/museum/exhibitions/133086)。

## MIT 许可

Copyright © 2026 ZYist · [MIT License](LICENSE)

工坊软件和随附文档采用 MIT 许可证。使用、修改和分发时请保留版权及许可声明。软件按原样提供，不附带任何担保。本项目为非官方二次创作，第三方角色与素材的权利归各自权利人所有。
