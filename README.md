# 肛门紧：帝国崛起

《肛门紧：帝国崛起》（GangMenJin: Empire Rising）是一款三阵营即时战略游戏。出兵、建造据点、争夺领土，在扩张的同时守住己方核心。网页版支持鼠标和触屏，Windows 版提供独立的战场、状态栏与放置栏窗口。

## 试玩与下载

- **在线试玩：** GitHub Pages 启用后，可打开[游戏](https://gangmenjin.github.io/EmpireRising/game)，也可从[项目网站](https://gangmenjin.github.io/EmpireRising)查看操作说明。
- **本地网页：** 用浏览器打开 `docs/game.html` 即可游玩，无需安装 Python。
- **Windows 桌面版：** [下载源码运行包](https://github.com/GangMenJin/EmpireRising/raw/refs/heads/main/docs/downloads/empire-rising-windows.zip)，完整解压后双击 `desktop\run_desktop.bat`。需要 Python 3.10 或更新版本，并已加入 `PATH`；首次启动会联网安装 PySide6。

也可以在项目根目录通过终端启动桌面版：

```powershell
python -m pip install -r desktop/requirements.txt
python desktop/desktop_app.py
```

桌面版在硬件支持时默认使用 GPU 加速。可加 `--software` 使用软件渲染，或加 `--enable-gpu` 尝试绕过 Chromium 的 GPU 兼容性黑名单。如果启动时渲染失败，仅当次运行回退到软件渲染。

## 操作说明

鼠标悬停可查看单位、建筑和核心；拖动可平移视野，滚轮或双指可缩放。按 `P` 暂停或继续，`Esc` 会优先取消当前建筑放置。完整操作说明可在开始页和暂停页展开。

桌面版进入战场后会关闭开始窗口，返回阵营选择时再打开。状态栏和放置栏随战场最小化或还原，只有开始窗口会显示滚动条。

## 项目结构

| 路径 | 内容 |
| --- | --- |
| `docs/` | GitHub Pages 站点、在线试玩和 Windows 下载包 |
| `docs/game.html`、`docs/play/` | 浏览器版与桌面版共用的游戏页面及资源 |
| `desktop/` | Windows 启动器、PySide6 窗口程序和打包脚本 |
| `mobile/` | 预留给原生移动端；当前可在手机浏览器中使用触屏游玩 |
| `tools/` | 回归测试与维护脚本 |

## 发布到 GitHub Pages

更新运行文件、本 README 或许可文件后，重新生成 Windows 源码包，并将压缩包与源码一并提交：

```powershell
python desktop/build_download.py
```

在仓库的 **Settings > Pages** 中，将来源设为 **Deploy from a branch**，选择 `main` 分支与 `/docs` 目录后保存。试玩地址以 `/game` 结尾，不需要 `.html` 或尾斜杠；站点首页的尾斜杠由 GitHub Pages 自动处理。

## 回归测试

```powershell
python -m pip install -r desktop/requirements.txt
python tools/qt-test-shake.py
python tools/qt-test-shake.py --software
python -m pip install playwright
python -m playwright install chromium
python tools/test-pointer-input.py
python tools/test-pages.py
```

## 许可证

版权所有 (C) 2026 Empire Rising 贡献者。本项目采用 Apache 许可证 2.0 版（`Apache-2.0`），不提供任何担保。详见 [LICENSE](LICENSE)。第三方依赖仍按各自的许可证发布，详见 [第三方许可声明](THIRD_PARTY_NOTICES.md)。
