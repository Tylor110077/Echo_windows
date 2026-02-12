# 模型选择切换器功能

## 功能概述

实现了一个极简的模型选择切换器，允许用户在三个千问模型之间切换：qwen-turbo、qwen-plus、qwen-max。

## 核心功能

### 1. UI 界面
- **位置**: 在对话展示区（ResponseArea）和输入框（InputArea）之间
- **样式**: 极简的单选按钮组，符合整体绿色玻璃态设计
- **选项**: 
  - Turbo (qwen-turbo)
  - Plus (qwen-plus)
  - Max (qwen-max)

### 2. 状态管理
- **Store 状态**: `currentModel` - 当前选中的模型
- **默认值**: qwen-plus
- **持久化**: 使用 localStorage 保存用户选择

### 3. 后端透传
- **前端**: 在调用 `submit_input` 命令时传递 `model` 参数
- **后端**: `commands.rs` 接收 model 参数并传递给 `qwen_ai.rs`
- **API 请求**: 使用动态的 model 字段，不再写死

### 4. 记忆功能
- 使用 localStorage 存储用户选择
- 下次打开软件时自动恢复上次选择的模型
- Key: `currentModel`

## 技术实现

### 前端实现

#### Store 状态管理 (`store.ts`)
```typescript
interface AppStore {
  currentModel: string;  // 当前选中的模型
  setCurrentModel: (model: string) => void;
}

// 初始化时从 localStorage 读取
const savedModel = localStorage.getItem('currentModel') || 'qwen-plus';

// 设置模型时保存到 localStorage
setCurrentModel: (model) => {
  localStorage.setItem('currentModel', model);
  set({ currentModel: model });
}
```

#### ModelSelector 组件 (`ModelSelector.tsx`)
- 三个按钮：Turbo、Plus、Max
- 当前选中的模型高亮显示
- 点击切换模型
- 响应式hover效果

#### InputArea 组件修改
- 在 `handleSubmit` 中获取 `currentModel`
- 调用 `invoke('submit_input')` 时传递 model 参数

#### App.tsx 布局
```
Header
SessionTabs
ResponseArea
ModelSelector  ← 新增
InputArea
```

### 后端实现

#### commands.rs 修改
```rust
#[tauri::command]
pub async fn submit_input(
    input: String,
    mode: String,
    history: Vec<ConversationMessage>,
    model: String,  // 新增参数
    state: State<'_, AppState>,
) -> Result<(), String>
```

#### qwen_ai.rs 修改
```rust
pub async fn process_input(
    &self, 
    input: &str, 
    mode: &str, 
    history: &[ConversationMessage],
    model: &str  // 新增参数
) -> Result<(), AIError>

// 使用传入的 model 参数
let request = QwenRequest {
    model: model.to_string(),  // 动态模型
    messages,
    stream: Some(true),
};
```

## 模型说明

### qwen-turbo
- 最快的响应速度
- 适合简单对话和快速回复
- 成本最低

### qwen-plus
- 平衡性能和速度
- 适合大多数场景
- 默认选项

### qwen-max
- 最强的理解和生成能力
- 适合复杂任务和专业内容
- 响应稍慢但质量最高

## 使用方法

1. **查看当前模型**: 在对话区底部查看当前选中的模型（高亮显示）
2. **切换模型**: 点击想要使用的模型按钮
3. **发送消息**: 新消息将使用选中的模型处理
4. **自动记忆**: 下次打开软件时自动使用上次选择的模型

## 视觉设计

### 按钮样式
- **未选中**: 
  - 背景: rgba(26, 25, 22, 0.6)
  - 边框: rgba(46, 74, 41, 0.2)
  - 文字: #6b8566

- **选中**: 
  - 背景: rgba(46, 74, 41, 0.4)
  - 边框: rgba(46, 74, 41, 0.5)
  - 文字: #e8f5e3

- **Hover** (未选中时):
  - 背景: rgba(46, 74, 41, 0.2)
  - 边框: rgba(46, 74, 41, 0.3)

### 布局
- 高度: 约32px
- 左右padding: 16px
- 按钮间距: 4px
- 字体大小: 11px

## 文件清单

### 新增文件
- `src/components/ModelSelector.tsx` - 模型选择器组件
- `MODEL_SELECTOR.md` - 功能文档

### 修改文件
- `src/store.ts` - 添加 currentModel 状态和 setCurrentModel 方法
- `src/components/InputArea.tsx` - 传递 model 参数
- `src/App.tsx` - 添加 ModelSelector 组件
- `src-tauri/src/commands.rs` - 接收 model 参数
- `src-tauri/src/services/qwen_ai.rs` - 使用动态 model

## 注意事项

1. **模型可用性**: 确保 API Key 有权限访问所有三个模型
2. **成本考虑**: 不同模型的调用成本不同，Max 最贵
3. **响应时间**: Turbo 最快，Max 最慢
4. **历史消息**: 切换模型不影响当前会话的历史消息
5. **持久化**: 模型选择在浏览器刷新后保持，但清除 localStorage 会重置为默认值

## 未来改进

1. **模型信息提示**: 鼠标悬停显示模型详细信息
2. **性能指标**: 显示每个模型的响应时间统计
3. **成本估算**: 显示不同模型的使用成本
4. **更多模型**: 支持其他 AI 模型（如 GPT、Claude 等）
5. **模型参数**: 允许调整 temperature、top_p 等参数
