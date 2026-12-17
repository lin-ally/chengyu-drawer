# 成语抽签器 · Chengyu Drawer

[![Windows 10/11](https://img.shields.io/badge/Windows-10%2F11-0078D6?logo=windows&logoColor=white)](https://www.microsoft.com/windows)
[![Electron](https://img.shields.io/badge/Electron-45-2F3241?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![成语数](https://img.shields.io/badge/成语-273-brightgreen.svg)](#题库数据)

**成语抽签器是一款面向成语积累与言语备考的免费开源 Windows 桌面应用。它随机抽取成语，同步展示拼音、释义、例句、侧重点辨析与感情色彩，并支持语音朗读、收藏、打卡与分类筛选，适合日常打卡、课堂小游戏与碎片化学习。**

[English README](README.md) · [下载安装包](https://github.com/lin-ally/chengyu-drawer/releases) · [从源码构建](#从源码构建)

---

## 这是什么？

成语抽签器把「抽签」的随机性与「成语学习」的系统性结合起来：点击抽签或按空格键，签筒动画随机抽出一条成语，完整展示**读音、释义、例句、出处、近义词、反义词**，以及专为言语理解与选词填空准备的**侧重点辨析**和**感情色彩**。所有数据内置在本地，完全离线可用。

与普通成语词典不同，本项目聚焦备考真正考察的能力：近义辨析、感情色彩和语境匹配。每条成语的侧重点与感情色彩都放在同一张卡片上，帮助学习者区分易混成语，而不只是记住释义。

## 为什么要做这个？

- **备考刚需**：言语理解与选词填空考察的不只是"认识"成语，而是近义辨析、感情色彩和语境匹配。
- **轻量无依赖**：打包成单个 Windows 安装包，无需 Python、Node.js 或网络，双击即用。
- **数据可维护**：题库以纯文本存储，改一行就能增删成语，脚本自动去重、校验并重建 JSON。
- **隐私友好**：收藏、打卡、历史记录全部保存在本机，不上传任何数据。

## 如何安装使用？

1. 打开 [Releases](https://github.com/lin-ally/chengyu-drawer/releases) 页面，下载 `ChengyuDrawer-1.1.0-x64-setup.exe`。
2. 双击安装包，按提示完成安装（可选择安装目录、创建快捷方式）。
3. 桌面/开始菜单出现「成语抽签器」，双击启动。
4. 点击「抽签」或按**空格键**抽取；按 **L** 朗读、按 **F** 收藏。

> 无需任何运行环境，支持 Windows 10 及以上 64 位系统。未签名应用首次运行若提示"未知发布者"，选择"仍要运行"即可。

也可使用免安装便携版：解压 `win-unpacked`，直接运行 `成语抽签器.exe`。

## 功能一览

| 功能 | 说明 |
| --- | --- |
| 随机抽签 | 签筒动画 + 音效，点击或按空格键抽取 |
| 完整信息 | 拼音、释义、例句、出处、近义词、反义词同屏展示 |
| 侧重点辨析 | 每条附语义侧重、近义辨析与易错点，专备考题 |
| 感情色彩 | 褒义 / 贬义 / 中性彩色徽章，可按色彩单独筛选 |
| 语音朗读 | 调用 Windows 内置中文语音，离线朗读 |
| 分类筛选 | 16 类主题，可与感情色彩组合筛选 |
| 收藏 | ☆ 或 F 键收藏，集中复习 |
| 每日打卡 | 日历热力图、连续天数、每日计数与记录导出 |
| 抽取历史 | 保留最近 200 次抽取，可一键重载 |

### 感情色彩分布

| 感情色彩 | 数量 |
| --- | --- |
| 褒义 | 144 |
| 中性 | 66 |
| 贬义 | 63 |

### 快捷键

| 按键 | 功能 |
| --- | --- |
| 空格 | 抽签 |
| L | 朗读当前成语 |
| F | 收藏 / 取消收藏 |

## 侧重点与感情色彩（备考亮点）

以「画蛇添足」为例：释义为"比喻做了多余的事，反而不恰当"；感情色彩为**贬义**；侧重点为"多此一举、弄巧成拙"，常与褒义的「画龙点睛」对举辨析。

再如「不约而同」与「不谋而合」：前者重在**行动一致**（没约定却同时做了），后者重在**意见一致**（没商量却想法相同）——这类易混点在题库中都有专门标注。

## 常见问题 / FAQ

**可以离线使用吗？数据保存在哪里？**
可以。题库、界面与朗读全部内置在本地，无需联网。收藏、打卡与历史记录保存在本机用户数据目录，不上传任何服务器。

**支持哪些 Windows 版本？支持 32 位吗？**
支持 Windows 10 及以上 64 位（x64）系统。因 Electron 45 官方不再提供 32 位预编译包，当前仅发布 x64 安装包。

**朗读需要联网或装语音包吗？**
不需要。朗读调用 Windows 系统自带中文语音（SAPI），离线可用。若系统未安装中文语音，可在"设置 → 时间和语言 → 语音"中添加。

**能自己增删成语或修改侧重点吗？**
可以。源文件是 `src/data/idioms_*.txt`（每行一条，`|` 分隔），侧重点在 `idioms_focus.txt`。编辑后运行 `python src/data/build_data.py` 自动去重、校验并重建 `idioms.json`。

**感情色彩筛选和分类筛选能一起用吗？**
可以，两者是组合筛选（取交集）。若交集为空，应用会自动回退到当前感情色彩的全体成语，保证始终可抽。

**适合课堂或备考使用吗？**
适合。随机抽签增加趣味性，侧重点与感情色彩帮助辨析，朗读功能可用于听记练习。

## 题库数据

内置 **273 条**高频成语，每条含 10 个字段：成语、拼音、侧重点、释义、例句、出处、近义词、反义词、分类标签、感情色彩。

- `src/data/idioms.json` — 应用读取的生成结果
- `src/data/idioms_a.txt` ~ `idioms_e.txt` — 成语主体源文件
- `src/data/idioms_focus.txt` — 侧重点源文件
- `src/data/build_data.py` — 构建脚本

修改源文件后重建：

```bash
python src/data/build_data.py
```

## 从源码构建

需要 Windows x64、Node.js 22+ 与 npm，首次构建需联网。

```bash
git clone https://github.com/lin-ally/chengyu-drawer.git
cd chengyu-drawer
npm install
npm start
```

打包安装包：

```bash
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
node node_modules/electron/install.js
set ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
npm run dist:x64
```

打包结果在 `release/`。图标由 `build/gen_icon.py` 生成（需 Pillow）。

## 项目结构

```
src/main.js            主进程：窗口、数据、朗读、保存
src/preload.js         预加载：安全暴露 IPC 接口
src/index.html         界面结构
src/styles.css         中国风宣纸样式
src/app.js             交互逻辑：抽签、打卡、收藏、筛选、历史
src/data/              题库源文件与构建脚本
build/                 图标与生成脚本
package.json           项目与打包配置
```

## 技术栈

Electron · Node.js · HTML · CSS · JavaScript · Python（数据处理）· electron-builder（NSIS 打包）

## 许可证

本项目采用 [MIT 许可证](LICENSE)。界面图标由 `build/gen_icon.py` 生成。
