# 成语抽签器 · Chengyu Drawer

[![Windows 10/11](https://img.shields.io/badge/Windows-10%2F11-0078D6?logo=windows&logoColor=white)](https://www.microsoft.com/windows)
[![Electron](https://img.shields.io/badge/Electron-45-2F3241?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.1.0-orange.svg)](package.json)
[![Idioms](https://img.shields.io/badge/idioms-273-brightgreen.svg)](#题库数据-data)

**成语抽签器（Chengyu Drawer）是一款面向成语积累与言语备考的免费开源 Windows 桌面应用。它随机抽取成语，同步展示拼音、释义、例句、侧重点辨析与感情色彩，并支持语音朗读、收藏、打卡与分类筛选，适合日常打卡、课堂小游戏与碎片化学习。**

**Chengyu Drawer is a free, open-source Chinese idiom (chengyu) random-draw desktop app for Windows 10/11. It draws an idiom at random and shows pinyin, definition, example sentence, exam-focused nuance and sentiment, with offline text-to-speech, favorites, daily check-in and category filters — built for daily practice, classroom games and speech-exam preparation.**

[下载 Windows 安装包](https://github.com/lin-ally/chengyu-drawer/releases) · [中文指南](README.zh-CN.md) · [从源码构建](#从源码构建-build-from-source) · [常见问题](#常见问题-faq)

---

## 这是什么？ / What is Chengyu Drawer?

成语抽签器把「抽签」的随机性与「成语学习」的系统性结合起来：点击抽签或按空格键，签筒动画会随机抽出一条成语，随后完整展示这条成语的**读音、释义、例句、出处、近义词、反义词**，以及专为言语理解与选词填空准备的**侧重点辨析**和**感情色彩**。所有数据都内置在本地，完全离线可用。

Unlike generic flashcard tools, Chengyu Drawer focuses on the details that matter in Chinese speech exams (言语理解/选词填空): every idiom carries an **exam-focused nuance note (侧重点)** and an explicit **sentiment label (褒义/贬义/中性)**, so learners can distinguish confusable pairs rather than just memorize definitions.

## 为什么要做这个？ / Why this project?

- **备考刚需**：言语理解与选词填空考察的不只是"认识"成语，而是近义辨析、感情色彩和语境匹配。本工具把这些信息放到同一张卡片上。
- **轻量无依赖**：打包后是单个 Windows 安装包，无需 Python、Node.js 或网络，双击即用。
- **数据可维护**：题库以纯文本存储，改一行就能增删成语，脚本自动去重、校验并重建 JSON。
- **隐私友好**：收藏、打卡、历史记录全部保存在本机，不上传任何数据。

## 如何安装使用？ / How do I install and use it?

1. 打开本仓库的 [Releases](https://github.com/lin-ally/chengyu-drawer/releases) 页面，下载 `ChengyuDrawer-1.1.0-x64-setup.exe`。
2. 双击安装包，按提示完成安装（可选择安装目录、创建桌面与开始菜单快捷方式）。
3. 桌面/开始菜单出现「成语抽签器」，双击启动。
4. 点击「抽签」或按**空格键**抽取成语；按 **L** 朗读、按 **F** 收藏。

> **不需要任何运行环境**：安装包内置 Electron 与全部题库，支持 Windows 10 及以上 64 位系统。
>
> 未签名的个人开发应用首次运行时，Windows 可能提示"未知发布者"，选择"仍要运行"即可。

也可以使用免安装便携版：下载并解压 `win-unpacked`，直接运行 `成语抽签器.exe`，无需安装。

## 有哪些功能？ / Features

| 功能 Feature | 说明 Description |
| --- | --- |
| 随机抽签 Random draw | 签筒动画 + 音效，点击或按空格键抽取 |
| 完整信息 Full details | 拼音、释义、例句、出处、近义词、反义词同屏展示 |
| 侧重点辨析 Exam nuance | 每条附语义侧重、近义辨析与易错点，专备考题 |
| 感情色彩 Sentiment | 褒义 / 贬义 / 中性彩色徽章，可按色彩单独筛选 |
| 语音朗读 Text-to-speech | 调用 Windows 内置中文语音，离线朗读成语与释义 |
| 分类筛选 Category filter | 16 类主题（高频易混、寓言故事、历史典故等），可与感情色彩组合 |
| 收藏 Favorites | ☆ 或 F 键收藏，集中复习 |
| 每日打卡 Daily check-in | 日历热力图、连续打卡天数、每日计数与记录导出 |
| 抽取历史 History | 保留最近 200 次抽取，可一键重载 |

### 感情色彩分布 / Sentiment distribution

| 感情色彩 Sentiment | 数量 Count |
| --- | --- |
| 褒义 Positive | 144 |
| 中性 Neutral | 66 |
| 贬义 Negative | 63 |

### 快捷键 / Keyboard shortcuts

| 按键 Key | 功能 Action |
| --- | --- |
| `空格 Space` | 抽签 Draw a random idiom |
| `L` | 朗读当前成语 Speak the idiom |
| `F` | 收藏 / 取消收藏 Toggle favorite |

## 侧重点与感情色彩 / Nuance & Sentiment（备考亮点）

这是本项目区别于普通成语词典的核心能力。以「画蛇添足」为例：

- **释义**：比喻做了多余的事，反而不恰当。
- **感情色彩**：贬义。
- **侧重点**：侧重"多此一举、弄巧成拙"，常与褒义的「画龙点睛」对举辨析。

再如「不约而同」与「不谋而合」：前者重在**行动一致**（没约定却同时做了），后者重在**意见一致**（没商量却想法相同）——这类易混点在题库中都有专门标注。

## 常见问题 / FAQ

**成语抽签器可以离线使用吗？数据保存在哪里？**
可以。题库、界面与朗读全部内置在本地，无需联网。收藏、打卡与历史记录保存在应用的用户数据目录，不会上传到任何服务器。

**支持哪些 Windows 版本？支持 32 位系统吗？**
支持 Windows 10 及以上 64 位（x64）系统。由于 Electron 45 官方不再提供 32 位预编译包，当前仅发布 x64 安装包；绝大多数 Windows 10+ 设备均为 64 位。

**朗读需要联网或额外安装语音包吗？**
不需要。朗读调用 Windows 系统自带的中文语音（SAPI），离线可用。若系统中未安装中文语音包，可在「设置 → 时间和语言 → 语音」中添加。

**可以自己增删成语或修改侧重点吗？**
可以。题库源文件是 `src/data/idioms_*.txt`，每行一条、用 `|` 分隔字段；侧重点在 `idioms_focus.txt`。编辑后运行 `python src/data/build_data.py` 即可自动去重、校验并重建 `idioms.json`。

**感情色彩筛选和分类筛选能一起用吗？**
可以。两者是组合筛选：先选分类、再选感情色彩，抽签范围即为交集；若交集为空，应用会自动回退到当前感情色彩的全体成语，保证始终可抽。

**适合课堂或备考使用吗？**
适合。它面向成语积累、言语理解与选词填空备考，也支持课堂小游戏：随机抽签增加趣味性，侧重点与感情色彩帮助辨析，朗读功能可用于听记练习。

## 题库数据 / Data

内置 **273 条**高频成语，每条包含 10 个字段：成语、拼音、侧重点、释义、例句、出处、近义词、反义词、分类标签、感情色彩。

数据文件与源文件：

- `src/data/idioms.json` — 应用直接读取的生成结果
- `src/data/idioms_a.txt` ~ `idioms_e.txt` — 成语主体（每行一条，`|` 分隔）
- `src/data/idioms_focus.txt` — 侧重点标注（`成语|侧重点`）
- `src/data/build_data.py` — 构建脚本（去重、校验、合并、统计）

修改任一 txt 源文件后重建：

```bash
python src/data/build_data.py
```

## 从源码构建 / Build from source

需要 Windows x64、Node.js 22+ 与 npm。首次构建需联网下载依赖与打包工具。

```bash
git clone https://github.com/lin-ally/chengyu-drawer.git
cd chengyu-drawer
npm install
npm start
```

开发调试运行 `npm start`；打包 Windows 安装包：

```bash
# 若 Electron 二进制下载失败，使用国内镜像
# Windows CMD:
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
node node_modules/electron/install.js

set ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
npm run dist:x64
```

打包结果位于 `release/`。图标由 `build/gen_icon.py` 生成（需 Pillow）。

## 项目结构 / Project structure

```
.
├── src/
│   ├── main.js            # 主进程：窗口、数据读取、语音朗读、文件保存
│   ├── preload.js         # 预加载：安全暴露 IPC 接口
│   ├── index.html         # 界面结构
│   ├── styles.css         # 中国风宣纸样式
│   ├── app.js             # 交互逻辑：抽签、打卡、收藏、筛选、历史
│   └── data/
│       ├── idioms.json    # 应用读取的成语数据
│       ├── idioms_*.txt   # 数据源文件
│       ├── idioms_focus.txt # 侧重点数据源
│       └── build_data.py  # 数据构建脚本
├── build/
│   ├── gen_icon.py        # 图标生成脚本
│   ├── icon.ico
│   └── icon.png
├── package.json           # 项目与打包配置
├── LICENSE                # MIT 许可证
└── README.md / README.zh-CN.md
```

## 技术栈 / Tech stack

Electron · Node.js · HTML · CSS · JavaScript · Python（数据处理）· electron-builder（NSIS 打包）

## 贡献 / Contributing

欢迎补充成语、修正释义或改进界面：Fork 本仓库 → 新建分支 → 提交修改 → 发起 Pull Request。提交数据改动时请同步更新对应的 txt 源文件并重新生成 `idioms.json`。

## 许可证与致谢 / License & credits

本项目采用 [MIT 许可证](LICENSE)。界面图标由 `build/gen_icon.py` 生成。感谢所有为成语规范化与言语备考资料整理付出努力的教育工作者。

If you find this project useful, please give it a ⭐ — it helps others discover it.
