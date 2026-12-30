# 参与奶影工坊

欢迎提交皮片、动作、幕景、道具、工具和文档。第一次参与可以先读[资产索引](ASSETS.md)，再从[角色](characters/FORMAT.md)、[幕景](stage/FORMAT.md)或[道具](props/FORMAT.md)规范里选一份样板。工坊使用中文界面，贡献说明用中文或英文均可。

## 一次改动怎样提交

1. 从最新的 `main` 新建短期分支，例如 `feat/props-lantern`、`fix/stage-occlusion`。一次 PR 聚焦一个能独立验收的目标。调整骨架、文件格式或默认角色前，先在 Issue 或草稿 PR 说明影响和兼容办法。
2. 修改源文件，按下表更新登记、测试和文档。把相关的原件与构建结果放在同一次提交，避免只改离线 HTML。
3. 按改动范围完成检查，使用 `git diff --cached --check` 复查暂存内容。PR 写清复现方法、运行的命令、实际结果和未测项。视觉变化附前后同帧对照。
4. 将 PR 提交到 `main`。合并后可清理已合并的临时分支。版本标签和发布附件由维护者统一管理。

### 提交标题

采用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/v1.0.0/) 的常用子集。格式为 `类型(范围): 动词开头的简短摘要`，一次只写一个主要变化。首次引入这套约定之前的历史提交保留原样。

```text
feat(props): 增加可替换的托盏掌片
fix(rig): 保持抛球交接帧的腕签连续
docs(stage): 补充七层幕景的前后遮挡示例
test(props): 检查茶盏归案后再撤掌
chore(release): 发布奶影工坊 v1.3.0
```

- 类型选 `feat`、`fix`、`docs`、`test`、`refactor`、`perf`、`build`、`ci` 或 `chore`。新增可见素材也用 `feat`。
- 范围写主要模块，例如 `studio`、`rig`、`motion`、`naiying`、`naihua`、`stage`、`props`、`lab`、`tools`、`release`。跨模块改动在正文说明关联。
- 破坏兼容性的变更在范围后加 `!`，正文以 `BREAKING CHANGE:` 写明受影响的旧文件、迁移步骤和回退办法。普通提交无需改版本号。

## 先改哪里

| 改动 | 源文件与登记 | 需要同步 |
| --- | --- | --- |
| 角色 | `characters/<id>/<版本>.svg`，默认版本登记在 [catalog.json](characters/catalog.json) | 新增版本文件，更新该角色 CHANGELOG。保留旧版及另一角色的独立版本 |
| 幕景 | 分层原件在 `stage/<id>/<版本>.svg`，登记在 [catalog.json](stage/catalog.json)。程序绘景在 `stage/scenes.js` | 更新对应记录、空台和预览。保留七层顺序、骨眼、景物及操签声明 |
| 道具 | `props/<id>.svg`，登记在 [catalog.json](props/catalog.json) | 遵循 [naiying-prop-3](props/FORMAT.md)。新增动作类型同步修改握位解析、动作谱、界面与测试。现有模板只导入已支持的动作 |
| 动作与镜头 | `workshop/motion.js`、`laugh.js`、`showcase.js`、`sword.js`、`prop-score.js` | 更新定格点、时长、[动作谱](ACTIONS.md)和受影响的演示 |
| 骨架与渲染 | `tools/rig.js`、`tools/legs.js`、`workshop/rods.js`、`workshop/weapon-motion.js` | 给出最小复现，增加回归测试，核对奶影与奶花 |
| GIF 转换 | `workshop/gif-source.js`、`gif-writer.js`、`gif.js` | 运行 `node tools/test-gif.cjs`，核对透明边缘、帧数与时长、移动端、取消生成和不支持的输入。演示变化运行 `npm run examples` |
| 界面和打包 | `workshop/base.html`、`workshop/*.js`、`tools/build.cjs` | 更新构建后的 `index.html`。断网验证导入、保存、重开与导出 |

模板和历史版本不计入内置角色或道具数量。新 ID 使用小写英文字母开头，再用小写字母、数字、短横线或下划线。具体长度、坐标与允许的 SVG 标签以相应格式规范为准。

## 皮影验收

