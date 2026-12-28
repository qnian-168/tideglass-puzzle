# 潮汐折光 · Tideglass

一座灯塔、六片暗礁和一条会分岔的光路。转动银镜，在步数用尽前让本关的金色信标**同时亮起**。最后一关只有五次转镜机会。

![左侧是终关五步通关后的桌面视图，右侧是第三步后只亮一座信标的窄屏视图](evidence/replay.png)

## 直接试玩

下载并解压工程，用近期桌面版 Edge 或 Chrome 打开 [reference/index.html](reference/index.html)。单独取走这个 HTML 也能离线玩。请在本机打开文件，仓库页面只显示源码。

- 点银镜或轻触镜片。带同色虚线圈的镜子一起转，只耗一步。紫色棱晶将光分到左右两侧。信标会吸收光束。
- 也可以按 Tab 聚焦棋盘，首次按方向键选中一面镜子，再用方向键逐格移动。回车或空格旋转，Z 撤销，R 重置，H 查看提示。
- 点击数字可以直接选关并重新开始。试试第六关的「夜航挑战」，只有此刻被光照到的镜子能转动。切换模式会重开当前关卡。两套通关标记分别保留至刷新页面。

## 开发题与验收

| 用途 | 文件 |
| --- | --- |
| 给解题者 | [开发委托与判据](brief/REQUEST.md) 和 [起始工程](starter/README.md) |
| 给验收者 | [独立参考实现](reference/)、[Agent 试玩步骤与评分](qa/PLAYTEST.md) |
| 重放与核对 | [规则测试](reference/check.cjs)、[浏览器测试](qa/browser.cjs)、[运行原始记录](evidence/tests.log) |
| 过程与权利 | [设计修改记录](evidence/DEVELOPMENT.md)、[来源与授权](SOURCES.md) |

单独出题时只需给出 `brief/` 和 `starter/`。其余目录包含参考实现、解法及验证数据。

### 复跑

在工程根目录使用 Node.js 24。均使用内置模块，不需要安装依赖。

```sh
node starter/build.cjs --check
node reference/check.cjs
node qa/browser.cjs
```

第一条核对起始单文件与源码是否同步。第二条核对参考单文件、固定操作、最短路径和全朝向的光路。第三条使用本机 Chrome 或 Edge 的无头模式，只在 `127.0.0.1` 临时开放三个测试页面。它需要允许启动子进程和写入临时测试目录。若未自动识别浏览器，把环境变量 `BROWSER_BIN` 设为可执行文件的绝对路径。加 `--capture` 会更新 `evidence/replay.png`。测试失败时进程以非零码退出。桌面与窄屏测试都在浏览器视口中执行。

修改源码后用 `node reference/build.cjs` 或 `node starter/build.cjs` 重建对应的 `index.html`。两个目录互不读取。游戏本身不需要 Node、服务器、网络连接或账号。
