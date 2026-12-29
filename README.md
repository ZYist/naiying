# 奶影戏 · SVG 皮影工坊

两副影偶，共用六套影窗。下载项目，解压后打开 `index.html`，先选景，再点「进入戏台」。角色页也可以单独保存，在支持 SVG SMIL 的浏览器中离线运行。演示依次为眨眼、挥手、下蹲，全长 6.4 秒，30 fps，静音。

[奶影 v1.0 发布页](https://github.com/ZYist/naiying/releases/tag/naiying%2Fv1.0)　·　[奶花 v1.0 发布页](https://github.com/ZYist/naiying/releases/tag/naihua%2Fv1.0)　·　[同台演示](compare.mp4)　·　[六景图录](stage/gallery.jpg)

![六种幕景，两个角色均可自由选用](stage/gallery.jpg)

| 角色 | 表演特点 | 演示与源码 |
| --- | --- | --- |
| 奶影 v1.0 | 黄身白肚，亮相有停顿，杆尾有回摆 | [视频](styles/naiying/demo.mp4) · [SVG](styles/naiying/all.svg) · [三签](styles/naiying/anchors.jpg) · [源码](styles/naiying) |
| 奶花 v1.0 | 红袖和石绿护腕，镂花腹片，动作连贯 | [视频](styles/naihua/demo.mp4) · [SVG](styles/naihua/all.svg) · [源码](styles/naihua) |

## 幕景与导出

默认使用花园戏台。首页选景同时更新两幅预览。进入戏台后可点缩略图切换，保留动作、进度和姿态。点「保存背景 SVG」可单独取出当前影窗。关闭「衬景」保留框架和绢幕。导出完整表演前关闭「拆解部件」。

| 幕景 | 指令编号 | 布景 |
| --- | --- | --- |
| [花园戏台](stage/backdrops/garden.svg) | `garden` | 梅枝、双灯、镂栏和飞檐小亭 |
| [云山古寺](stage/backdrops/temple.svg) | `temple` | 层峦、松石、雁阵和古塔 |
| [荷塘月色](stage/backdrops/pond.svg) | `pond` | 垂柳、荷叶、石桥与月影 |
| [书斋灯火](stage/backdrops/study.svg) | `study` | 红帷、烛台、书案和花窗 |
| [边关落日](stage/backdrops/pass.svg) | `pass` | 城楼、旌旗和暮色群山 |
| [素绢影窗](stage/backdrops/silk.svg) | `silk` | 只留透光绢幕和雕花窗框 |

「动作指令」支持下列 JSON。可将 `skin` 改成当前戏台对应的角色名。旧指令的 `原版奶蛙` 仍可用于两版。省略 `scene` 会回到花园戏台。也可用 `index.html?scene=pond` 打开角色页。

```json
{"skin":"奶影","action":"挥手","scene":"pond","land":true,"speed":0.5,"offsets":[0,0,0,0,-3,5,0]}
```

动作可选眨眼、挥手、下蹲、连播。速度可选 1、0.5、0.25。七项偏移依次控制闭眼、抬臂、下蹲、前倾、头部、远臂和腹片转角（度）。静态查看器可能只显示一帧，建议用 Chromium 播放。

## 构建与验证

`stage/paper.js` 定义幕景目录、配色、影窗和灯光，`stage/scenes.js` 绘制衬景。角色各自维护 `VERSION`、`figure.js`、`pose.js`、`base.html`。修改源码后运行 `npm run build` 重新生成首页和两个独立页面。

```sh
npm ci
npx playwright install chromium
npm run build
node tools/gallery.cjs
bash tools/make.sh naiying
bash tools/make.sh naihua
bash tools/compare.sh
npm test
node tools/pins.cjs styles/naiying/all.svg styles/naihua/all.svg
```

可用 `CHROME` 指定本地 Chromium。渲染使用 Bash、FFmpeg 和 H.264 编码器。图录和对比字幕使用 Linux Noto Serif CJK 字体。运行 `bash tools/make.sh naiying pond` 将指定场景单独渲染到 `renders/naiying/pond/`，保留角色目录里的默认成片。

`tools/rig.js` 控制定长影偶和旋转眼皮，胸片、腰片、腹片独立转动。主签接颈根，手签接左右腕。远臂为单段。`tools/legs.js` 用两段定长腿片约束膝、踝位置。测试按 30 fps 检查导出的 SVG 中各关节连接、缩放、剪切和脚掌位置。采样点之间由浏览器插值。图录脚本会逐一比较两个角色导出的六套背景。

## 版本与参考

奶影从 `bense/v0.7.2`（原本色）延续至 `naiying/v1.0`，奶花从 `huaying/v0.6.2`（原花影）延续至 `naihua/v1.0`。两者分别打标签，检出各自的标签可恢复对应的共享框架。

- 影窗和摆台参考中国文化研究院[《皮影戏是如何运作？》](https://chiculture.org.hk/sc/china-five-thousand-years/1826)。
- 花园、家居、桌椅的布景参考[《人民日报》刊载的成都博物馆和西安市明清皮影艺术博物馆供图](http://sc.people.com.cn/n2/2023/0126/c345167-40278371.html)。六套场景均为本项目绘制的 SVG，未打包馆藏照片。
- 造型参考[奶小蛙桌宠](https://github.com/runnerww/naiwa-4skins)，工艺参考[华州皮影制作技艺](https://i.ifeng.com/c/8COVZ3vQxvY)和[Denison Museum 影偶构造资料](https://denison.edu/places/museum/exhibitions/133086)。本项目为非官方二创。第三方角色与素材权利归各自权利人所有。
