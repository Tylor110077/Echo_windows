import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useStore } from '../store';
export function InputArea() {
    const { inputText, setInputText, isStreaming, mode, getCurrentSession, currentModel } = useStore();
    const textareaRef = useRef(null);
    const [showTemplateEffect, setShowTemplateEffect] = useState(false);
    // Auto-resize textarea based on content
    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea)
            return;
        // Calculate new height with min and max constraints
        const minHeight = 48; // 初始较小的高度
        const maxHeight = 180; // 最大180px，大约7-8行，为AI回答留出更多空间
        // Reset to minHeight to get accurate scrollHeight
        textarea.style.height = `${minHeight}px`;
        // Get the actual content height
        const scrollHeight = textarea.scrollHeight;
        // Apply constraints
        const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);
        textarea.style.height = `${newHeight}px`;
    }, [inputText]);
    // 监听inputText变化，检测模板插入
    const prevInputTextRef = useRef(inputText);
    useEffect(() => {
        const prevLength = prevInputTextRef.current.length;
        const currentLength = inputText.length;
        // 如果文本突然增加了很多（可能是模板插入），显示特效
        if (currentLength > prevLength && currentLength - prevLength > 10) {
            setShowTemplateEffect(true);
            setTimeout(() => setShowTemplateEffect(false), 400);
        }
        prevInputTextRef.current = inputText;
    }, [inputText]);
    // 注意：Alt+数字键由全局快捷键处理（在eventListeners.ts中）
    const handleSubmit = async () => {
        if (!inputText.trim() || isStreaming)
            return;
        const userInput = inputText;
        const currentSession = getCurrentSession();
        if (!currentSession) {
            console.error('[InputArea] No current session found');
            useStore.getState().setError('会话不存在，请重试');
            return;
        }
        // 确保mode有值，默认为'chat'
        const currentMode = mode || 'chat';
        console.log('[InputArea] Submitting with mode:', currentMode, 'model:', currentModel);
        // 立即清空输入框，允许用户继续输入
        setInputText('');
        // 记录正在流式输出的会话ID
        useStore.getState().setStreamingSessionId(currentSession.id);
        try {
            // 构建对话历史：使用当前会话的消息（在添加新消息之前）
            const history = currentSession.messages.map(msg => ({
                role: msg.role,
                content: msg.content
            }));
            console.log('[InputArea] History length:', history.length, 'Input length:', userInput.length);
            // 添加用户消息到历史
            useStore.getState().addMessage('user', userInput);
            await invoke('submit_input', {
                input: userInput,
                mode: currentMode,
                history,
                model: currentModel, // 传递当前选中的模型
                apiKey: useStore.getState().apiKey || '' // 传递API key
            });
            // 在清空输入后重新聚焦到textarea
            setTimeout(() => {
                textareaRef.current?.focus();
            }, 0);
        }
        catch (error) {
            console.error('Failed to submit input:', error);
            useStore.getState().setError('提交失败，请重试');
            useStore.getState().setStreamingSessionId(null);
        }
    };
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
        else if (e.key === 'Escape') {
            // 在隐藏窗口前，保存当前正在流式输出的内容
            const store = useStore.getState();
            if (store.currentResponse && store.streamingSessionId) {
                store.completeCurrentResponse();
            }
            invoke('hide_window').catch(console.error);
        }
    };
    const isSubmitDisabled = !inputText.trim() || isStreaming;
    return (_jsxs("div", { className: "p-6 border-t glass-panel", style: {
            borderColor: 'rgba(46, 74, 41, 0.2)',
            borderRadius: '0 0 16px 16px',
            position: 'relative',
            background: 'linear-gradient(180deg, rgba(26, 25, 22, 0.3) 0%, rgba(26, 25, 22, 0.5) 100%)',
            paddingBottom: '20px'
        }, children: [_jsx("div", { style: {
                    paddingLeft: '20px',
                    paddingRight: '20px',
                    paddingTop: '10px',
                    paddingBottom: '5px'
                }, children: _jsxs("div", { className: "relative overflow-hidden transition-smooth", style: {
                        background: showTemplateEffect
                            ? 'linear-gradient(135deg, rgba(46, 74, 41, 0.25) 0%, rgba(46, 74, 41, 0.15) 100%)'
                            : 'linear-gradient(135deg, rgba(26, 25, 22, 0.8) 0%, rgba(26, 25, 22, 0.6) 100%)',
                        border: showTemplateEffect
                            ? '1px solid rgba(90, 148, 73, 0.5)'
                            : '1px solid rgba(46, 74, 41, 0.3)',
                        borderRadius: '12px',
                        transition: 'all 0.3s ease',
                        boxShadow: showTemplateEffect
                            ? '0 0 20px rgba(90, 148, 73, 0.3), inset 0 2px 4px rgba(0, 0, 0, 0.2)'
                            : '0 2px 8px rgba(0, 0, 0, 0.15), inset 0 1px 2px rgba(0, 0, 0, 0.1)'
                    }, children: [_jsx("div", { style: {
                                position: 'absolute',
                                top: 0,
                                left: '20px',
                                right: '20px',
                                height: '1px',
                                background: 'linear-gradient(90deg, transparent 0%, rgba(90, 148, 73, 0.3) 50%, transparent 100%)',
                                pointerEvents: 'none'
                            } }), _jsx("textarea", { ref: textareaRef, value: inputText, onChange: (e) => setInputText(e.target.value), onKeyDown: handleKeyDown, placeholder: "Type your message here...", disabled: false, className: "w-full bg-transparent resize-none focus:outline-none text-sm leading-relaxed transition-smooth", style: {
                                color: '#e8f5e3',
                                minHeight: '48px',
                                maxHeight: '180px',
                                paddingLeft: '20px',
                                paddingRight: '20px',
                                paddingTop: '16px',
                                paddingBottom: '12px',
                                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
                                boxSizing: 'border-box'
                            }, autoFocus: true, spellCheck: false }), _jsxs("div", { className: "flex justify-between items-center border-t", style: {
                                borderColor: 'rgba(46, 74, 41, 0.2)',
                                background: 'linear-gradient(180deg, rgba(26, 25, 22, 0.4) 0%, rgba(26, 25, 22, 0.6) 100%)',
                                paddingLeft: '16px',
                                paddingRight: '12px',
                                paddingTop: '10px',
                                paddingBottom: '10px'
                            }, children: [_jsxs("div", { style: {
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }, children: [_jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", style: { color: '#6b8566', opacity: 0.6 }, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" }) }), _jsxs("span", { className: "text-xs font-mono", style: {
                                                color: '#6b8566',
                                                fontSize: '11px',
                                                fontWeight: '500'
                                            }, children: [inputText.length, " / 2000"] })] }), _jsxs("button", { onClick: handleSubmit, disabled: isSubmitDisabled, className: "flex items-center justify-center gap-2 text-xs font-medium transition-smooth", style: {
                                        background: isSubmitDisabled
                                            ? 'rgba(46, 74, 41, 0.2)'
                                            : 'linear-gradient(135deg, rgba(90, 148, 73, 0.7) 0%, rgba(74, 122, 63, 0.7) 100%)',
                                        color: isSubmitDisabled ? '#6b8566' : '#e8f5e3',
                                        border: isSubmitDisabled
                                            ? '1px solid rgba(46, 74, 41, 0.3)'
                                            : '1px solid rgba(90, 148, 73, 0.5)',
                                        cursor: isSubmitDisabled ? 'not-allowed' : 'pointer',
                                        opacity: isSubmitDisabled ? 0.5 : 1,
                                        borderRadius: '8px',
                                        paddingLeft: '14px',
                                        paddingRight: '14px',
                                        paddingTop: '7px',
                                        paddingBottom: '7px',
                                        boxShadow: isSubmitDisabled
                                            ? 'none'
                                            : '0 2px 6px rgba(0, 0, 0, 0.2)',
                                        textShadow: isSubmitDisabled ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.3)',
                                        fontWeight: '600',
                                        letterSpacing: '0.3px'
                                    }, onMouseEnter: (e) => {
                                        if (!isSubmitDisabled) {
                                            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(90, 148, 73, 0.85) 0%, rgba(74, 122, 63, 0.85) 100%)';
                                            e.currentTarget.style.transform = 'translateY(-1px)';
                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(90, 148, 73, 0.3)';
                                        }
                                    }, onMouseLeave: (e) => {
                                        if (!isSubmitDisabled) {
                                            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(90, 148, 73, 0.7) 0%, rgba(74, 122, 63, 0.7) 100%)';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.2)';
                                        }
                                    }, children: [_jsx("span", { style: { fontSize: '12px' }, children: isStreaming ? 'Sending' : 'Send' }), isStreaming ? (_jsx("div", { style: {
                                                width: '4px',
                                                height: '4px',
                                                borderRadius: '50%',
                                                background: '#e8f5e3',
                                                animation: 'pulse-subtle 1s ease-in-out infinite'
                                            } })) : (_jsx("svg", { width: "14", height: "14", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2.5, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M13 7l5 5m0 0l-5 5m5-5H6" }) }))] })] })] }) }), _jsx("style", { children: `
        @keyframes fadeInOut {
          0% {
            opacity: 0;
            transform: translateX(-50%) translateY(5px);
          }
          20% {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
          80% {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateX(-50%) translateY(-5px);
          }
        }
        
        @keyframes pulse-subtle {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      ` })] }));
}
