# 奶影工坊 v1.1

[工坊单文件](index.html) · [六动作并排视频](compare.mp4) · [角色 SVG 规范](characters/FORMAT.md) · [青衣样板](characters/template.svg)

将 `index.html` 下载到本地，用新版 Chrome 或 Edge 打开。角色、幕景、动作和播放器均内嵌在文件里。无需服务器、安装依赖或联网。GitHub 源码页只显示代码，需下载文件后打开。

![奶影和奶花的六个新动作](comparison.jpg)

## 使用

- **选角色**　内置[奶影 v1.1](characters/naiying/1.1.svg)和[奶花 v1.1](characters/naihua/1.1.svg)。两套造型在同一舞台切换，保留动作、进度、背景和调节值。
- **选幕景**　默认花园戏台。另有云山古寺、荷塘月色、书斋灯火、边关落日、素绢影窗。[六景图录](stage/gallery.jpg)。
- **选动作**　支持单独循环、新动作连播、全部连播。可以暂停、逐帧看铆点、拆解皮片、关闭操纵杆或单独关闭杆尾惯性。
- **导入素材**　角色用 `naiying-1` 骨架 SVG。背景支持 PNG、JPEG、WebP、静态 SVG，限 20 MB，居中裁切填满 848 × 551 的影窗，以 2 倍分辨率内嵌为 PNG。接近 1.54∶1 的图裁切较少。导入的 SVG 背景会栅格化，角色仍为矢量。
- **保存工坊**　把导入库、所选角色、动作、背景、速度和姿态偏移打包到一个新 HTML。关闭前请保存，下次打开新文件。原文件不会自动改写。时间轴从所选动作开头播放，调试开关不随项目保存。
- **导出动态 SVG**　导出当前动作或连播，独立运行。SVG 使用 SMIL，静态查看器可能只显示一帧。也能保存角色、定格或无角色的背景。导出完整角色前关闭「拆解部件」。

## 动作表

视频为 30 fps、静音，左侧奶影，右侧奶花。「新动作连播」共 18.7 秒，「全部连播」在前面加上眨眼、挥手和下蹲，共 25.1 秒。

| 新动作 | 视频起点 | 表演设计 |
| --- | ---: | --- |
| 走路 | 0.0 s | 左右脚轮换支撑，摆臂往返 |
| 转身 | 4.8 s | 蓄力、提身翻面、反向亮相、转回 |
| 跳跃 | 7.4 s | 蹲蓄、腾空收腿、落地回弹 |
| 摔倒 | 9.6 s | 脚滑后仰、着地回弹、停顿起身 |
| 抱拳 | 12.9 s | 远手换拳片，近掌相合，俯身行礼 |
| 说话 | 15.7 s | 下颌开合，停顿、眨眼和手势，无配音 |

所有皮片保持固定尺寸。转身以平面影偶在抬起时直接翻面表现，方向切换采用离散帧。三根签分别连接颈根及双腕，杆尾取过去 10 帧的角度变化。导出采用 30 fps 离散姿态，避免播放器在方向翻转时将影偶插值压扁。

## 角色版本和指令

工坊版本、角色版本和骨架格式独立。角色按 `characters/<id>/<version>.svg` 存放，[目录清单](characters/catalog.json)决定哪些版本内置。增加默认角色时保留旧版 SVG、更新清单、重新构建。可在浏览器内直接导入其他版本。

```json
{"actor":"naihua@1.1","skin":"奶花","action":"抱拳","scene":"temple","land":true,"speed":1,"offsets":[0,0,0,0,0,0,0]}
```

动作指令优先按 `actor` 精确选版，旧版指令没有该字段时按 `skin` 匹配。自定义素材需在当前工坊内可用。七项偏移依次是闭眼、抬臂、下蹲、前倾、头部、远臂、腹片转角。场景编号依次为 `garden`、`temple`、`pond`、`study`、`pass`、`silk`。

## 开发与验证

```sh
npm run build
npm ci
npx playwright install chromium
npm test
node tools/gallery.cjs
bash tools/make.sh naiying garden
bash tools/make.sh naihua garden
bash tools/compare.sh garden
```

构建只用 Node.js。自动化测试可用 `CHROME` 指定 Chromium，视频渲染需要 Bash、FFmpeg 和 Noto Serif CJK 字体。单角色演示保存在 `renders/<id>-<version>-<scene>/`。测试检查角色导入、版本冲突、本地背景、保存后重新载入、SVG 导出、三签连接和各关节的逐帧偏差。

`workshop/` 存放界面、导入逻辑、动作和播放器，`stage/` 存放共享影窗，`tools/rig.js`、`tools/legs.js` 负责刚性骨架。原独立戏台可从历史标签 `naiying/v1.0`、`naihua/v1.0` 获取。

## 参考资料

影窗参考中国文化研究院[《皮影戏是如何运作？》](https://chiculture.org.hk/sc/china-five-thousand-years/1826)，衬景参考[《人民日报》刊载的博物馆供图](http://sc.people.com.cn/n2/2023/0126/c345167-40278371.html)。角色参考[奶小蛙桌宠](https://github.com/runnerww/naiwa-4skins)，工艺参考[华州皮影制作技艺](https://i.ifeng.com/c/8COVZ3vQxvY)和[Denison Museum 影偶构造资料](https://denison.edu/places/museum/exhibitions/133086)。本项目为非官方二创，第三方角色和素材权利归各自权利人所有。
