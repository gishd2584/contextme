# ContextMe

一个 Chrome 浏览器扩展，帮助你在不同 AI 助手之间保持统一的个人上下文。在 ChatGPT 里介绍过自己的研究方向？打开 Claude 或 Gemini 时无需重复——ContextMe 会在对话开始时自动注入你的背景信息。

## 功能

- **一键注入**：点击扩展图标，将你的个人上下文发送到当前 AI 对话的输入框
- **自动注入**：开启后，每次打开新对话页面时自动注入（无需手动操作）
- **浮动按钮**：AI 聊天页面右下角常驻注入按钮，随时可用
- **多 Profile**：创建多个上下文档案（如"科研模式"、"工作模式"），随时切换
- **跨设备同步**：数据存储在 `chrome.storage.sync`，登录同一 Chrome 账号即可同步

## 支持平台

| AI 助手 | 地址 |
|---|---|
| Claude | claude.ai |
| ChatGPT | chat.openai.com / chatgpt.com |
| Gemini | gemini.google.com |
| Perplexity | perplexity.ai |
| Microsoft Copilot | copilot.microsoft.com |

## 注入内容示例

```
[Context about me — please keep this in mind throughout our conversation]
Name: 张三
Role: 博士研究生
Research/Field: 遥感图像语义分割，深度学习
Background: 就读于某大学，研究方向为高分辨率遥感影像的语义理解
Additional context: 偏好技术深度，主要使用 Python 和 PyTorch
```

## 本地开发

**环境要求：** Node.js 18+，Chrome 浏览器

```bash
# 安装依赖
npm install

# 开发模式（文件变更时自动重新构建）
npm run dev

# 生产构建
npm run build

# TypeScript 类型检查
npm run lint
```

**在 Chrome 中加载扩展：**

1. 运行 `npm run build`，生成 `dist/` 目录
2. 打开 `chrome://extensions`
3. 开启右上角「开发者模式」
4. 点击「加载已解压的扩展程序」，选择项目的 `dist/` 目录

## 项目结构

```
src/
├── shared/
│   ├── types.ts            # 数据类型定义
│   ├── storage.ts          # chrome.storage 封装
│   └── context-builder.ts  # 根据 Profile 生成注入文本
├── popup/                  # 扩展弹窗（点击图标显示）
├── options/                # 完整设置页（Profile 管理）
├── content/
│   ├── index.ts            # 内容脚本入口，处理自动注入逻辑
│   ├── adapters.ts         # 各平台的输入框定位与注入实现
│   └── ui.ts               # Shadow DOM 浮动按钮
└── background.ts           # Service Worker
```

## Tech Stack

- Chrome Extension Manifest V3
- React 18 + TypeScript
- Vite + `vite-plugin-web-extension`
- Tailwind CSS
