# Aurora Browser

> 把浏览，还给浏览本身。

**Aurora** 是一款为桌面而生的浏览器：Electron / Chromium 内核，界面纯色、安静、没有任何多余的东西，但真正每天会用的功能一个不少——标签随手拖着排、 Word / Excel / PPT / PDF 拖进来就能改、音乐就在旁边放。

[![Version](https://img.shields.io/badge/version-1.42.1-0060df?style=flat-square)](https://github.com/xiaohehe123666/Aurora-Browser/releases)
[![License](https://img.shields.io/badge/license-MIT-169c54?style=flat-square)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Android-0b0b0f?style=flat-square)](#下载安装)
[![Website](https://img.shields.io/badge/website-aurorab.cc.cd-4b4b56?style=flat-square)](https://aurorab.cc.cd)

![Aurora 新标签页](docs/screenshots/newtab.png)

## 特性

- **标签页拖动重排**：按住标签拖动，悬浮标签带着阴影跟手，相邻标签平滑让位；松手后以 FLIP 动画滑入新位置，顺序自动记住。横向标签栏和侧边竖排标签栏都支持，固定标签会待在固定区。
- **真实网站图标**：自动抓取网站真实图标并缓存，标签页、历史记录、书签、快捷入口统一显示。
- **文档拖进来就改**：Word（.docx）、Excel（.xlsx）、PPT（.pptx）、PDF 双击或拖进窗口直接以标签页打开，像内置了一套 WPS。改字、改表格、改幻灯片、做标注，改完直接保存原文件，全程不用跳出浏览器。
- **原生音乐播放器**：本地曲库、在线搜索、滚动歌词、播放队列；支持**网易云音乐**与**QQ 音乐**，手机扫码登录，顶栏直接显示头像和昵称，两个账号互不影响，凭证只存在本机。
- **音乐沉浸模式**：全屏高级播放器，背景随专辑封面高斯模糊，黑胶旋转、均衡条律动、歌词与播放控制一屏呈现，纯色克制无多余装饰。
- **广告净化**：自动识别页面广告并隐藏（横幅 / 信息流 / 广告联盟 iframe 等），不误伤正文；识别不到时点一下进入手动点选，点哪删哪，规则按站点记住。
- **下载管理器升级**：下载面板展示实时进度、速度与剩余时间，支持暂停、继续、取消与重试；完成后可直接打开文件或在文件夹中显示。
- **标签休眠与内存管理**：后台标签可手动休眠或按空闲时间自动休眠，释放视图与内存，点击即恢复原页面；「内存与性能」面板实时显示总内存与各标签占用，支持一键休眠其他标签或唤醒全部。
- **站点权限管理**：摄像头、麦克风、地理位置、通知、剪贴板等权限请求会弹出原生风格授权卡片，可记住或仅本次允许；设置中心集中管理各站点权限，支持修改与清除。
- **系统集成**：可设为默认浏览器、开机自启，并支持关闭窗口后最小化到系统托盘常驻，托盘菜单可快速打开窗口、新建标签页或退出。
- **标签分组与工作区**：标签可按颜色分组并显示分组圆点，主菜单可管理分组；工作区保存各自独立的标签页、活动标签与分组，切换工作区立即恢复对应现场。
- **截图 OCR 与二维码识别**：框选屏幕区域即可调用 Windows OCR 提取中英文文字并复制，或识别图片中的二维码并一键打开链接 / 复制内容。
- **地址栏联想与快捷指令**：地址栏输入即显示本地书签 / 历史与搜索引擎远程建议；输入 `>` 可使用「新建标签页、设置、历史、下载、内存、休眠、工作区、分组、深色、浅色、OCR、QR、权限、更新」等快捷指令。
- **密码库**：登录后右上角弹出保存浮层，密码用系统级加密保存在本机（明文不落盘）；再次访问同站自动填充。侧栏「密码」面板可搜索、显示、复制、删除、清空，支持「永不保存此站」。
- **网页翻译（多语言）**：地址栏文A按钮或 `Ctrl + Alt + T` 一键翻译，标题、正文、占位符、页面标题一并翻译，再点还原原文。点按钮旁小箭头或右键可打开语言浮层，支持简体中文、繁體中文、English、日本語、한국어、Français、Deutsch、Español、Русский 等 16 种目标语言；已译页面切换语言直接重译，切回用过的语言秒出缓存；源语言与目标一致时自动反向翻译。主菜单与页面操作菜单同样有「翻译语言」入口。
- **截图增强**：截取可见区域、截取整页，以及 `Ctrl + Alt + S` 框选区域截图（实时尺寸提示、Esc 取消）；图片自动保存到下载文件夹并同步写入剪贴板。
- **自动更新**：启动后静默检查 GitHub Release，有新版本时弹出更新窗口展示版本说明、下载进度，一键下载安装包并「重启并安装」；主菜单可随时手动检查更新。
- **顺手的页面缩放**：火狐式步进缩放（− / 百分比 / ＋）收进三条横杠主菜单，支持 `Ctrl + 滚轮`，50% – 220%，可按网站记住比例。
- **DawnUI 设置中心**：发丝线分隔、纯色色块、头像可以自己换、浅色 / 深色一键切换。
- **更多**：多引擎搜索、常用网站、历史记录、书签、扩展管理与扩展弹窗、多语言、隐私与安全、键盘快捷键、备份与重置。

| 音乐播放器 | 内置文档编辑 | 设置（DawnUI） |
| --- | --- | --- |
| ![音乐](docs/screenshots/music.png) | ![文档](docs/screenshots/office.png) | ![设置](docs/screenshots/settings.png) |

![网页翻译 · 多语言切换](docs/screenshots/translate.png)

## 下载安装

前往 [Releases](https://github.com/xiaohehe123666/Aurora-Browser/releases/latest) 下载：

| 平台 | 文件 | 说明 |
| --- | --- | --- |
| Windows 10 / 11 x64 | `Aurora-Browser-Setup-1.42.1.exe` | NSIS 安装包，简体中文安装向导，可自选安装目录 |
| Windows 10 / 11 x64 | `Aurora-Browser-Portable-1.42.1.exe` | 免安装便携版，双击即可运行 |
| Android | `Aurora-Browser-1.14.0-android.apk` | Android 版安装包（独立版本号） |

官网：<https://aurorab.cc.cd>

## 快速开始

需要 Node.js 18+ 与 npm。

```bash
git clone https://github.com/xiaohehe123666/Aurora-Browser.git
cd Aurora-Browser
npm install
npm start            # 开发模式运行
npm run build        # 生成免安装版：dist/Aurora Browser-win32-x64/Aurora Browser.exe
npx electron-builder --win nsis   # 生成安装包：dist/installer/Aurora-Browser-Setup-<version>.exe
```

## 项目结构

```
src/
  main.js            主进程：窗口、标签页、协议、IPC
  preload.js         网页预加载脚本
  prefs-preload.js   设置页预加载脚本
  music-main.js      音乐模块主进程（本地曲库 / 网易云 / QQ 音乐）
  extensions.js      扩展管理
  ext-popup.js       扩展弹窗
  locales.js         多语言文案
  renderer/          界面层（原生 HTML / CSS / JS，无框架）
    index.html  app.js  styles.css
    music/             音乐播放页
    office/            内置 Word / Excel / PPT 渲染与编辑
    pdf/               内置 PDF 阅读与标注
    settings/          DawnUI 设置中心
    guide/             新手指南
    map/               地图页
assets/              应用图标、文件类型图标、DawnUI 资源等
tools/               构建与界面自测脚本
electron-builder.yml NSIS 安装包配置
docs/screenshots/    界面截图
```

## 技术栈

- [Electron](https://www.electronjs.org/) 45（Chromium）· 原生 JavaScript / HTML / CSS，不使用前端框架与构建工具
- 文档编辑：内置 office / pdf 渲染器（纯前端）
- 打包：[electron-builder](https://www.electron.build/)（NSIS）与 @electron/packager

## 更新日志

| 版本 | 内容 |
| --- | --- |
| **1.42.1** | 主菜单精简：内存与性能、站点权限、密码库、笔记、日历、地图、音乐、侧边标签栏、插件与主题、使用指南、关于、检查更新等次级功能收纳进「更多」子菜单，主菜单只保留常用入口 |
| **1.42.0** | 下载管理器升级（实时速度 / 剩余时间 / 暂停 / 继续 / 取消 / 重试）；标签页休眠与内存管理（自动休眠、内存面板、一键释放）；站点权限管理与授权卡片；系统集成（默认浏览器、开机自启、关闭到托盘）；标签分组与工作区；截图 OCR 文字识别与二维码识别；地址栏远程搜索联想与 `>` 快捷指令。本版新增功能图标统一重绘为极简原生线条风格 |
| **1.41.0** | 翻译系统支持多语言切换：16 种目标语言浮层（按钮小箭头 / 右键 / 主菜单 / 页面操作菜单），已译页面直接重译，切回命中缓存，源语言与目标一致自动反向，页面标题同步翻译；翻译内核升级（语种投票识别、重试、MyMemory 长句分段兜底、LRU 缓存、零宽字符清理） |
| 1.40.0 | 密码保存与自动填充、网页翻译、截图增强（整页 / 区域 / 剪贴板）、自动更新（GitHub Release 检查 + 一键下载安装） |
| 1.39.0 | 广告净化：自动识别并隐藏广告，识别不到时手动点选元素移除，规则按站点记住 |
| 1.38.0 | 音乐沉浸模式：全屏高级播放器，专辑封面高斯模糊背景、黑胶旋转、均衡条律动 |
| 1.37.0 | 音乐登录支持 QQ 音乐扫码，网易云与 QQ 音乐双账号各自显示头像与昵称 |
| 1.36.0 | 标签页拖动重排：跟手悬浮 + 相邻让位 + FLIP 落位动画，横向 / 侧边竖排均支持 |
| 1.35.0 | 页面缩放收进三条横杠：火狐式步进缩放、Ctrl + 滚轮、按站点记忆 |
| 1.34.0 | 原生音乐播放器：本地曲库、歌词、播放队列，网易云与 QQ 音乐在线搜索播放 |
| 1.33.0 | 音乐播放器重构为 Aurora 原生风格，纯色界面，浅色 / 深色适配 |
| 1.30.0 | DawnUI 设置中心、自定义头像、Word / Excel / PPT / PDF 内置编辑与极简风文件图标 |

## 许可证

本项目基于 [MIT License](LICENSE) 开源，Copyright © 2026 堇。