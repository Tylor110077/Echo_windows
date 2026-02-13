# Echo 项目开发指南

## 📋 项目概述

**项目名称**: Echo - AI 文本助手  
**版本**: v0.1.0  
**平台**: Windows  
**仓库**: https://github.com/Tylor110077/Echo_windows.git  
**技术栈**: Tauri + React + TypeScript + Rust

## 🎯 核心功能

### 1. 全局快捷键系统
- `Alt+N`: 显示/隐藏主窗口
- `Alt+W`: 编辑模式（复制选中文字并打开窗口）
- `Alt+Q`: 问答模式（直接打开窗口）
- `Alt+1~5`: 应用提示词模板（静默模式）

**注意**: Alt+数字键可能与浏览器等软件冲突，这是已知问题，保持原设计。

### 2. 静默模式 (Silent Mode)
- 用户选中文字后按 Alt+1~5
- 自动复制、处理、替换文字
- 无需打开窗口，后台完成
- 内置 5 个提示词模板：翻译中文、翻译英文、润色、修正语法、总结

### 3. 系统托盘集成
- 程序启动后常驻系统托盘
- 左键点击：显示/隐藏窗口
- 右键菜单：显示主窗口、退出 Echo
- 点击窗口关闭按钮(X)：隐藏到托盘而非退出
- 托盘图标使用 Echo.ico

### 4. 多会话管理
- 支持创建多个对话会话
- 每个会话独立保存历史记录
- 可以随时切换和删除会话
- 会话数据存储在 localStorage

### 5. UI 设计特色
- **绿色主题**: 统一使用 #2e4a29, #5a9449, #a8c9a0 等绿色系
- **动画效果**: 
  - Header 的声波可视化动画
  - "Ready Echo" 文字光晕闪动（2秒周期）
  - 各种 hover 效果和过渡动画
- **Markdown 渲染**: 支持完整 Markdown 语法和代码高亮
- **响应式设计**: 适配不同窗口尺寸

## 🏗️ 项目架构

### 前端结构 (React + TypeScript)
```
src/
├── components/
│   ├── Header.tsx           # 顶部栏（Logo、状态指示）
│   ├── SessionTabs.tsx      # 会话标签栏
│   ├── ResponseArea.tsx     # 消息显示区域
│   ├── InputArea.tsx        # 用户输入区域
│   ├── SettingsPanel.tsx    # 设置面板
│   ├── ModelSelector.tsx    # 模型选择器
│   └── MarkdownRenderer.tsx # Markdown 渲染器
├── store.ts                 # Zustand 状态管理
├── eventListeners.ts        # 事件监听（快捷键、静默模式）
└── utils/
    └── markdown.ts          # Markdown 处理工具
```

### 后端结构 (Rust + Tauri)
```
src-tauri/src/
├── commands.rs              # Tauri 命令接口
├── services/
│   ├── qwen_ai.rs          # 通义千问 API 服务
│   ├── hotkey.rs           # 全局快捷键监听
│   ├── clipboard.rs        # 剪贴板操作
│   ├── keyboard.rs         # 键盘模拟（Ctrl+C, Ctrl+V）
│   ├── window.rs           # 窗口管理
│   └── tray.rs             # 系统托盘
└── lib.rs                   # 主入口
```

## 🔑 关键技术实现

### 1. API Key 管理
- **前端存储**: localStorage (store.ts 中的 apiKey 状态)
- **后端回退**: 如果前端未提供，使用 .env 中的 DASHSCOPE_API_KEY
- **安全性**: .env 文件在 .gitignore 中，不会提交到 Git

### 2. 流式响应处理
- 使用 Server-Sent Events (SSE) 接收 AI 响应
- 前端逐字显示，提升用户体验
- 支持中断和错误处理

### 3. 静默模式实现流程
1. 用户按 Alt+1~5
2. Rust 后端监听到快捷键
3. 模拟 Ctrl+C 复制选中文字
4. 发送 `template-hotkey-triggered` 事件到前端
5. 前端根据 Silent Mode 状态决定：
   - 开启：后台处理，完成后替换文字
   - 关闭：打开窗口，插入模板到输入框

