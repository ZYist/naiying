# 奶影工坊 v1.3.0 · 布景、持具与表情包

给奶影一把折扇，给奶花一盏茶。也可以让两位拿起剑和棍，看看剑脱手以后，谁还在牵着它。

**[下载离线工坊](https://github.com/ZYist/naiying/releases/download/studio/v1.3.0/naiying-studio-v1.3.0.zip)**　·　[单文件 HTML](https://github.com/ZYist/naiying/releases/download/studio/v1.3.0/index.html)　·　[资产图录](https://github.com/ZYist/naiying/releases/download/studio/v1.3.0/catalog.html)　·　[版本记录](CHANGELOG.md)

奶影工坊是《奶影戏》的 SVG 皮影动画工具。解压后用 Chrome 或 Edge 打开 `index.html` 即可排戏。角色、场景、播放器和 GIF 编码器都在文件里，无需安装、登录或联网。

[![《奶影学剑》九签正片。奶影拔剑、奶花架棍，剑翻过半空，直插台口。](examples/sword.svg)](examples/sword.svg)

**《奶影学剑》 · 15.6 秒**　演出由两副影偶、六根角色签、两根剑签和一根棍签完成。页面若只显示首帧，可在浏览器中打开 [SVG 原片](https://raw.githubusercontent.com/ZYist/naiying/refs/tags/studio/v1.3.0/examples/sword.svg)，或在工坊点「奶影学剑」。

## 这一版更新了什么

- **七层花园**　点「布景」，拖动牡丹和花栏，让角色从花丛后走过。开「空台」「道具签」，追踪梅梢飞起的彩蝶。
- **持具小戏**　切换折扇、茶盏、长枪和绣球。更换领演会保留当前帧，用「握位特写」看五种掌片如何遮住道具。
- **九签学剑**　停在「挑剑」，打开「操签检查」，从 F181 走到 F182。手掌张开后，剑尾和护手仍各有一签。还可同帧比较固定签、活动签和双签。
- **SVG 转 GIF**　当前动作可直接做成透明表情。三个演出窗口也能截取片段，添加文字后导出循环 GIF。
- **离线图录**　打开 `catalog.html`，按类别、名称或 ID 找到原件。共 22 份 SVG，含旧版角色、空台图和三份创作样板。

## 四件小戏

每段 4.8 秒。点图可查看单独的动态 SVG。

| 拈扇开屏 · 看扇骨绕同一颗铆钉展开 | 端茶轻啜 · 杯足落案后才撤掌 |
| :---: | :---: |
| [![奶影在花园开扇](examples/fan.svg)](examples/fan.svg) | [![奶花在书斋饮茶](examples/tea.svg)](examples/tea.svg) |
| **架枪出锋 · 双手沿枪杆保持固定间距** | **飞球传喜 · 球签从左掌送到右掌** |
| [![奶影在关前出枪](examples/spear.svg)](examples/spear.svg) | [![奶影和奶花在荷塘传球](examples/ball.svg)](examples/ball.svg) |

<details>
<summary>拆开看一把折扇怎样用两根签控制</summary>

![折扇的角色三签和扇根、末骨两根道具签](examples/fan-rods.svg)

扇根夹在掌底和前指之间。甲签扣住定骨，乙签拨动末骨。选「隐去前指」「只留掌底」可看清遮挡顺序。修改[折扇原件](props/fan.svg)后换一个 ID，从「持具小戏」重新导入。当前支持同类道具替换，新增握法或全新动作还需编写动作谱。

[持具与九签逐帧说明](props/README.md) · [三种装签方式及实物依据](lab/README.md) · [道具规范](props/FORMAT.md)

</details>

## 用捧腹大笑做一张表情包

| 工坊实录 | 在浏览器中操作 |
| :---: | --- |
| ![笑不活了，透明背景的奶影捧腹大笑](examples/laugh.gif) | ① 默认打开「捧腹大笑」，点顶部「SVG 转 GIF」。<br>② 选「透明角色」，拖动时间轴看取景，输入「笑不活了」。<br>③ 选 320 像素、每秒 15 帧，保留完整 5.4 秒。<br>④ 点「生成 GIF」，看完循环预览和大小，再点「下载 GIF」。 |

- **直接用自己的文件**　点「导入动态 SVG」。支持工坊导出的独立 SVG，以及部分用 `animate`、`animateTransform` 制作的线性或逐帧动画。文件上限 12 MB。不支持脚本、外链、CSS 动画或任意 SVG 特效。
- **裁一段戏**　选原比例或方形画面，设置起点和时长，单次最多 8 秒。长边可选 240、320、480 像素，帧率可选 10、15、20。文件过大时先缩短片段或降低帧率。
- **去掉幕景和签**　「透明角色」适用于保留工坊单人图层的动作。GIF 只区分透明和不透明，细边和半透明灯影会有取舍。导出不会改写 SVG 或工程。

## 现有功能

两副影偶独立维护，奶影为原色，奶花为民俗雕花，当前均为 v1.2.1。六景中花园支持七层、23 件景物编辑，云山古寺、书斋灯火、荷塘月色、边关落日和素绢影窗沿用程序绘景。

- **排戏**　30 个动作，分组或全部连播。暂停、单帧、定格、半速与四分之一速，支持七项姿态微调和 JSON 指令。
- **检查**　查看骨骼、三签连接点、杆尾惯性、灯影和拆件。皮片绕骨眼旋转，换头、换掌靠替换和遮挡。动作与道具主要按动作谱编排，操签机构仍需实物试演。
- **改画**　导入角色、分层幕景和同类持具 SVG。静态背景另支持 PNG、JPEG、WebP 和 SVG。
- **保存**　「保存工坊」将素材与排戏设置打包为可继续编辑的 HTML。定格与动态 SVG 适合分享，GIF 适合聊天。

### 《笑满影窗》 · 六景双人展演

[![奶影和奶花在六幅幕景中轮演 30 式动作](showcase.svg)](showcase.svg)

[53.6 秒循环展演 SVG](showcase.svg)　·　[30 式动作图谱](actions.jpg)　·　[捧腹大笑四帧](laugh.jpg)　·　[53 秒平台横竖版和字幕](https://github.com/ZYist/naiying/releases/tag/film/v2)

<details>
<summary>展开动作分组与六折节目单</summary>

### 30 个动作

| 分组 | 动作 | 连播 |
| --- | --- | ---: |
| 笑场 | 捧腹大笑、捂嘴偷笑、拍手叫好、点头、吓一跳、笑翻在地 | 19.0 秒 |
| 基础 | 眨眼、挥手、下蹲、走路、转身、跳跃、摔倒、抱拳、说话 | 25.1 秒 |
| 通用 | 待机、奔跑、后闪、出拳、踢腿、受击 | 14.4 秒 |
| 身段 | 文生徐步、花旦掐腰、老生登场、武生疾步、风摆柳、扭身亮相、提脚回身、双袖抖、翻跟头 | 33.3 秒 |

[双人同步对照](https://raw.githubusercontent.com/ZYist/naiying/348f4e430cd4be3754487410e5e03c628fcdee7e/compare.mp4)在花园戏台演示笑场、通用、身段三组共 21 个动作，时长 66.7 秒。「全部连播」含 30 个动作，时长 91.8 秒。说话只演示下颌、眨眼与手势。

想自己排戏，先看[动作谱](ACTIONS.md)。里面有这 21 个动作的定格帧、重拍和收势，以及三家像素素材库和冀东等地皮影表演资料的出处。各组的时间由工坊按每秒 30 帧编排。

### 六折节目单

| 起点 | 折目 | 幕景 | 奶影 | 奶花 |
| ---: | --- | --- | --- | --- |
| 0.0 秒 | 捧腹开场 | [花园戏台](stage/backdrops/garden.svg) | 仰头大笑 | 错开半拍弯腰再笑 |
| 4.9 秒 | 各有步法 | [云山古寺](stage/backdrops/temple.svg) | 文生徐步、风摆柳 | 花旦掐腰、武生疾步、眨眼 |
| 13.9 秒 | 书斋逗趣 | [书斋灯火](stage/backdrops/study.svg) | 老生登场、说话 | 双袖抖、捂嘴偷笑、点头、眨眼 |
| 23.9 秒 | 荷畔翻身 | [荷塘月色](stage/backdrops/pond.svg) | 走路、跳跃、翻跟头 | 奔跑、下蹲、提脚回身、吓一跳 |
| 34.1 秒 | 关前过招 | [边关落日](stage/backdrops/pass.svg) | 扭身亮相、出拳、踢腿、转身 | 待机、后闪、受击、摔倒 |
| 44.3 秒 | 笑翻谢幕 | [素绢影窗](stage/backdrops/silk.svg) | 拍手叫好、挥手、抱拳 | 挥手、笑翻在地、抱拳 |

</details>

<details>
<summary>查看导入、保存、角色版本和 JSON 指令</summary>

### 导入和保存

| 想做什么 | 工坊里的操作 |
| --- | --- |
| 画一个新角色 | [下载青衣样板](characters/template.svg)，按[角色规范](characters/FORMAT.md)保留部件 ID 和铆点，更新名称、ID 和版本后点「导入角色」。 |
| 编辑幕景 | 「导入幕景」载入[七层花园](stage/garden/1.0.svg)，修改后点「保存幕景」。 |
| 替换道具 | 「持具小戏」内导入[茶盏样板](props/template.svg)。保存工坊会包含新增皮片。 |
| 用自己的背景 | 点「导入背景」。支持 20 MB 以内的 PNG、JPEG、WebP、静态 SVG。图片居中裁切为 848 × 551 的影窗比例，并以双倍分辨率内嵌为 PNG。 |
| 保存可继续编辑的项目 | 点「保存工坊」，新 HTML 会带上素材、所选角色、幕景、动作、速度与姿态偏移。原文件不会自动改写。再次打开从动作开头播放。 |
| 只取一件素材 | 「保存角色 SVG」保留可导入的原始角色。「保存背景」导出空舞台。「保存定格」截取当前姿态。 |
| 分享会动的片段 | 用「导出动态 SVG」保存当前动作或连播。展演窗口中的「保存展演 SVG」导出完整的六折双人戏。 |

### 角色版本与指令

| 角色 | 独立角色包 | 角色原件 | 版本记录 |
| --- | --- | --- | --- |
| 奶影 · 黄身白肚，黑掌黑足 | [奶影 v1.2.1](https://github.com/ZYist/naiying/releases/download/studio/v1.2.1/naiying-v1.2.1.zip) | [导入用 SVG](characters/naiying/1.2.1.svg) | [奶影更新记录](characters/naiying/CHANGELOG.md) |
| 奶花 · 镂花腹片，石绿护腕，红飘带 | [奶花 v1.2.1](https://github.com/ZYist/naiying/releases/download/studio/v1.2.1/naihua-v1.2.1.zip) | [导入用 SVG](characters/naihua/1.2.1.svg) | [奶花更新记录](characters/naihua/CHANGELOG.md) |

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

</details>

## 下载与创作

| 发行文件 | 内容 |
| --- | --- |
| [离线工坊](https://github.com/ZYist/naiying/releases/download/studio/v1.3.0/naiying-studio-v1.3.0.zip) | 解压即用，附独立资产图录 |
| [SVG 素材包](https://github.com/ZYist/naiying/releases/download/studio/v1.3.0/naiying-assets-v1.3.0.zip) | 22 份原件与样板，附角色、幕景和道具的清单与规范 |
| [开发工程](https://github.com/ZYist/naiying/releases/download/studio/v1.3.0/naiying-project-v1.3.0.zip) | 源码、图录、演示、试签页和检验报告，不含依赖、Git 历史与旧版视频 |
| [SHA256SUMS](https://github.com/ZYist/naiying/releases/download/studio/v1.3.0/SHA256SUMS) | 校验三个 ZIP 和两份 HTML |

[资产索引](ASSETS.md) · [角色规范](characters/FORMAT.md) · [幕景规范](stage/FORMAT.md) · [道具规范](props/FORMAT.md) · [贡献指南](CONTRIBUTING.md) · [历次发行](https://github.com/ZYist/naiying/releases)

<details>
<summary>从源码构建、运行检查和重建演示</summary>

开发推荐 Node.js 22 或 24。已有 Chromium 可设置 `CHROME`，跳过浏览器安装。

```sh
npm ci
npx playwright install chromium
npm run build
npm test
```

- `npm run examples` 重建文中的四件小戏、折扇操签、九签正片和表情包。双人展演使用 `npm run showcase`。
- `npm run rig-lab` 生成独立试签页。打开 `renders/rig-lab/index.html`，调整节拍和校准参数，比较剑尖首触位置。
- `npm run catalog` 重建离线图录。`npm run release` 完成回归、试签、图录及本地打包，输出到 `dist/`。需要 Git、zip 和 unzip，不会推送到 GitHub。
- `node tools/pack-roles.cjs` 按清单逐个打包角色，可在命令后追加角色 ID。结果在 `renders/`。
- `npm run props`、`npm run sword`、`npm run rig-film` 重建视频和逐帧图版。需要 FFmpeg、Noto CJK 字体和 POSIX shell。

重建花园对比时，传入旧版工坊文件。输出在 `renders/garden/`。

```sh
node tools/garden-review.cjs ./old-index.html
node tools/garden-demo.cjs | ffmpeg -f image2pipe -framerate 30 -vcodec mjpeg -i - -pix_fmt yuv420p -c:v libx264 -crf 15 -movflags +faststart renders/garden/garden-demo.mp4
```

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
