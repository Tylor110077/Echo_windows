# AI 集成测试指南

## ✅ 集成完成

阿里云通义千问 API 已成功集成到应用中！现在当你按下 Enter 发送消息时，应用会调用真实的 AI API。

## 🚀 快速开始

### 1. 确保环境配置正确

检查 `.env` 文件是否存在且包含正确的 API Key：

```env
DASHSCOPE_API_KEY=sk-9ef0c74e22314538937a4e29fa9651a7
DASHSCOPE_API_BASE=https://dashscope.aliyuncs.com
DASHSCOPE_MODEL=qwen-plus
```

### 2. 启动应用

```cmd
cd tauri-ai-assistant
npm run tauri dev
```

**注意：** 如果遇到端口占用错误（Port 1420 is already in use），请：

1. 关闭所有正在运行的 Tauri 应用实例
2. 或者修改 `vite.config.ts` 中的端口号
3. 或者在任务管理器中结束占用 1420 端口的进程

### 3. 测试 AI 功能

#### 测试问答模式（Alt+Q）

1. 按 `Alt+Q` 打开窗口
2. 输入问题，例如：
   - "什么是人工智能？"
   - "用一句话介绍 Rust 编程语言"
   - "1+1等于几？"
3. 按 `Enter` 发送
4. 观察 AI 的流式响应（文字会逐字显示）

#### 测试编辑模式（Alt+W）

1. 在任意应用（如记事本、浏览器）中选中一段文本
2. 按 `Alt+W`
   - 应用会自动复制选中的文本
   - 窗口会打开并自动填充文本到输入框
3. 按 `Enter` 发送
4. AI 会优化你的文本并返回结果

## 🔍 验证集成是否成功

### 检查日志输出

启动应用后，在控制台中应该看到：

```
[INFO] Logging initialized with console output
[INFO] 通义千问 AI 服务初始化成功: model=qwen-plus, api_base=https://dashscope.aliyuncs.com
[INFO] 全局快捷键初始化成功
[INFO] Tauri AI Text Assistant initialized successfully
```

### 发送消息后的日志

当你发送消息时，应该看到：

```
[INFO] Command: submit_input called with mode: chat, input length: 10
[INFO] 通义千问 AI 处理输入: 模式=chat, 输入长度=10
[DEBUG] 发送请求到: https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions
[INFO] 流式响应发送完成: 25 数据块, 耗时 1250ms
```

## 🎯 功能特性

### 流式响应
- ✅ AI 回答会逐字显示，就像真人打字一样
- ✅ 无需等待完整响应，用户体验更流畅
- ✅ 实时显示加载动画

### 智能模式切换
- ✅ **编辑模式**：优化文本，使其更专业、流畅
- ✅ **问答模式**：回答问题，提供信息

### 自动复制
- ✅ Alt+W 会自动复制选中的文本
- ✅ 无需手动 Ctrl+C

## ⚠️ 常见问题

### 1. API Key 错误

**错误信息：**
```
Error: DASHSCOPE_API_KEY 环境变量未设置
```

**解决方法：**
- 确保 `.env` 文件在 `tauri-ai-assistant` 目录下
- 检查 API Key 是否正确
- 重启应用

### 2. 网络连接失败

**错误信息：**
```
Error: 请求发送失败: ...
```

**解决方法：**
- 检查网络连接
- 确保可以访问 `dashscope.aliyuncs.com`
- 检查防火墙设置

### 3. API 返回 400 错误

**错误信息：**
```
Error: API 返回错误: 400 - ...
```

**解决方法：**
- 检查 API Key 是否有效
- 检查是否有足够的配额
- 查看详细错误信息

### 4. 端口占用

**错误信息：**
```
Error: Port 1420 is already in use
```

**解决方法：**
```cmd
# 方法 1: 找到并结束占用端口的进程
netstat -ano | findstr :1420
taskkill /PID <进程ID> /F

# 方法 2: 修改 vite.config.ts 中的端口
# 将 port: 1420 改为其他端口，如 port: 1421
```

## 📊 性能指标

### 响应时间
- 首字响应：通常 < 1 秒
- 完整响应：取决于内容长度，通常 2-5 秒

### Token 使用
- 短问题（10-20 字）：约 30-50 tokens
- 中等问题（50-100 字）：约 100-200 tokens
- 长文本编辑（200+ 字）：约 300-500 tokens

## 🔧 调试技巧

### 启用详细日志

在 `src-tauri/src/lib.rs` 中，日志级别已设置为 `debug`。如果需要更详细的日志，可以设置为 `trace`：

```rust
let env_filter = EnvFilter::new("trace");
```

### 查看网络请求

在 `src-tauri/src/services/qwen_ai.rs` 中，所有 API 请求都有详细的日志记录。

### 测试 API 连接

使用 AItest 文件夹中的测试脚本：

```cmd
cd AItest
node test_simple.js
```

## 📝 下一步

### 建议的改进

1. **添加设置界面**
   - 允许用户切换模型（qwen-turbo/plus/max）
   - 自定义系统提示词
   - 调整温度参数

2. **历史记录**
   - 保存对话历史
   - 支持多轮对话
   - 导出对话记录

3. **快捷键自定义**
   - 允许用户自定义快捷键
   - 添加更多快捷键功能

4. **费用监控**
   - 显示 Token 使用统计
   - 设置每日/每月限额
   - 费用预警

## 🎉 总结

✅ AI 集成完成
✅ 支持流式响应
✅ 支持编辑和问答模式
✅ 自动复制功能
✅ 完整的错误处理
✅ 详细的日志记录

现在你可以享受真实的 AI 助手功能了！试试按 `Alt+W` 或 `Alt+Q` 吧！

---

**有问题？** 查看 `AI_INTEGRATION_COMPLETE.md` 获取更多技术细节。