- **刚性**。只在骨眼处旋转和移动皮片，肢段和签杆不随动作伸缩。左右翻面可整偶镜像。触不到目标时调整动作与站位。换头茬、掌片时保留原骨眼。
- **操签**。登记每根实体签的签头及幕下方向。签头贴眼，惯性只作用于自由端。独立移动的道具说明控向来源，持握、松手、落地和撤具各阶段连贯。说明哪些结构来自实物、哪些是数字假设。
- **遮挡**。检查掌底、道具、前指叠序，前后臂与桌沿的关系。正片不得混入辅助线。签数按实际在场的长签计，投影、铆钉和检查线都不另算。
- **既有动作**。保留定稿的 162 帧捧腹大笑及腹片带手颤动。骨架或换片变更要对照两角的仰笑、提手、扣腹与回气。报告用 F000 起算，图谱第 22 帧对应 F021。
- **离线与权利**。内置 HTML 可独立使用，SVG 只能引用允许的内部资源。禁止引入远程依赖、导入文件中的脚本、事件和外链。提交新素材时注明作者、来源、许可及修改范围，确认有权分发。保留 [MIT 声明](LICENSE)，第三方作品的权利单独核对。

## 运行和验证

在仓库根目录执行。开发推荐 Node.js 22 或 24。工坊使用者只需浏览器。有本机 Chromium 时可以设置 `CHROME` 指向可执行文件，跳过安装浏览器。

```sh
npm ci
npx playwright install chromium
npm run build
npm run check:assets
npm test
```

| 改动范围 | 至少验证 |
| --- | --- |
| 仅文档 | `npm run check:assets`、`git diff --check`，手动核对新增的外部链接 |
| 源码、内置资产、构建 | 上述完整检查。桌面和手机宽度各看一次，在工坊验证保存后断网重开 |
| 角色、动作、展演或默认幕景变化 | 重跑 `npm run showcase`。图谱变化运行 `node tools/atlas.cjs`，幕景预览变化运行 `node tools/gallery.cjs`，检查生成差异 |
| 操签与道具 | `npm test` 包含九签和四件小戏。共用机构变化另跑 `npm run rig-lab`。根据影响用 `npm run props` 或 `npm run sword` 出片复查 |
| Bug 修复 | 写出修复前可复现的例子，附对应测试与修复后的结果 |

视频生成需要 FFmpeg、Noto CJK 字体和 POSIX shell。打包另需 `git`、`zip` 和 `unzip`。导出定位误差的常规上限为 0.01 个影窗单位，动作专属条件见测试脚本。不能只为通过测试而放宽阈值。

视觉 PR 请附相同角色、幕景、帧号、倍率下的前后图，另附一段原速动态。持具应加操签视图，交接处给出前一帧、当帧和后一帧。无法完成某项检查时写清原因和剩余风险。

## 文件和发布约定

跟踪源文件、规范、目录清单、锁文件、`index.html`、`showcase.svg`、`examples/` 中的首页演示和文档实际引用的预览。生成物由对应工具重建。不要提交个人排戏存档、依赖目录、凭据、缓存、临时截图或新导出的大视频和 ZIP。`renders/` 和 `dist/` 供本地使用。旧版根目录 `compare.mp4` 保留兼容，重渲染输出到 `renders/`。

工坊按语义化版本管理。兼容性修复升补丁版，向后兼容的功能升次版本，不兼容的公开接口升主版本。角色独立用 `naiying/vX.Y.Z`、`naihua/vX.Y.Z`，工坊用 `studio/vX.Y.Z`。角色、幕景、道具格式版本分别由内容与接口决定，不能随工坊批量改号。

维护者发布时执行以下步骤。

1. 核对 [CHANGELOG](CHANGELOG.md) 和 [资产索引](ASSETS.md)。同步 `package.json`、锁文件及 README。可用 `npm version X.Y.Z --no-git-tag-version` 修改包版本。
2. 运行 `npm run showcase`、`node tools/atlas.cjs`，复核并提交受影响的跟踪文件。运行 `npm run release`，在 `dist/` 验证离线包、图录、SVG 素材包、工程包及校验清单。
3. 在通过验收的提交上创建带说明的版本标签。获准对外发布时将三个 ZIP、两份 HTML 和校验清单上传至对应 GitHub Release，验证下载、校验值与解压重开。既有版本附件不覆盖。
4. `main` 维护源码，临时分支用于协作。后续发行包与公开演示统一进入 Releases，平台专用剪辑另行归档。不再维护单独的下载分支。迁移时保留可恢复备份，发布后从公开地址逐件下载并比对校验值。资料见[历史发行](ASSETS.md#历史发行)。