### 4. 图标生成
- 使用 `npm run tauri icon <png文件>` 生成所有尺寸
- 从 1080x1080 的 PNG 自动生成 .ico, .icns, .png 等
- 确保桌面和托盘图标都清晰

## 📦 构建和发布

### 开发模式
```bash
npm run tauri dev
```

### 生产构建
```bash
npm run tauri build
```

**输出文件**:
- `src-tauri/target/release/tauri-ai-assistant.exe` - 独立可执行文件
- `src-tauri/target/release/bundle/nsis/tauri-ai-assistant_0.1.0_x64-setup.exe` - 安装程序
- `src-tauri/target/release/bundle/msi/tauri-ai-assistant_0.1.0_x64_en-US.msi` - MSI 安装包

### 便携版打包
需要包含：
- Echo.exe
- resources/ 文件夹（包含图标）
- .env.example（不含真实 API Key）
- README.txt（使用说明）

## 🔧 配置文件

### .env (本地开发)
```env
DASHSCOPE_API_KEY=your_api_key_here
DASHSCOPE_API_BASE=https://dashscope.aliyuncs.com
DASHSCOPE_MODEL=qwen-plus
```

### .gitignore 关键配置
```
node_modules
dist
.env
.env.local
src-tauri/target
```

## 🎨 UI 组件设计规范

### 颜色主题
- 主色调: `#5a9449` (绿色)
- 深色: `#2e4a29`
- 浅色: `#a8c9a0`
- 背景: `#0a0f0a` (深绿黑)
- 文字: `#e0e0e0` (浅灰)

### 动画时长
- 快速交互: 150ms
- 标准过渡: 300ms
- 慢速动画: 2000ms (如光晕闪动)

### 间距规范
- 组件间距: 10-20px
- 内边距: 12-24px
- 圆角: 8-12px

## 🐛 已知问题和解决方案

### 1. Alt+数字快捷键冲突
**问题**: 浏览器等软件占用 Alt+1~9  
**解决**: 保持原设计，用户可以关闭冲突软件或在其他环境使用

### 2. 首次启动速度
**问题**: 首次启动需要 3-5 秒  
**原因**: Rust 程序初始化、WebView 加载  
**优化**: 已是最优状态，后续启动会更快

### 3. target 文件夹过大
**问题**: 编译缓存占用 2-5 GB  
**解决**: 可以安全删除，下次构建会重新生成

## 📝 开发注意事项

### 1. TypeScript 类型检查
- 构建时跳过测试文件的类型检查
- package.json 中 build 脚本为 `vite build`（不含 tsc）

### 2. 测试文件
- 存在但不影响构建
- 位于 `src/*.test.ts`
- 可以运行 `npm run test` 单独测试

### 3. 代码风格
- 使用 TypeScript strict 模式
- React 函数组件 + Hooks
- Rust 使用 Result 类型处理错误

### 4. 状态管理
- 使用 Zustand 管理全局状态
- 主要状态：sessions, currentSessionId, silentMode, apiKey
- localStorage 持久化

## 🚀 未来扩展方向

### 可能的功能
- [ ] 支持更多 AI 模型（OpenAI, Claude 等）
- [ ] 自定义快捷键
- [ ] 自定义提示词模板
- [ ] 历史记录搜索
- [ ] 导出对话记录
- [ ] 主题切换（暗色/亮色）
- [ ] 多语言支持

### 技术优化
- [ ] 减少首次启动时间
- [ ] 优化内存占用
- [ ] 添加自动更新功能
- [ ] 支持插件系统

## 📞 联系方式

- **GitHub**: https://github.com/Tylor110077
- **项目仓库**: https://github.com/Tylor110077/Echo_windows

## 📄 许可证

MIT License - 可自由使用、修改和分发

---

**最后更新**: 2026-02-13  
**文档版本**: 1.0
