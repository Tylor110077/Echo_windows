# Silent Mode - 静默原子化替换功能

## 功能概述
Silent Mode允许用户通过**全局快捷键Alt+1~5**在任何应用中静默处理选中的文本，AI处理后自动替换原文本，**无需打开主窗口**。

## 核心交互流程

### 1. 触发条件
- 用户在**任何应用**中选中文本（如Word、浏览器、代码编辑器等）
- 按下**全局快捷键Alt+1~5**（对应5个快捷题词模板）
- Silent Mode开关已开启

### 2. 静默处理流程
1. **全局快捷键触发**：后端监听到Alt+1~5按键
2. **读取选中文本**：自动模拟Ctrl+C，从剪贴板获取选中内容
3. **拼接Prompt**：将对应的模板内容与选中文本组合
4. **AI处理**：发送到通义千问API（temperature=0.1，确保稳定输出）
5. **内容验证**：
   - 检查是否包含Markdown标记（```、##、**）
   - 检查长度比例（结果长度/原文长度）
6. **自动替换**：
   - 如果通过验证：写入剪贴板 → 等待100ms让焦点返回原应用 → 模拟Ctrl+V自动粘贴到原位置
   - 如果未通过：仅写入剪贴板 + 发送警告通知

### 3. 正常模式（Silent Mode关闭）
- 按下Alt+1~5：打开主窗口，插入模板到输入框
- 用户可以编辑后再提交

## 关键特性

### 全局快捷键
- **后端注册**：在hotkey服务中注册Alt+1~5全局快捷键
- **跨应用工作**：无论焦点在哪个应用，快捷键都能触发
- **无需打开窗口**：Silent Mode下完全后台处理

### 内容保护机制
**自动粘贴条件**（同时满足）：
- 不包含Markdown标记（```、##、**）
- 长度比例 ≤ 3.0（结果不超过原文3倍）

**触发警告的情况**：
- 包含Markdown标记：防止代码块等格式污染文档
- 长度超过3倍：防止AI生成过多废话

## 设置界面

### Silent Mode开关
位置：设置面板（点击右上角齿轮图标）

开关状态：
- **开启**：Alt+1~5执行静默替换（全局快捷键）
- **关闭**：Alt+1~5打开窗口并插入模板（原有行为）

## 技术实现

### 后端（Rust/Tauri）

#### 1. 全局快捷键注册（hotkey.rs）
```rust
// 注册 Alt+1~5 快捷键
for i in 1..=5 {
    let shortcut = format!("Alt+{}", i).parse::<Shortcut>()?;
    app_handle.global_shortcut().on_shortcut(shortcut, move |_app, _shortcut, event| {
        if event.state == ShortcutState::Pressed {
            // 发送事件到前端
            app_handle.emit("template-hotkey-triggered", TemplateHotkeyPayload {
                template_index: i - 1,
                timestamp: now(),
            })?;
        }
    })?;
}
```

#### 2. 静默处理命令（commands.rs）
- **命令名**：`process_silent`
- **参数**：
  - `selected_text`: 选中的文本
  - `prompt_template`: 模板内容
  - `model`: AI模型
- **返回**：`SilentProcessResult`（包含验证结果）

#### 3. AI服务（qwen_ai.rs）
- **方法**：`process_silent`
- **特点**：
  - 非流式请求（stream=false）
  - 强制temperature=0.1
  - 系统提示词：要求直接返回结果，不添加解释

#### 4. 键盘模拟（keyboard.rs）
- **方法**：`paste()`
- **实现**：模拟Ctrl+V按键序列
- **延迟**：50ms确保系统识别（增加延迟以提高可靠性）
- **额外等待**：粘贴后额外等待50ms确保操作完成

### 前端（TypeScript/React）

