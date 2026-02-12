import { listen } from '@tauri-apps/api/event';
import { useStore } from './store';
/**
 * Store unlisten functions for cleanup
 */
let unlistenFunctions = [];
/**
 * Track last processed chunk index to prevent duplicates
 */
let lastProcessedChunkIndex = -1;
/**
 * Track last template application to prevent duplicates
 */
let lastTemplateApplication = null;
const TEMPLATE_DEBOUNCE_MS = 500; // 500ms内不重复应用同一模板
/**
 * Setup all event listeners for the application
 *
 * This function sets up listeners for:
 * - hotkey-triggered: When user presses global hotkeys
 * - stream-chunk: When receiving streaming response chunks
 * - stream-complete: When streaming response completes
 * - error-occurred: When errors occur in the backend
 * - mode-changed: When mode changes
 *
 * Requirements: 4.1, 4.2, 5.3, 5.4, 6.5
 */
export async function setupEventListeners() {
    // 先清理已存在的监听器，防止重复
    cleanupEventListeners();
    console.log('[EventListeners] Setting up event listeners...');
    // Listen for hotkey triggered events
    const unlistenHotkey = await listen('hotkey-triggered', (event) => {
        console.log('[EventListeners] Hotkey triggered:', event.payload.mode);
        const { mode, clipboard_text } = event.payload;
        // Reset chunk index tracker when starting new session
        lastProcessedChunkIndex = -1;
        // Reset all state at once to avoid flash of old content
        useStore.getState().reset();
        // Then set mode
        useStore.getState().setMode(mode);
        // Handle clipboard text - always set it for chat mode
        if (clipboard_text) {
            console.log('[EventListeners] Setting clipboard text, length:', clipboard_text.length);
            console.log('[EventListeners] First 100 chars:', clipboard_text.substring(0, 100));
            console.log('[EventListeners] Last 100 chars:', clipboard_text.substring(Math.max(0, clipboard_text.length - 100)));
            useStore.getState().setInputText(clipboard_text);
        }
    });
    unlistenFunctions.push(unlistenHotkey);
    // Listen for streaming response chunks
    const unlistenStreamChunk = await listen('stream-chunk', (event) => {
        const { chunk, index } = event.payload;
        // Prevent duplicate processing - only process if this is a new chunk
        if (index <= lastProcessedChunkIndex) {
            console.warn('[EventListeners] Skipping duplicate chunk:', index, 'last processed:', lastProcessedChunkIndex);
            return;
        }
        console.log('[EventListeners] Stream chunk received, index:', index);
        lastProcessedChunkIndex = index;
        useStore.getState().appendCurrentResponse(chunk);
        useStore.getState().setIsStreaming(true);
    });
    unlistenFunctions.push(unlistenStreamChunk);
    // Listen for streaming response complete
    const unlistenStreamComplete = await listen('stream-complete', (event) => {
        console.log('[EventListeners] Stream complete, total chunks:', event.payload.total_chunks);
        useStore.getState().completeCurrentResponse(); // 将当前响应移到消息列表
        useStore.getState().setIsStreaming(false);
        lastProcessedChunkIndex = -1; // 重置索引，准备下一次响应
    });
    unlistenFunctions.push(unlistenStreamComplete);
    // Listen for error events
    const unlistenError = await listen('error-occurred', (event) => {
        console.log('[EventListeners] Error occurred:', event.payload.message);
        const { message } = event.payload;
        useStore.getState().setError(message);
        useStore.getState().setIsStreaming(false);
    });
    unlistenFunctions.push(unlistenError);
    // Listen for mode changed events
    const unlistenModeChanged = await listen('mode-changed', (event) => {
        console.log('[EventListeners] Mode changed:', event.payload.mode);
        const { mode } = event.payload;
        useStore.getState().setMode(mode);
    });
    unlistenFunctions.push(unlistenModeChanged);
    // Listen for template hotkey events (Alt+1~5)
    const unlistenTemplateHotkey = await listen('template-hotkey-triggered', async (event) => {
        console.log('[EventListeners] Template hotkey triggered:', event.payload.template_index);
        const { template_index } = event.payload;
        // 防抖：检查是否在短时间内重复触发同一模板
        const now = Date.now();
        if (lastTemplateApplication &&
            lastTemplateApplication.index === template_index &&
            now - lastTemplateApplication.timestamp < TEMPLATE_DEBOUNCE_MS) {
            console.warn('[EventListeners] Ignoring duplicate template application:', template_index);
            return;
        }
        // 记录本次应用
        lastTemplateApplication = { index: template_index, timestamp: now };
        const store = useStore.getState();
        // 检查窗口是否可见
        const { getCurrentWindow } = await import('@tauri-apps/api/window');
        const currentWindow = getCurrentWindow();
        const isVisible = await currentWindow.isVisible();
        console.log('[EventListeners] Window visible:', isVisible, 'Silent mode:', store.silentMode);
        // 决策逻辑：
        // 1. 如果窗口已打开 → 直接插入模板（不读取剪贴板，避免后端的Ctrl+C操作）
        // 2. 如果窗口关闭 + Silent Mode开启 → 静默处理
        // 3. 如果窗口关闭 + Silent Mode关闭 → 打开窗口并插入模板
        if (isVisible) {
            // 窗口已打开：直接插入模板到输入框，不读取剪贴板
            // 后端的Ctrl+C操作会执行，但我们忽略它
            console.log('[EventListeners] Window is open, inserting template only (ignoring clipboard)...');
            store.applyPromptTemplate(template_index);
            return; // 立即返回，不执行后续的剪贴板读取逻辑
        }
        else if (store.silentMode) {
            // 窗口关闭 + Silent Mode开启：静默处理（流式差量追加）
            console.log('[EventListeners] Window closed + Silent mode enabled, processing silently with streaming delta...');
            try {
                // 获取剪贴板内容（选中的文本）
                const { invoke } = await import('@tauri-apps/api/core');
                const selectedText = await invoke('get_clipboard_text');
                if (!selectedText || selectedText.trim().length === 0) {
                    console.warn('[EventListeners] No text selected');
                    return;
                }
                // 获取模板内容
                const template = store.promptTemplates[template_index];
                if (!template) {
                    console.warn('[EventListeners] Template not found:', template_index);
                    return;
                }
                console.log('[EventListeners] Processing with template:', template.label);
                // 1. 初始化：删除选中的文本，让光标停在原位
                await invoke('delete_selection').catch(err => {
                    console.error('[EventListeners] Failed to delete selection:', err);
                });
                // 等待删除完成
                await new Promise(resolve => setTimeout(resolve, 100));
                // 2. 状态追踪
                let accumulatedResponse = ''; // 累积的完整响应
                let lastPastedLength = 0; // 上次已粘贴的字符数
                let chunkCount = 0;
                const BATCH_SIZE = 5; // 每5个字符聚合一次粘贴
                let pendingDelta = ''; // 待粘贴的差量内容
                let isProcessing = false; // 防止重复处理
                let isCompleted = false; // 标记是否已完成
                let unlistenChunk = null;
                let unlistenComplete = null;
                // 监听流式chunk事件
                const { listen } = await import('@tauri-apps/api/event');
                unlistenChunk = await listen('stream-chunk', async (event) => {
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
                    accumulatedResponse += chunk;
                    chunkCount = index + 1;
                    // 3. 差量提取：只截取比上次多出来的部分
                    const newContent = accumulatedResponse.substring(lastPastedLength);
                    pendingDelta += newContent;
                    lastPastedLength = accumulatedResponse.length; // 立即更新，防止重复计算
                    console.log('[EventListeners] Chunk #' + index +
                        ', total: ' + accumulatedResponse.length +
                        ', new: ' + newContent.length +
                        ', pending: ' + pendingDelta.length);
                    // 4. 性能优化：聚合多个字符后再粘贴
                    if (pendingDelta.length >= BATCH_SIZE && !isProcessing) {
                        isProcessing = true;
                        const deltaToPost = pendingDelta;
                        pendingDelta = ''; // 清空待粘贴内容
                        console.log('[EventListeners] Pasting delta (' + deltaToPost.length + ' chars): "' + deltaToPost.substring(0, 20) + '..."');
                        // 5. 循环执行：写入剪贴板并粘贴差量
                        try {
                            await invoke('paste_delta', { deltaText: deltaToPost });
                            // 添加延迟，让系统有时间处理粘贴
                            await new Promise(resolve => setTimeout(resolve, 50));
                        }
                        catch (err) {
                            console.error('[EventListeners] Failed to paste delta:', err);
                        }
                        isProcessing = false;
                    }
                });
                // 监听完成事件
                unlistenComplete = await listen('stream-complete', async () => {
                    if (isCompleted) {
                        console.warn('[EventListeners] Ignoring duplicate completion event');
                        return;
                    }
                    isCompleted = true;
                    console.log('[EventListeners] Silent streaming completed, total chunks:', chunkCount);
                    // 等待最后一次粘贴完成
                    let waitCount = 0;
                    while (isProcessing && waitCount < 20) {
                        await new Promise(resolve => setTimeout(resolve, 50));
                        waitCount++;
                    }
                    // 粘贴剩余的差量内容
                    if (pendingDelta.length > 0) {
                        console.log('[EventListeners] Pasting final delta (' + pendingDelta.length + ' chars): "' + pendingDelta.substring(0, 20) + '..."');
                        try {
                            await invoke('paste_delta', { deltaText: pendingDelta });
                        }
                        catch (err) {
                            console.error('[EventListeners] Failed to paste final delta:', err);
                        }
                    }
                    // 清理监听器
                    if (unlistenChunk) {
                        unlistenChunk();
                        console.log('[EventListeners] Chunk listener cleaned up');
                    }
                    if (unlistenComplete) {
                        unlistenComplete();
                        console.log('[EventListeners] Complete listener cleaned up');
                    }
                    console.log('[EventListeners] All streaming listeners cleaned up');
                });
                // 调用流式静默处理
                await invoke('process_silent_streaming', {
                    selectedText,
                    promptTemplate: template.content,
                    model: store.currentModel,
                    apiKey: store.apiKey || ''
                });
            }
            catch (error) {
                console.error('[EventListeners] Silent streaming failed:', error);
            }
        }
        else {
            // 窗口关闭 + Silent Mode关闭：打开窗口并插入模板+选中文字
            console.log('[EventListeners] Window closed + Silent mode disabled, showing window with template and selected text...');
            try {
                const { invoke } = await import('@tauri-apps/api/core');
                // 先显示窗口
                await invoke('show_window', { mode: 'chat' }).catch(console.error);
                // 显式设置mode，确保不会是undefined
                store.setMode('chat');
                // 等待窗口完全显示
                await new Promise(resolve => setTimeout(resolve, 100));
                // 确保有一个有效的会话
                const currentSession = store.getCurrentSession();
                if (!currentSession) {
                    console.error('[EventListeners] No current session, creating new one');
                    store.createNewSession();
                }
                // 获取剪贴板内容（选中的文本）
                const selectedText = await invoke('get_clipboard_text');
                // 获取模板内容
                const template = store.promptTemplates[template_index];
                if (!template) {
                    console.warn('[EventListeners] Template not found:', template_index);
                    return;
                }
                // 组合模板和选中文字
                let combinedText = template.content;
                if (selectedText && selectedText.trim().length > 0) {
                    combinedText = `${template.content}\n\n${selectedText}`;
                    console.log('[EventListeners] Combined template with selected text, total length:', combinedText.length);
                }
                else {
                    console.log('[EventListeners] No selected text, using template only');
                }
                // 设置输入框内容
                store.setInputText(combinedText);
                console.log('[EventListeners] Window shown and input text set');
            }
            catch (error) {
                console.error('[EventListeners] Failed to show window with template:', error);
                // 如果失败，至少插入模板
                store.applyPromptTemplate(template_index);
                const { invoke } = await import('@tauri-apps/api/core');
                await invoke('show_window', { mode: 'chat' }).catch(console.error);
            }
        }
    });
    unlistenFunctions.push(unlistenTemplateHotkey);
    console.log('[EventListeners] All event listeners set up successfully');
}
/**
 * Cleanup all event listeners
 *
 * Call this function when the component unmounts to prevent memory leaks
 */
export function cleanupEventListeners() {
    console.log('[EventListeners] Cleaning up event listeners, count:', unlistenFunctions.length);
    unlistenFunctions.forEach(unlisten => unlisten());
    unlistenFunctions = [];
    lastProcessedChunkIndex = -1; // Reset chunk tracker
    lastTemplateApplication = null; // Reset template debounce
}
