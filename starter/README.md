# 起始工程

先打开本目录的 `index.html`。应能看到六个选关按钮、初始盘面和光源射出的第一段光。此版刻意保留四处 TODO，转镜、提示和通关尚未实现。

保留 `maps.js` 的六关数据、`draw.js` 的绘图与事件适配、`shell.html` 的页面结构。请在 `logic.js` 实现以下接口。完成后将导出项 `starter` 改为 `false`。在本目录运行 `node build.cjs` 重建网页，再运行 `node build.cjs --check` 核对文件。Node.js 24 即可，无需依赖包。

| 接口 | 返回值及约定 |
| --- | --- |
| `slash(l,i,mask)` | 镜子当前是正斜线时为真。第 k 位表示 `l.groups[k]` 相对初始朝向是否翻转。 |
| `trace(l,mask)` | 返回 `{segments,lit,active,repeated,win}`。每条线段为 `[x1,y1,x2,y2]`，第一个格心为 (0,0)，边界延伸半格。lit 和 active 分别是受光信标和受光镜片格号组成的 Set。repeated 为截断的重复状态数，win 为通关布尔值。 |
| `turn(l,s,i,night=false)` | 状态 `s={mask,history}`。history 按时序保存每一步之前的 mask。i 可为格号、`'undo'` 或 `'reset'`。合法动作返回新状态，非法动作返回原对象。 |
| `solve(l,mask=0,night=false)` | 从给定状态到全亮的最短合法格号序列。已通关返回空数组，无法到达时返回 null。界面负责对照余量。 |

`l` 是 `unpack` 解出的关卡。`group(l,i)` 返回格号所属组，非镜子为 −1。联动组排在前面，其他镜子按行优先各自成组。输入方向顺序为东、南、西、北。可用 `node -e "console.log(require('./logic.js').levels[0])"` 查看第一关的输入结构。
