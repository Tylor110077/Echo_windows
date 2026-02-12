# 调试指南：差量追加问题

## 问题描述
用户报告的问题：
1. **顺序混乱**：粘贴的内容顺序不对（表格内容被打乱）
2. **不停粘贴**：完成后还在继续粘贴内容

## 已实施的修复

### 修复1：防止重复计算差量
**问题**：`lastPastedLength`更新时机错误，导致重复计算差量

**修复**：
```typescript
// 旧代码（错误）
const newContent = accumulatedResponse.substring(lastPastedLength);
pendingDelta += newContent;
// ... 粘贴后才更新
lastPastedLength = accumulatedResponse.length;

// 新代码（正确）
const newContent = accumulatedResponse.substring(lastPastedLength);
pendingDelta += newContent;
lastPastedLength = accumulatedResponse.length; // 立即更新
```

### 修复2：添加完成标记
**问题**：完成事件可能被多次触发

**修复**：
```typescript
let isCompleted = false;

unlistenComplete = await listen('stream-complete', async () => {
  if (isCompleted) {
    console.warn('[EventListeners] Ignoring duplicate completion event');
    return;
  }
  isCompleted = true;
  // ... 处理完成逻辑
});
```

### 修复3：防止处理旧chunk
**问题**：可能收到重复或乱序的chunk

**修复**：
```typescript
unlistenChunk = await listen('stream-chunk', async (event: any) => {
  if (isCompleted) {
    console.warn('[EventListeners] Ignoring chunk after completion');
    return;
  }
  
  const { chunk, index } = event.payload;
  
  // 防止处理旧的或重复的chunk
  if (index < chunkCount) {
    console.warn('[EventListeners] Ignoring old chunk:', index, 'current:', chunkCount);
    return;
  }
  // ...
});
```

### 修复4：增加粘贴延迟
**问题**：粘贴太快，系统来不及处理

**修复**：
```rust
// paste_delta 命令中
tokio::time::sleep(tokio::time::Duration::from_millis(50)).await; // 剪贴板更新
keyboard.paste()?;
tokio::time::sleep(tokio::time::Duration::from_millis(100)).await; // 粘贴完成
```

```typescript
// 前端也添加延迟
await invoke('paste_delta', { deltaText: deltaToPost });
await new Promise(resolve => setTimeout(resolve, 50));
```

### 修复5：正确清理监听器
**问题**：监听器没有正确清理，导致重复处理

**修复**：
```typescript
let unlistenChunk: any = null;
let unlistenComplete: any = null;

// ... 创建监听器

// 完成时清理
if (unlistenChunk) {
  unlistenChunk();
}
if (unlistenComplete) {
  unlistenComplete();
}
```

## 调试步骤

### 步骤1：查看详细日志

运行应用后，观察控制台输出：

**正常流程应该是**：
```
[EventListeners] Window closed + Silent mode enabled, processing silently with streaming delta...
[EventListeners] Processing with template: 修正错别字
[EventListeners] Chunk #0, total: 5, new: 5, pending: 5
[EventListeners] Pasting delta (5 chars): "表示层..."
[EventListeners] Chunk #1, total: 10, new: 5, pending: 5
[EventListeners] Pasting delta (5 chars): "打包员..."
...
[EventListeners] Silent streaming completed, total chunks: 20
[EventListeners] Pasting final delta (3 chars): "..."
[EventListeners] Chunk listener cleaned up
[EventListeners] Complete listener cleaned up
```

**异常情况**：
```
❌ [EventListeners] Ignoring old chunk: 5 current: 10
   → 说明收到了重复的chunk

❌ [EventListeners] Ignoring duplicate completion event
   → 说明完成事件被多次触发

❌ [EventListeners] Ignoring chunk after completion
   → 说明完成后还在收到chunk
```

### 步骤2：检查chunk顺序

在日志中查找：
```
[EventListeners] Chunk #0, total: X, new: Y, pending: Z
[EventListeners] Chunk #1, total: X, new: Y, pending: Z
[EventListeners] Chunk #2, total: X, new: Y, pending: Z
```

**检查点**：
- ✅ index应该是连续的：0, 1, 2, 3...
- ✅ total应该是递增的
- ✅ new应该等于本次chunk的长度
- ✅ pending应该累积到BATCH_SIZE(5)后清零

### 步骤3：检查粘贴内容

日志中会显示粘贴的内容：
```
[EventListeners] Pasting delta (5 chars): "表示层..."
```