#### 1. 事件监听（eventListeners.ts）
```typescript
// 监听全局快捷键事件
listen('template-hotkey-triggered', async (event) => {
    const { template_index } = event.payload;
    const store = useStore.getState();
    
    if (store.silentMode) {
        // Silent Mode: 静默处理
        const selectedText = await invoke('get_clipboard_text');
        const template = store.promptTemplates[template_index];
        
        await invoke('process_silent', {
            selectedText,
            promptTemplate: template.content,
            model: store.currentModel
        });
    } else {
        // 正常模式: 打开窗口并插入模板
        store.applyPromptTemplate(template_index);
        await invoke('show_window', { mode: 'chat' });
    }
});
```

#### 2. 状态管理（store.ts）
- `silentMode`: boolean状态
- `setSilentMode`: 切换方法
- localStorage持久化

#### 3. UI组件（SettingsPanel.tsx）
- Toggle开关
- 说明文字
- 视觉反馈

## 使用场景

### 1. 文本润色（任何应用）
- 在Word中选中一段文字
- 按Alt+1（润色模板）
- 文字自动被优化后的版本替换
- **无需切换应用**

### 2. 代码重构（IDE）
- 在VS Code中选中代码片段
- 按Alt+3（重构模板）
- 代码自动被重构后的版本替换
- **无需离开编辑器**

### 3. 翻译（浏览器）
- 在浏览器中选中英文
- 按Alt+5（翻译模板）
- 自动替换为中文
- **无需打开翻译工具**

## 工作流程图

```
用户在任何应用中选中文本
         ↓
    按下Alt+1~5
         ↓
后端全局快捷键监听器捕获
         ↓
发送template-hotkey-triggered事件
         ↓
前端检查Silent Mode状态
         ↓
    ┌────┴────┐
    ↓         ↓
Silent Mode  正常模式
    ↓         ↓
静默处理    打开窗口
    ↓         ↓
自动替换    插入模板
```

## 安全考虑

### 1. Temperature锁定
- 强制设置为0.1
- 确保输出稳定、可预测
- 避免创意性输出导致的不确定性

### 2. 内容验证
- Markdown检测：防止格式污染
- 长度检测：防止废话生成
- 双重保护机制

### 3. 用户控制
- 开关可随时切换
- 验证失败时不自动粘贴
- 内容始终保存在剪贴板，用户可检查

## 文件修改清单

### 前端
- `src/store.ts`：添加silentMode状态
- `src/components/SettingsPanel.tsx`：添加Silent Mode开关UI
- `src/components/InputArea.tsx`：移除本地Alt+数字键监听
- `src/eventListeners.ts`：添加template-hotkey-triggered事件监听

### 后端
- `src-tauri/src/services/hotkey.rs`：注册Alt+1~5全局快捷键
- `src-tauri/src/services/qwen_ai.rs`：添加process_silent方法
- `src-tauri/src/services/keyboard.rs`：添加paste方法
- `src-tauri/src/commands.rs`：新增process_silent命令
- `src-tauri/src/lib.rs`：注册process_silent命令

## 测试建议

1. **全局快捷键测试**：
   - 在不同应用中测试Alt+1~5
   - 验证焦点在任何应用时都能触发
   - 确认Silent Mode开关正确控制行为

2. **静默处理测试**：
   - 开启Silent Mode
   - 在文本编辑器中选中文字
   - 按Alt+1~5
   - 验证文字被正确替换

3. **正常模式测试**：
   - 关闭Silent Mode
   - 按Alt+1~5
   - 验证窗口打开并插入模板

4. **跨应用测试**：
   - Word文档
   - 浏览器
   - VS Code
   - 记事本
   - PDF阅读器（只读，应该只复制到剪贴板）

## 优势

1. **真正的全局快捷键**：无论焦点在哪个应用都能工作
2. **无缝集成**：不打断用户工作流程
3. **智能验证**：防止错误替换
4. **灵活切换**：可随时在静默和正常模式间切换
5. **跨平台**：Tauri全局快捷键支持Windows/Mac/Linux
