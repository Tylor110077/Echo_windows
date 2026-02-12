# 快速测试指南 - Silent Mode 粘贴修复

## 快速测试步骤

### 1. 启动应用
```bash
cd tauri-ai-assistant
npm run tauri dev
```

### 2. 开启 Silent Mode
- 点击右上角齿轮图标
- 开启 "Silent Mode" 开关

### 3. 测试记事本
1. 打开记事本
2. 输入：`hello world`
3. 选中文字
4. 按 `Alt+1`
5. ✅ 文字应该被AI处理后的版本替换

### 4. 测试浏览器
1. 打开浏览器，进入Gmail或任何文本框
2. 输入一段文字并选中
3. 按 `Alt+1`
4. ✅ 文字应该被自动替换

### 5. 测试VS Code
1. 打开VS Code
2. 输入代码并选中
3. 按 `Alt+3`
4. ✅ 代码应该被自动替换

## 预期行为

### Silent Mode 开启
- 按 Alt+1~5 → **不打开窗口**
- 选中文字自动被AI处理后的版本替换
- 整个过程约1-3秒（取决于AI响应速度）

### Silent Mode 关闭
- 按 Alt+1~5 → **打开窗口**
- 模板插入到输入框
- 用户可以编辑后再提交

## 查看日志

终端应该显示：
```
[INFO] Command: process_silent called
[DEBUG] 开始模拟 Ctrl+V 按键
[INFO] 成功模拟 Ctrl+V 按键
[INFO] Silent process completed with auto-paste
```

## 如果不工作

1. 检查 Silent Mode 是否开启
2. 确认文字已选中
3. 查看终端日志
4. 手动按 Ctrl+V 验证剪贴板内容
5. 尝试增加等待时间（见 SILENT_MODE_FIX.md）

## 修复内容

- ✅ 增加100ms焦点返回等待
- ✅ 增加按键延迟从10ms到50ms
- ✅ 粘贴后额外等待50ms
- ✅ 总共增加约300ms延迟

## 详细文档

- `SILENT_MODE_FIX.md` - 完整修复说明
- `SILENT_MODE.md` - 功能文档
- `SILENT_MODE_TEST.md` - 测试报告
