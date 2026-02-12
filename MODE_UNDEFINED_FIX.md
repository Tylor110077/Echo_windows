# Mode Undefined 修复

## 问题描述
选中文本按Alt+N后，点击发送出现错误：
```
Failed to submit input: invalid args `mode` for command `submit_input`: 
command submit_input missing required key mode
```

## 根本原因
当通过Alt+N打开窗口时，`mode`参数可能在提交时还是`undefined`。

### 时序问题
1. 用户按Alt+N
2. 前端调用`show_window({ mode: 'chat' })`
3. 后端发送`mode-changed`事件
4. 前端监听器设置`store.mode = 'chat'`
5. **但是**：在100ms等待期间，mode可能还没有被设置
6. 用户点击提交
7. `mode`是`undefined`
8. 提交失败

## 修复方案

### 修复1: 显式设置mode（eventListeners.ts）
在调用`show_window`后，立即显式设置mode：

```typescript
// 先显示窗口
await invoke('show_window', { mode: 'chat' }).catch(console.error);

// 显式设置mode，确保不会是undefined
store.setMode('chat');

// 等待窗口完全显示
await new Promise(resolve => setTimeout(resolve, 100));
```

### 修复2: 防御性编程（InputArea.tsx）
在提交时，确保mode有值：

```typescript
// 确保mode有值，默认为'chat'
const currentMode = mode || 'chat';
console.log('[InputArea] Submitting with mode:', currentMode);

await invoke('submit_input', { 
  input: userInput, 
  mode: currentMode,  // 使用currentMode而不是mode
  history,
  model: currentModel
});
```

### 修复3: 添加日志
添加详细日志帮助调试：

```typescript
console.log('[InputArea] Submitting with mode:', currentMode, 'model:', currentModel);
console.log('[InputArea] History length:', history.length, 'Input length:', userInput.length);
```

### 修复4: 会话检查
确保有有效的会话：

```typescript
const currentSession = getCurrentSession();
if (!currentSession) {
  console.error('[InputArea] No current session found');
  useStore.getState().setError('会话不存在，请重试');
  return;
}
```

## 测试步骤

### 1. 重新编译
```bash
cd tauri-ai-assistant
npm run tauri dev
```

### 2. 测试Alt+N提交
1. 关闭Silent Mode
2. 在记事本中选中文字："测试文本"
3. 按Alt+2
4. 窗口打开，显示模板+文字
5. 直接按回车提交
6. ✅ 应该成功提交，不再出现mode错误

### 3. 查看日志
浏览器控制台应该显示：
```
[EventListeners] Window closed + Silent mode disabled, showing window with template and selected text...
[EventListeners] Combined template with selected text, total length: 85
[EventListeners] Window shown and input text set
[InputArea] Submitting with mode: chat model: qwen-plus
[InputArea] History length: 0 Input length: 85
```

终端应该显示：
```
[INFO] Command: submit_input called with mode: chat, model: qwen-plus, input length: 85, history length: 0
[INFO] 通义千问 AI 处理输入: 模式=chat, 模型=qwen-plus, 输入长度=85, 历史消息数=0
```

## 为什么会出现这个问题

### 原因1: 异步时序
`show_window`是异步的，`mode-changed`事件也是异步的。在快速操作时，mode可能还没有被设置。

### 原因2: 事件监听器延迟
`mode-changed`事件的监听器可能在100ms等待期间还没有执行。

### 原因3: 状态更新延迟
Zustand的状态更新虽然是同步的，但事件传递是异步的。

## 其他可能的问题

### 问题1: mode被重置
如果在某个地方调用了`reset()`，mode会被重置为初始值。

**检查方法**：
```javascript
// 在浏览器控制台运行
useStore.getState().mode
```

### 问题2: mode类型错误
mode应该是`'edit' | 'chat'`，如果是其他值会导致问题。

**检查方法**：
```javascript
// 在浏览器控制台运行
typeof useStore.getState().mode
```

### 问题3: store未正确初始化
如果store没有正确初始化，mode可能是undefined。

**检查方法**：
```javascript
// 在浏览器控制台运行
useStore.getState()
```

## 预防措施

### 1. 始终提供默认值
```typescript
const currentMode = mode || 'chat';
```

### 2. 显式设置状态
不依赖事件传递，直接设置状态：
```typescript
store.setMode('chat');
```

### 3. 添加类型检查
```typescript
if (mode !== 'edit' && mode !== 'chat') {
  console.error('Invalid mode:', mode);
  mode = 'chat';
}
```

### 4. 添加详细日志
在关键位置添加日志，方便调试：
```typescript
console.log('[Component] Current mode:', mode);
```

## 相关文件
- `src/components/InputArea.tsx` - 添加mode默认值和日志
- `src/eventListeners.ts` - 显式设置mode
- `src/store.ts` - mode的定义和初始值

## 总结

这个问题是由于异步时序导致的。通过：
1. 显式设置mode（不依赖事件）
2. 提供默认值（防御性编程）
3. 添加详细日志（方便调试）

可以彻底解决这个问题。
