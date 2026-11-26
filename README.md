# Antigravity 汉化（Windows 版）

Google Antigravity 2.x 界面汉化工具 —— **不修改任何安装文件**，通过 CDP（Chrome DevTools
Protocol）把 MutationObserver 翻译引擎注入运行中的界面，官方更新不受影响。

> 适用于 Antigravity 2.x（已在 2.35.2 验证）。旧版 Antigravity IDE 的 Python 实现见 tag
> [`v1-legacy`](../../tree/v1-legacy)。

## 特性

- **零第三方依赖**：Node.js 22+ 自带 `fetch` / `WebSocket`，无需 `npm install`
- **官方升级免疫**：不碰安装文件，升级后直接可用
- **双击即中文**：桌面快捷方式带调试端口启动 Antigravity 并自动注入；页面重载、新窗口自动补注；
  Antigravity 退出后启动器自动结束
- **只翻界面不翻内容**：代码、终端、输入框、Markdown 会话内容保持原样；
  产品名、模型名、技能描述原样保留
- **可自助补词**：`collect.js` 采集当前界面未翻译的英文

## 要求

- Windows 10/11
- [Node.js](https://nodejs.org/) 22 或更高版本（需在 PATH 中）
- Antigravity 2.x，默认用户级安装路径 `%LOCALAPPDATA%\Programs\antigravity`

## 安装

```powershell
git clone https://github.com/zhou2030109-glitch/antigravity-hanhua-windows.git
cd antigravity-hanhua-windows
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

会在桌面生成 `Antigravity.lnk`（借用原版图标）。之后**从这个快捷方式启动** Antigravity 即为中文。

> 若 Antigravity 已通过开始菜单 / 任务栏等其他入口打开（未开启调试端口），需先彻底退出，
> 再从桌面快捷方式启动。

卸载：

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Uninstall
```

然后删除本目录即可。恢复英文：从开始菜单正常启动 Antigravity。

## 文件说明

| 文件 | 作用 |
| --- | --- |
| `launcher.js` | 以 `--remote-debugging-port=0` 启动 Antigravity，读取 `DevToolsActivePort`，向界面页面注入引擎并持续监视新页面 |
| `engine.js` | 翻译引擎：词典 + 正则规则 + MutationObserver，带禁区隔离 |
| `zh.json` | 中文词典 `{"原文": "译文"}` |
| `start.vbs` | 无窗口启动 `launcher.js`（快捷方式调用） |
| `install.ps1` | 生成 / 删除桌面快捷方式 |
| `collect.js` | 采集当前界面未翻译文案 → `untranslated.txt` |

## 补充词条

1. 从桌面快捷方式启动 Antigravity，打开想要补全的页面 / 菜单 / 对话框
2. 运行 `node collect.js`，未翻译文案追加到 `untranslated.txt`（可多次运行累积）
3. 把需要的条目以 `"原文": "译文"` 加进 `zh.json`，重启 Antigravity 生效

规则：只写完整 UI 字符串；不翻用户内容和产品名；带变量的句子加到 `engine.js` 的 `RULES`。

## 原理

Antigravity 2.x 是 Electron 应用，界面由本地 language server 通过 `https://127.0.0.1:<端口>/`
提供。带 `--remote-debugging-port` 启动时 Electron 会开放 CDP，并把实际端口写入
`%APPDATA%\Antigravity\DevToolsActivePort`。启动器据此连接界面页面，先 `Page.enable`，
再用 `Page.addScriptToEvaluateOnNewDocument` + `Runtime.evaluate` 注入引擎。

## 安全提示

调试端口只监听 `127.0.0.1`，但在 Antigravity 运行期间，本机任何程序都可以通过它控制
Antigravity。不放心时请从开始菜单正常启动（即英文界面）。

## License

MIT，见 `LICENSE`
