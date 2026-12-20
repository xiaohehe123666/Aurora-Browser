# DawnUI · 使用与署名

Aurora 的插件面板与设置页使用了 DawnUI 的组件（改编为 Aurora 主题变量）。

- 上游仓库：https://github.com/csuyincs-creator/dawnui
- 站点：https://dawnuix.vercel.app/
- 采用版本：main 分支（2026-12-12 提交）
- 许可：PolyForm Noncommercial License 1.0.0（个人、学习、研究、教学、非营利免费；商业用途需作者许可）

用到的组件：

| Aurora | DawnUI 组件 |
| --- | --- |
| 分段控制器（插件面板、设置页主题/缩放/背景/温度/日历） | 04-26 Gooey Tab Bar |
| 标签多选（插件面板；设置页“清除浏览数据”多选） | 05-34 Chip Select |
| 添加 / 已添加按钮 | 08-01 Follow Button |
| 启用开关（插件面板；设置页全部开关） | 08-21 Flip Knob |
| 安装进度（插件面板；设置页“立即同步”进度条） | 04-05 Tide Progress |
| 角标（通知数；设置页搜索结果计数） | 08-04 Badge |
| 搜索框弹性反馈（主界面搜索；设置页“查找设置”） | 04-02 Rubber Search |

> 设置页通过 `aurora://settings/shared/dawnui/` 同源加载本目录的 `dawn.css` / `dawn.js`。

文件：

- `dawn.css`：组件样式（配色改为 Aurora 主题变量，结构与动效曲线保持原样）
- `dawn.js`：组件行为（`window.DawnUI`）

Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)

完整许可文本见上游 `LICENSE.md`：https://github.com/csuyincs-creator/dawnui/blob/main/LICENSE.md
