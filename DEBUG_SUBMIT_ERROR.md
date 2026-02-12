# 调试提交失败错误

## 问题描述
选中文本按Alt+N后，点击发送出现红色感叹号："Error 提交失败，请重试"

## 可能的原因

### 1. 会话状态问题
- 没有有效的当前会话
- 会话ID不正确
- 会话消息数组为空或undefined

### 2. 历史记录问题
- 历史记录格式不正确
- 包含重复的消息
- 消息role或content字段缺失

### 3. API调用问题
- API密钥无效
- 网络连接失败
- 请求格式错误

## 调试步骤

### 步骤1: 查看浏览器控制台
打开开发者工具（F12），查看Console标签页：

**查找错误信息**：
```
Failed to submit input: [具体错误信息]
```

**常见错误**：
- `Window not found` - 窗口问题
- `getCurrentSession is not a function` - Store方法问题
- `Cannot read property 'messages' of undefined` - 会话不存在
- `API key is invalid` - API密钥问题

### 步骤2: 查看终端日志
在运行`npm run tauri dev`的终端中查找：

**成功的日志应该是**：
```
[EventListeners] Window closed + Silent mode disabled, showing window with template and selected text...
[EventListeners] Combined template with selected text, total length: 85
[EventListeners] Window shown and input text set
[INFO] Command: submit_input called with mode: chat, model: qwen-plus, input length: 85, history length: 0
[INFO] 通义千问 AI 处理输入: 模式=chat, 模型=qwen-plus, 输入长度=85, 历史消息数=0
```

**错误的日志可能是**：
```
[ERROR] No current session
[ERROR] Failed to process input: [错误信息]
[ERROR] API 请求失败: status=401, error=Invalid API key
```

### 步骤3: 检查会话状态
在浏览器控制台中运行：
```javascript
// 检查当前会话
useStore.getState().getCurrentSession()

// 检查所有会话
useStore.getState().sessions

// 检查当前会话ID
useStore.getState().currentSessionId
```

**预期结果**：
- `getCurrentSession()` 应该返回一个对象，包含`id`、`messages`等字段
- `sessions` 应该是一个数组，至少有一个会话
- `currentSessionId` 应该是一个有效的UUID

### 步骤4: 检查输入框内容
在浏览器控制台中运行：
```javascript
// 检查输入框内容
useStore.getState().inputText

// 检查输入框长度
useStore.getState().inputText.length
```

**预期结果**：
- 应该看到模板内容 + 选中的文字
- 长度应该大于0

### 步骤5: 手动测试提交
1. 按Alt+Q打开窗口
2. 手动输入一些文字
3. 按回车提交
4. 如果成功 → 说明问题在于Alt+N的流程
5. 如果失败 → 说明是通用的提交问题

## 修复方案

### 修复1: 确保会话存在（已实现）
在设置输入框内容前，检查并创建会话：
```typescript
const currentSession = store.getCurrentSession();
if (!currentSession) {
  console.error('[EventListeners] No current session, creating new one');
  store.createNewSession();
}
```

### 修复2: 增加等待时间
窗口显示后等待更长时间：
```typescript
// 从100ms增加到200ms
await new Promise(resolve => setTimeout(resolve, 200));
```

### 修复3: 检查API配置
确认`.env`文件中的配置：
```bash
DASHSCOPE_API_KEY=sk-xxxxx  # 确保有效
DASHSCOPE_API_BASE=https://dashscope.aliyuncs.com
DASHSCOPE_MODEL=qwen-plus
```

### 修复4: 重启应用
有时候状态会混乱，重启可以解决：
```bash
# 停止当前运行
Ctrl+C

# 重新启动
npm run tauri dev
```

## 测试清单

### 测试1: 基本提交
- [ ] 按Alt+Q打开窗口
- [ ] 输入"hello"
- [ ] 按回车
- [ ] ✅ 应该成功提交

### 测试2: Alt+N提交
- [ ] 关闭窗口
- [ ] 关闭Silent Mode
- [ ] 选中文字
- [ ] 按Alt+2
- [ ] 窗口打开，显示模板+文字
- [ ] 按回车
- [ ] ✅ 应该成功提交

### 测试3: 编辑后提交
- [ ] 按Alt+2打开窗口（带模板+文字）
- [ ] 编辑内容
- [ ] 按回车
- [ ] ✅ 应该成功提交

## 常见错误和解决方案

### 错误1: "getCurrentSession is not a function"
**原因**: Store方法调用错误
**解决**: 检查`store.ts`中是否正确导出`getCurrentSession`方法

### 错误2: "Cannot read property 'messages' of undefined"
**原因**: 当前会话不存在
**解决**: 已在代码中添加会话检查和创建逻辑

### 错误3: "API key is invalid"
**原因**: API密钥配置错误
**解决**: 检查`.env`文件，确保API密钥正确

### 错误4: "历史记录包含重复消息"
**原因**: 消息添加顺序错误
**解决**: 已修复，先构建历史记录，再添加新消息

## 如果问题仍然存在

请提供以下信息：
1. 浏览器控制台的完整错误信息
2. 终端的完整日志
3. 会话状态（运行上面的检查命令）
4. 是否能够正常使用Alt+Q打开窗口并提交

## 临时解决方案

如果Alt+N不工作，可以：
1. 手动复制选中的文字（Ctrl+C）
2. 按Alt+Q打开窗口
3. 按Alt+2插入模板
4. 手动粘贴文字（Ctrl+V）
5. 提交

这样可以达到相同的效果，虽然需要多几步操作。
