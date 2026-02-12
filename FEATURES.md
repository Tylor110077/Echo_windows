# Tauri AI Assistant - 功能文档

## 核心功能

### 1. 双模式操作
- **编辑模式 (Alt+W)**：复制选中文本，在窗口中编辑
- **问答模式 (Alt+Q)**：打开窗口进行对话

### 2. 多会话管理
- 最多5个并发会话
- 自动标题生成（基于首条AI回复）
- 会话持久化（localStorage）
- Ctrl+1~5 快速切换会话
- 删除会话（保留最后一个和正在流式输出的会话）

### 3. 快捷题词 (Alt+1~5)
5个可自定义的提示词模板，支持三种模式：

#### 窗口打开时
- 按Alt+1~5 → 模板插入到输入框
- 可以编辑后提交
- 无论Silent Mode是否开启

#### 窗口关闭 + Silent Mode开启
- 在外部应用选中文字
- 按Alt+1~5
- 自动复制、AI处理、粘贴替换
- 窗口不会打开

#### 窗口关闭 + Silent Mode关闭
- 在外部应用选中文字
- 按Alt+1~5
- 打开窗口，输入框显示：**模板内容 + 选中的文字**
- 可以编辑后提交
- 适合需要添加额外说明的场景

### 4. Silent Mode（静默替换）
- 全局快捷键工作（任何应用）
- 自动复制选中文本
- AI处理（temperature=0.1）
- 内容验证（Markdown检测、长度检测）
- 自动粘贴替换
- 无需打开窗口

### 5. 模型选择
- qwen-plus（默认）
- qwen-turbo
- qwen-max
- 实时切换，立即生效

### 6. 流式响应
- 实时显示AI回复
- 支持Markdown渲染
- 代码高亮
- 数学公式支持

### 7. 会话持久化
- 自动保存所有会话
- 窗口关闭时保存流式内容
- 重新打开时恢复会话
- 自动完成未完成的流式响应

## 快捷键

### 全局快捷键
- `Alt+W` - 编辑模式（复制选中文本）
- `Alt+Q` - 问答模式
- `Alt+1~5` - 快捷题词（根据窗口状态和Silent Mode决定行为）

### 窗口内快捷键
- `Enter` - 提交输入
- `Shift+Enter` - 换行
- `Esc` - 隐藏窗口
- `Ctrl+1~5` - 切换会话

## 设置选项

### Silent Mode
- 开启：Alt+1~5执行静默替换（窗口关闭时）
- 关闭：Alt+1~5打开窗口并插入模板（窗口关闭时）
- 窗口打开时：始终插入模板（无论开关状态）

### 提示词模板
- 5个可自定义模板
- 默认模板：润色、解释、重构、总结、翻译
- 支持多行文本
- 实时保存

### 模型选择
- 下拉菜单选择
- 实时切换
- 影响所有新对话

## 技术特性

### 前端
- React + TypeScript
- Zustand状态管理
- Tailwind CSS + 玻璃态设计
- Markdown渲染（react-markdown）
- 代码高亮（react-syntax-highlighter）

### 后端
- Rust + Tauri 2.0
- 通义千问API集成
- 全局快捷键（tauri-plugin-global-shortcut）
- 剪贴板操作（arboard）
- 键盘模拟（enigo）

### 安全特性
- 内容验证（防止Markdown污染）
- 长度检测（防止废话生成）
- 剪贴板验证（确保内容正确）
- 错误处理和重试机制

## 使用场景

### 场景1：文本润色
1. 在Word中选中一段文字
2. 按Alt+1（润色模板）
3. 文字被AI优化后的版本替换

### 场景2：代码重构
1. 在VS Code中选中代码
2. 按Alt+3（重构模板）
3. 代码被重构后的版本替换

### 场景3：多轮对话
1. 按Alt+Q打开窗口
2. 输入问题并提交
3. AI回复后继续提问
4. 支持上下文理解

### 场景4：快速插入模板+选中文字
1. 在Word中选中一段文字
2. 关闭Silent Mode
3. 按Alt+2（解释模板）
4. 窗口打开，输入框显示：模板内容 + 选中的文字
5. 可以添加额外说明后提交

### 场景5：多会话管理
1. 创建多个会话（最多5个）
2. Ctrl+1~5快速切换
3. 每个会话独立的对话历史
4. 自动保存和恢复

## 配置

### 环境变量
```bash
DASHSCOPE_API_KEY=your_api_key
DASHSCOPE_API_BASE=https://dashscope.aliyuncs.com
DASHSCOPE_MODEL=qwen-plus
```

### 数据存储
- 会话数据：localStorage
- 设置：localStorage
- 提示词模板：localStorage

## 开发

### 启动开发服务器
```bash
npm run tauri dev
```

### 构建生产版本
```bash
npm run tauri build
```

### 运行测试
```bash
npm test
```

## 故障排除

### Silent Mode不工作
1. 检查是否选中了文字
2. 查看终端日志
3. 确认剪贴板内容
4. 尝试手动Ctrl+V验证

### 提交失败
1. 检查API密钥是否正确
2. 查看网络连接
3. 查看终端错误日志

### 窗口不显示
1. 检查是否被其他窗口遮挡
2. 尝试Alt+Tab切换
3. 重启应用

## 更多文档

- `README.md` - 项目介绍和快速开始
- `SILENT_MODE.md` - Silent Mode详细文档
- `TESTING_GUIDE.md` - 测试指南
- `MODEL_SELECTOR.md` - 模型选择器文档
- `PROMPT_TEMPLATES.md` - 提示词模板文档
- `MARKDOWN_FEATURES.md` - Markdown功能文档
- `ALL_FIXES_SUMMARY.md` - 所有修复总结
