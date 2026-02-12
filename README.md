# Echo - AI 文本助手 (Windows)

<div align="center">
  <img src="Echo.png" alt="Echo Logo" width="200"/>
  <p>一个优雅的 AI 文本助手，支持全局快捷键和静默模式</p>
</div>

## ✨ 特性

- 🎯 **全局快捷键**: Alt+N 随时唤起，Alt+1~5 快速应用模板
- 🔇 **静默模式**: 选中文字后自动处理，无需打开窗口
- 💬 **多会话管理**: 支持多个对话会话，轻松切换
- 🎨 **Markdown 渲染**: 完整支持 Markdown 语法和代码高亮
- 🌙 **系统托盘**: 常驻托盘，关闭窗口不退出程序
- ⚡ **流式响应**: 实时显示 AI 回复，体验流畅

## 📦 安装

### 方式一：安装版（推荐）
1. 下载 `Echo-Setup.exe`
2. 双击安装
3. 从开始菜单启动

### 方式二：便携版
1. 下载 `Echo-Portable.zip`
2. 解压到任意目录
3. 双击 `Echo.exe` 运行

## 🔑 配置

首次使用需要配置 API Key：

1. 启动 Echo
2. 点击设置按钮（右上角齿轮图标）
3. 在底部输入你的通义千问 API Key
4. 点击保存

**获取 API Key**: [阿里云通义千问](https://dashscope.aliyuncs.com/)

## 🎮 使用

### 快捷键
- `Alt+N`: 显示/隐藏主窗口
- `Alt+W`: 编辑模式（复制选中文字并打开窗口）
- `Alt+Q`: 问答模式（直接打开窗口）
- `Alt+1~5`: 应用提示词模板（需开启静默模式）

### 静默模式
1. 在设置中开启"Silent Mode"
2. 选中任意文字
3. 按 `Alt+1~5` 应用模板
4. AI 会自动处理并替换选中文字

### 提示词模板
- Alt+1: 翻译成中文
- Alt+2: 翻译成英文
- Alt+3: 润色文本
- Alt+4: 修正语法
- Alt+5: 总结内容

## 🛠️ 开发

### 环境要求
- Node.js 20+
- Rust 1.70+
- Windows 10/11

### 构建

```bash
# 安装依赖
npm install

# 开发模式
npm run tauri dev

# 构建发布版
npm run tauri build
```

### 项目结构
```
tauri-ai-assistant/
├── src/                    # React 前端代码
│   ├── components/         # UI 组件
│   ├── store.ts           # Zustand 状态管理
│   └── eventListeners.ts  # 事件监听
├── src-tauri/             # Rust 后端代码
│   ├── src/
│   │   ├── commands.rs    # Tauri 命令
│   │   └── services/      # 服务模块
│   └── icons/             # 应用图标
└── public/                # 静态资源
```

## 📝 版本

**v0.1.0** - Windows 版本
- 初始发布
- 支持通义千问 API
- 全局快捷键和静默模式
- 系统托盘集成

## 📄 许可

MIT License

## 🙏 致谢

- [Tauri](https://tauri.app/) - 跨平台桌面应用框架
- [React](https://react.dev/) - UI 框架
- [阿里云通义千问](https://tongyi.aliyun.com/) - AI 服务

---

<div align="center">
  Made with ❤️ by Tylor
</div>
