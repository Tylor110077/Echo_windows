# Echo - AI 文本助手

<div align="center">
  <img src="Echo.png" alt="Echo Logo" width="180"/>
  <p><em>随时随地，AI 触手可及</em></p>
</div>

## 💡 这是什么？

Echo 是一个轻量级的 Windows AI 助手，让你在任何地方都能快速使用 AI。

**核心特点：**
- 🎯 按下快捷键，立即唤起
- ⚡ 选中文字，一键处理
- 🌙 常驻托盘，不占空间
- 💬 多会话管理，随时切换

## 📥 下载安装

### 方式一：安装版（推荐）
1. 下载 [Echo-Setup.exe](https://github.com/Tylor110077/Echo_windows/releases)
2. 双击安装
3. 完成！

### 方式二：便携版
1. 下载 [Echo-Portable.zip](https://github.com/Tylor110077/Echo_windows/releases)
2. 解压到任意位置
3. 运行 Echo.exe

## 🚀 快速开始

### 1️⃣ 配置 API Key
首次使用需要配置通义千问 API Key：
- 启动 Echo
- 点击右上角设置图标 ⚙️
- 在底部输入你的 API Key
- 点击保存

> 💡 获取 API Key：访问 [阿里云通义千问](https://dashscope.aliyuncs.com/)

### 2️⃣ 开始使用
- 按 `Alt+N` 打开主窗口
- 输入问题，获得回答
- 关闭窗口会隐藏到托盘（不会退出）

## ⌨️ 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Alt+N` | 显示/隐藏主窗口 |
| `Alt+W` | 复制选中文字并打开窗口 |
| `Alt+Q` | 直接打开窗口 |
| `Alt+1~5` | 应用提示词模板（静默模式） |

## 🎨 静默模式

开启静默模式后，可以直接处理选中的文字：

1. 在设置中开启 "Silent Mode"
2. 在任意地方选中文字
3. 按 `Alt+1~5` 应用模板
4. AI 自动处理并替换文字

**内置模板：**
- `Alt+1` - 翻译成中文
- `Alt+2` - 翻译成英文
- `Alt+3` - 润色文本
- `Alt+4` - 修正语法
- `Alt+5` - 总结内容

## 🎯 使用场景

- 📝 **写作助手**：润色文章、修正语法
- 🌐 **翻译工具**：中英互译，即选即译
- 💼 **工作效率**：快速总结、提取要点
- 💡 **创意灵感**：头脑风暴、方案建议
- 📚 **学习辅助**：解释概念、答疑解惑

## 🛠️ 技术栈

- **前端**: React + TypeScript + Tailwind CSS
- **后端**: Rust + Tauri
- **AI**: 阿里云通义千问 API
- **状态管理**: Zustand

## 📦 开发构建

```bash
# 安装依赖
npm install

# 开发模式
npm run tauri dev

# 构建发布版
npm run tauri build
```

## ❓ 常见问题

**Q: 快捷键不生效？**  
A: 可能与其他软件冲突，尝试关闭浏览器或其他占用快捷键的程序。

**Q: 如何完全退出程序？**  
A: 右键托盘图标，选择"退出 Echo"。

**Q: 支持其他 AI 模型吗？**  
A: 当前版本仅支持通义千问，后续会支持更多模型。

**Q: 数据安全吗？**  
A: 所有对话仅在本地存储，API Key 也保存在本地，不会上传到任何服务器。

## 📄 开源协议

MIT License - 自由使用、修改和分发

## 🙏 致谢

- [Tauri](https://tauri.app/) - 跨平台应用框架
- [React](https://react.dev/) - UI 框架
- [阿里云通义千问](https://tongyi.aliyun.com/) - AI 服务提供

---

<div align="center">
  <p>如果觉得有用，请给个 ⭐ Star 支持一下！</p>
  <p>Made with ❤️ by <a href="https://github.com/Tylor110077">Tylor</a></p>
</div>