**检查点**：
- ✅ 每次粘贴的内容应该是连续的
- ✅ 不应该有重复的内容
- ✅ 内容应该按顺序出现

### 步骤4：检查后端日志

后端也会输出日志：
```
DEBUG tauri_ai_assistant_lib::services::qwen_ai: 发送数据块 #0: 5 字符
DEBUG tauri_ai_assistant_lib::commands: 粘贴差量内容: 5 字符
DEBUG tauri_ai_assistant_lib::commands: 差量粘贴完成
```

**检查点**：
- ✅ 每个chunk只应该发送一次
- ✅ 粘贴操作应该完成后才处理下一个

## 可能的问题和解决方案

### 问题1：顺序混乱

**可能原因**：
1. 粘贴太快，系统来不及处理
2. 应用程序处理粘贴的方式特殊

**解决方案**：
1. 增加BATCH_SIZE（减少粘贴频率）
   ```typescript
   const BATCH_SIZE = 10; // 从5改为10
   ```

2. 增加粘贴间隔
   ```typescript
   await invoke('paste_delta', { deltaText: deltaToPost });
   await new Promise(resolve => setTimeout(resolve, 100)); // 从50改为100
   ```

3. 在后端增加延迟
   ```rust
   tokio::time::sleep(tokio::time::Duration::from_millis(150)).await; // 从100改为150
   ```

### 问题2：不停粘贴

**可能原因**：
1. 监听器没有正确清理
2. 有多个监听器在工作
3. 完成事件没有正确触发

**诊断方法**：
```typescript
// 在监听器中添加计数
let chunkListenerCallCount = 0;
let completeListenerCallCount = 0;

unlistenChunk = await listen('stream-chunk', async (event: any) => {
  chunkListenerCallCount++;
  console.log('[DEBUG] Chunk listener call count:', chunkListenerCallCount);
  // ...
});

unlistenComplete = await listen('stream-complete', async () => {
  completeListenerCallCount++;
  console.log('[DEBUG] Complete listener call count:', completeListenerCallCount);
  // ...
});
```

**解决方案**：
1. 确保监听器正确清理
2. 添加全局标记防止重复创建监听器
3. 使用once监听器（只触发一次）

### 问题3：内容重复

**可能原因**：
1. 差量计算错误
2. chunk被重复处理

**诊断方法**：
```typescript
console.log('[DEBUG] Before:', {
  accumulated: accumulatedResponse.length,
  lastPasted: lastPastedLength,
  pending: pendingDelta.length
});

const newContent = accumulatedResponse.substring(lastPastedLength);
pendingDelta += newContent;
lastPastedLength = accumulatedResponse.length;

console.log('[DEBUG] After:', {
  newContent: newContent.length,
  accumulated: accumulatedResponse.length,
  lastPasted: lastPastedLength,
  pending: pendingDelta.length
});
```

## 测试建议

### 测试1：简单文本
```
输入：你好
预期：AI返回的内容应该按顺序出现，无重复
```

### 测试2：表格文本
```
输入：
| 列1 | 列2 | 列3 |
|-----|-----|-----|
| A   | B   | C   |

预期：表格结构保持完整，不乱序
```

### 测试3：长文本
```
输入：一段很长的文字（100+字符）
预期：内容完整，无遗漏，无重复
```

## 临时解决方案

如果问题持续，可以临时使用非流式模式：

1. 修改`eventListeners.ts`，使用`process_silent`而不是`process_silent_streaming`
2. 这样会等待完整响应后一次性粘贴，虽然慢但稳定

## 性能调优参数

可以调整的参数：

| 参数 | 位置 | 当前值 | 建议范围 | 说明 |
|------|------|--------|----------|------|
| BATCH_SIZE | eventListeners.ts | 5 | 3-15 | 批量大小，越大越慢但越稳定 |
| 前端粘贴延迟 | eventListeners.ts | 50ms | 30-200ms | 粘贴后等待时间 |
| 剪贴板延迟 | commands.rs | 50ms | 30-100ms | 写入剪贴板后等待 |
| 粘贴完成延迟 | commands.rs | 100ms | 50-200ms | 粘贴后等待系统处理 |

## 下一步

1. 运行应用并收集详细日志
2. 根据日志判断是哪种问题
3. 应用相应的解决方案
4. 调整性能参数
5. 重新测试

如果问题仍然存在，请提供：
- 完整的控制台日志
- 输入的文本内容
- 实际输出的内容
- 使用的应用程序（记事本/VS Code等）
