# 奶影工坊 v1.1

用一个离线 HTML 排演皮影戏。挑一副影偶，换一幅幕景，再把动作导出成能在浏览器里循环播放的 SVG。

**[下载工坊与素材包](https://github.com/ZYist/naiying/raw/downloads/naiying-studio-v1.1.zip)**　·　[正式发布页](https://github.com/ZYist/naiying/releases/tag/studio/v1.1)　·　[角色 SVG 规范](characters/FORMAT.md)　·　[MIT 许可](LICENSE)

[![《影窗六折》自动循环展演。左侧奶影，右侧奶花，从花园相迎到拱手谢幕。](showcase.svg)](https://raw.githubusercontent.com/ZYist/naiying/main/showcase.svg)

**《影窗六折》**　左边是奶影，右边是奶花。两人花园相迎，结伴过山，到了城关却有一位脚下一滑。看看是谁先站稳，又是谁先作揖。

[单独播放 SVG](https://raw.githubusercontent.com/ZYist/naiying/main/showcase.svg)　·　[观看同版 MP4](https://github.com/ZYist/naiying/raw/downloads/naiying-showcase-v1.1.mp4)　·　[六套幕景一览](stage/gallery.jpg)

全片 24.2 秒，静音循环。若当前页面只显示首帧，可在浏览器中单独打开 SVG，或播放 MP4。

## 先看戏，再动手

1. **打开工坊。** 解压下载包，用新版 Chrome 或 Edge 打开 `index.html`。角色、场景和播放器都在文件里，可断网使用。
2. **看双人展演。** 点击顶部「双人展演」，可直接跳到任意一折、暂停或保存整出戏的 SVG。返回工坊时会保留原有的角色、幕景和编辑进度。
3. **排一个动作。** 试试「奶花」＋「云山古寺」＋「抱拳」。暂停在两手相合处，再换成奶影，就能在同一帧对照两套造型。点「导出动态 SVG」保存表演。

双人展演使用预先编排的两条动作轨道。日常编辑区一次操纵一副影偶，可单独播放一个动作，也可连播六个新动作或全部九个动作。

## 六折节目单

| 起点 | 折目 | 幕景 | 奶影 | 奶花 |
| ---: | --- | --- | --- | --- |
| 0.0 秒 | 花园相迎 | [花园戏台](stage/backdrops/garden.svg) | 挥手、眨眼 | 抱拳回礼 |
| 3.0 秒 | 山路相逢 | [云山古寺](stage/backdrops/temple.svg) | 先迈步 | 随后动身 |
| 8.2 秒 | 荷畔试跳 | [荷塘月色](stage/backdrops/pond.svg) | 起跳、眨眼 | 下蹲、跟跳 |
| 11.6 秒 | 关前失足 | [边关落日](stage/backdrops/pass.svg) | 提身转面 | 滑倒、回弹、起身 |
| 15.6 秒 | 灯下问答 | [书斋灯火](stage/backdrops/study.svg) | 先开口 | 眨眼、接话 |
| 20.6 秒 | 拱手谢幕 | [素绢影窗](stage/backdrops/silk.svg) | 抱拳俯身 | 稍后回礼 |

**想看动作细节？** [六个新动作同步对比](compare.mp4)用同一幅花园幕景，让两个角色同时走路、转身、跳跃、摔倒、抱拳、说话。片长 18.7 秒。加上眨眼、挥手和下蹲，工坊里的「全部连播」共 25.1 秒。说话只演示下颌、眨眼与手势，没有配音。

<details>
<summary>展开查看两套影偶的动作定格与骨架说明</summary>

![奶影与奶花的六组动作定格](comparison.jpg)

胸片、腰片和腹片以固定铆点相接。下蹲时膝盖弯折，皮片互相遮挡，各段长度保持不变。转身时整副影偶翻面。三根操纵杆分别连接颈根和双腕，杆尾根据过去十帧的转角回摆。

在「舞台与拆解」中打开「显示骨骼」和「三签连接点」，用「−1 帧」与「+1 帧」查看动作。也可以关闭「杆尾惯性」对照。导出整副影偶前，请关闭「拆解部件」。

</details>

## 导入和保存

| 想做什么 | 工坊里的操作 |
| --- | --- |
| 画一个新角色 | [下载青衣样板](characters/template.svg)，按[角色规范](characters/FORMAT.md)保留部件 ID 和铆点，更新名称、ID 和版本后点「导入角色」。 |
| 用自己的背景 | 点「导入背景」。支持 20 MB 以内的 PNG、JPEG、WebP、静态 SVG。图片居中裁切为 848 × 551 的影窗比例，并以双倍分辨率内嵌为 PNG。 |
| 保存可继续编辑的项目 | 点「保存工坊」，新 HTML 会带上素材、所选角色、幕景、动作、速度与姿态偏移。原文件不会自动改写。再次打开从动作开头播放。 |
| 只取一件素材 | 「保存角色 SVG」保留可导入的原始角色。「保存背景」导出空舞台。「保存定格」截取当前姿态。 |
| 分享会动的片段 | 用「导出动态 SVG」保存当前动作或连播。展演窗口中的「保存展演 SVG」导出完整的六折双人戏。 |

## 角色版本与指令

[奶影 v1.1](characters/naiying/1.1.svg) 保留黄身白肚和亮相时的停顿。[奶花 v1.1](characters/naihua/1.1.svg) 带有镂花腹片、石绿护腕和飘带。工坊、角色资产和骨架规范分别管理版本。同一个角色的多个版本可同时导入。

将这段指令粘贴到「动作指令 · JSON」，点击「载入指令」，即可让奶花在古寺前以半速抱拳。

```json
{
  "actor": "naihua@1.1",
  "action": "抱拳",
  "scene": "temple",
  "land": true,
  "speed": 0.5,
  "offsets": [0, 0, 0, 0, 0, 0, 0]
}
```

`actor` 按 ID 和版本选角，旧指令可按 `skin` 匹配。七项偏移依次是闭眼、抬臂、下蹲、前倾、头部、远臂和腹片转角。幕景编号为 `garden`、`temple`、`pond`、`study`、`pass`、`silk`。自定义素材需已载入当前工坊。

## 从源码构建

使用下载包无需开发环境。修改源码后，`npm run build` 用 Node.js 生成独立的 `index.html`。修改展演时，编辑 [workshop/showcase.js](workshop/showcase.js) 中的节目单，运行以下命令重新生成首页动画并检查播放。

```sh
npm ci
npx playwright install chromium
npm run showcase
npm test
```

可通过 `CHROME` 指定本地 Chromium。角色原件位于 `characters/<id>/<version>.svg`，内置版本由[目录清单](characters/catalog.json)决定。共享幕景在 `stage/`，刚性骨架在 [rig.js](tools/rig.js) 和 [legs.js](tools/legs.js)。

<details>
<summary>重新生成图录、并排视频和展演视频</summary>

以下命令使用 Bash、FFmpeg 和 Noto Serif CJK 字体。

```sh
node tools/gallery.cjs
bash tools/make.sh naiying garden
bash tools/make.sh naihua garden
bash tools/compare.sh garden
node tools/showcase-video.cjs | ffmpeg -f image2pipe -framerate 30 -vcodec mjpeg -i - -pix_fmt yuv420p -c:v libx264 -crf 17 -movflags +faststart showcase.mp4
```

</details>

## 参考与致谢

影窗与摆台参考中国文化研究院[《皮影戏是如何运作？》](https://chiculture.org.hk/sc/china-five-thousand-years/1826)，场景参考[《人民日报》刊载的博物馆供图](http://sc.people.com.cn/n2/2023/0126/c345167-40278371.html)。造型参考[奶小蛙桌宠](https://github.com/runnerww/naiwa-4skins)，工艺参考[华州皮影制作技艺](https://i.ifeng.com/c/8COVZ3vQxvY)和[Denison Museum 影偶构造资料](https://denison.edu/places/museum/exhibitions/133086)。

## MIT 许可

Copyright © 2026 ZYist · [MIT License](LICENSE)

工坊软件和随附文档采用 MIT 许可证。使用、修改和分发时请保留版权及许可声明。软件按原样提供，不附带任何担保。本项目为非官方二次创作，第三方角色与素材的权利归各自权利人所有。
