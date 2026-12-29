# 奶影戏 · Naiying

一个可以离线使用的 SVG 皮影动画工坊。用同一组眨眼、挥手和下蹲，比较两种造型和表演节奏。每段 6.4 秒，30 fps，静音。

| 奶影·本色 · v0.7.2 | 奶影·花影 · v0.6.2 |
| --- | --- |
| ![本色](styles/bense/wave.jpg) | ![花影](styles/huaying/wave.jpg) |
| 主版。黄身白肚、黑手黑脚，三签定长，加入亮相、回摆和灯影变化。 | 民俗备选。红绿袖饰、轮辐关节和雪花镂空，保留初版戏台及表演节奏。 |
| [视频](styles/bense/demo.mp4) · [SVG](styles/bense/all.svg) · [源码](styles/bense) | [视频](styles/huaying/demo.mp4) · [SVG](styles/huaying/all.svg) · [源码](styles/huaying) |

[并排观看两版](compare.mp4) · [三签连接图](styles/bense/anchors.jpg)

## 打开工坊

下载项目并解压，用 Chromium 打开根目录的 `index.html`，点选造型。拖动时间轴暂停，开启骨骼或拆解部件，微调后点击「导出动态 SVG」。关闭拆解再导出完整角色。SVG 使用 SMIL，部分静态查看器只显示一帧。

在「动作指令」中可直接载入下列内容。两套造型沿用同一个角色标识，方便复用指令。

```json
{"skin":"原版奶蛙","action":"挥手","speed":0.5,"offsets":[0,0,0,0,-3,5,0]}
```

动作可选眨眼、挥手、下蹲、连播。速度可选 1、0.5、0.25。七项偏移依次控制闭眼、抬臂、下蹲、前倾、头部、远臂和腹片转角（度）。旧指令的第七项原本控制伸缩，沿用时会按角度解释。

## 从源码构建

每种造型独立保留舞台 `paper.js`、影偶 `figure.js`、动作 `pose.js` 和界面模板 `base.html`。共用的构建、测试和渲染脚本位于 `tools/`。改动源文件后在仓库根目录运行以下命令。

```sh
npm run build
npm ci
npx playwright install chromium
npm test
node tools/pins.cjs styles/huaying/all.svg styles/bense/all.svg
```

仅重建网页需要 Node.js。测试和渲染使用 Playwright，可设置 CHROME 指向本地 Chromium。以下命令还需要 Bash、FFmpeg 和 H.264 编码器。对比字幕使用 Linux 的 Noto Serif CJK 字体。

```sh
bash tools/make.sh huaying
bash tools/make.sh bense
bash tools/compare.sh
```

## 版本与素材

奶影·本色和奶影·花影分别使用 `styles/bense/VERSION` 和 `styles/huaying/VERSION`，对应 Git 标签 `bense/v0.7.2` 和 `huaying/v0.6.2`。单独迭代时只更新对应造型的版本和标签。检出标签可同时恢复当时的共享框架。

两版共用 `tools/rig.js`。胸片绕腰轴前倾，腰片遮住胸片下缘，腹片以腰片上的铆点为轴转动。肩和颈固定在胸片上。眼皮绕眼眶外的轴转入裁剪窗口，两眼保持原形。三根操纵杆均定长，杆尾伸出幕布。本色保留杆尾惯性，花影保留原有节奏。拆解视图统一缩小展示比例。

`npm test` 逐帧检查两版连播 SVG 的缩放、剪切、关节连接和脚掌位置，按 30 fps 采样。导出的 SVG 在采样点之间由播放器插值。

两版共用 `tools/legs.js`。髋、膝、踝之间的距离由两块硬片决定，脚掌固定，膝钉取两段定长骨骼的交点。手动前倾达到腿长极限时，骨盆随之下移。两版均调整了头顶、下颌、嘴线和双眼，花影保留颊部镂空和领饰。

历史标签 `v0.6` 保存花影，`v0.7` 在保留花影的基础上加入本色与双版本入口。两版均为侧身影偶，远臂为单段。主签接颈根，手签接左右腕。本色根据关节位置和转角历史模拟杆尾滞后。

造型参考[奶小蛙桌宠](https://github.com/runnerww/naiwa-4skins)，工艺参考[华州皮影制作技艺](https://i.ifeng.com/c/8COVZ3vQxvY)和[Denison Museum 影偶构造资料](https://denison.edu/places/museum/exhibitions/133086)。本项目为非官方二创，未收录原桌宠帧库、音轨或外部参考照片。第三方角色与素材权利归各自权利人所有。
