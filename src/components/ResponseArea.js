import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useEffect, useState } from 'react';
import { useStore } from '../store';
import { MarkdownRenderer } from './MarkdownRenderer';
import '../styles/markdown.css';
export function ResponseArea() {
    // Subscribe to all necessary state to ensure re-renders
    const sessions = useStore(state => state.sessions);
    const currentSessionId = useStore(state => state.currentSessionId);
    const isStreaming = useStore(state => state.isStreaming);
    const error = useStore(state => state.error);
    const sessionKey = useStore(state => state.sessionKey);
    const streamingSessionId = useStore(state => state.streamingSessionId);
    const currentResponse = useStore(state => state.currentResponse);
    const responseRef = useRef(null);
    const [autoScroll, setAutoScroll] = useState(true);
    const lastStreamingState = useRef(false);
    const [displayedReady, setDisplayedReady] = useState('');
    const [displayedHint, setDisplayedHint] = useState('');
    const [showCursor, setShowCursor] = useState(true);
    // Get current session from sessions array
    const currentSession = sessions.find(s => s.id === currentSessionId);
    const messages = currentSession?.messages || [];
    // 检查当前会话是否正在流式输出
    const isCurrentSessionStreaming = streamingSessionId === currentSessionId && isStreaming;
    const readyText = 'Ready Echo';
    const hintText = 'Silent Reflection·Fluent Creation';
    // Typewriter effect for "Ready" text
    useEffect(() => {
        setDisplayedReady('');
        setDisplayedHint('');
        let currentIndex = 0;
        let typeInterval;
        let hintInterval;
        let hintTimeout;
        typeInterval = window.setInterval(() => {
            if (currentIndex <= readyText.length) {
                setDisplayedReady(readyText.slice(0, currentIndex));
                currentIndex++;
            }
            else {
                if (typeInterval)
                    clearInterval(typeInterval);
                // Start typing hint text after Ready is complete
                hintTimeout = window.setTimeout(() => {
                    let hintIndex = 0;
                    hintInterval = window.setInterval(() => {
                        if (hintIndex <= hintText.length) {
                            setDisplayedHint(hintText.slice(0, hintIndex));
                            hintIndex++;
                        }
                        else {
                            if (hintInterval)
                                clearInterval(hintInterval);
                        }
                    }, 50);
                }, 200); // 200ms delay before hint
            }
        }, 80); // 80ms per character for Ready
        return () => {
            if (typeInterval)
                clearInterval(typeInterval);
            if (hintInterval)
                clearInterval(hintInterval);
            if (hintTimeout)
                clearTimeout(hintTimeout);
        };
    }, [sessionKey]); // Reset when session changes
    // Cursor blink effect
    useEffect(() => {
        const cursorInterval = setInterval(() => {
            setShowCursor(prev => !prev);
        }, 530); // Blink every 530ms
        return () => clearInterval(cursorInterval);
    }, []);
    // 当开始新的流式响应时，重新启用自动滚动
    useEffect(() => {
        if (isStreaming && !lastStreamingState.current) {
            // 从非流式状态变为流式状态，说明开始了新的回答
            setAutoScroll(true);
        }
        lastStreamingState.current = isStreaming;
    }, [isStreaming]);
    // 只在自动滚动启用时才滚动到底部
    useEffect(() => {
        if (autoScroll && responseRef.current) {
            responseRef.current.scrollTo({
                top: responseRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    }, [messages, autoScroll]);
    // 监听用户滚动事件
    const handleScroll = () => {
        if (!responseRef.current)
            return;
        const { scrollTop, scrollHeight, clientHeight } = responseRef.current;
        const isAtBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 10;
        // 如果用户向上滚动（不在底部），禁用自动滚动
        if (!isAtBottom) {
            setAutoScroll(false);
        }
        else {
            // 如果用户滚动到底部，重新启用自动滚动
            setAutoScroll(true);
        }
    };
    const hasContent = messages.length > 0;
    return (_jsxs("div", { className: "overflow-hidden relative", style: {
            background: 'transparent',
            flex: '1 1 auto',
            minHeight: 0
        }, children: [isStreaming && (_jsxs(_Fragment, { children: [_jsx("div", { className: "absolute inset-0 pointer-events-none z-10", style: {
                            background: 'linear-gradient(to bottom, transparent 50%, rgba(46, 74, 41, 0.03) 50%)',
                            backgroundSize: '100% 4px',
                            animation: 'crt-flicker 0.15s infinite'
                        } }), _jsx("div", { className: "absolute inset-0 pointer-events-none z-10", style: {
                            background: 'linear-gradient(to bottom, rgba(46, 74, 41, 0.1) 0%, transparent 5%, transparent 95%, rgba(46, 74, 41, 0.1) 100%)',
                            animation: 'crt-scan 8s linear infinite'
                        } })] })), _jsx("div", { ref: responseRef, className: "h-full overflow-y-auto relative", style: { paddingLeft: '53px', paddingRight: '53px', paddingTop: '12px' }, onScroll: handleScroll, children: error ? (_jsx("div", { className: "p-4 rounded-xl animate-in glass-panel", style: {
                        background: 'rgba(220, 38, 38, 0.15)',
                        borderColor: 'rgba(220, 38, 38, 0.3)'
                    }, children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("svg", { className: "w-5 h-5 flex-shrink-0", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", style: { color: '#dc2626' }, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 1.5, d: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }), _jsxs("div", { className: "flex-1", children: [_jsx("p", { className: "text-sm font-medium mb-1", style: { color: '#fca5a5' }, children: "Error" }), _jsx("p", { className: "text-sm", style: { color: '#fecaca' }, children: error })] })] }) })) : hasContent ? (_jsxs("div", { className: "space-y-6", children: [messages.map((message) => (_jsx("div", { className: "animate-in", children: message.role === 'user' ? (_jsxs("div", { className: "block", style: {
                                    color: '#e8f5e3',
                                    background: 'rgba(46, 74, 41, 0.2)',
                                    border: '1px solid rgba(46, 74, 41, 0.3)',
                                    borderRadius: '12px',
                                    paddingLeft: '16px',
                                    paddingRight: '16px',
                                    paddingTop: '10px',
                                    paddingBottom: '10px',
                                    marginBottom: '12px',
                                    maxWidth: '80%',
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                    fontSize: '13px'
                                }, children: [_jsx("span", { style: { color: '#a8c9a0', fontWeight: '600', marginRight: '8px', fontSize: '12px' }, children: "You:" }), message.content] })) : (_jsx("div", { style: { marginTop: '12px' }, children: _jsx(MarkdownRenderer, { content: message.content, isStreaming: false }) })) }, message.id))), isCurrentSessionStreaming && currentResponse && (_jsx("div", { className: "animate-in", style: { marginTop: '12px' }, children: _jsx(MarkdownRenderer, { content: currentResponse, isStreaming: true }) }))] })) : (_jsxs("div", { className: "flex flex-col items-center justify-center h-full select-none", children: [_jsx("div", { className: "w-12 h-12 mb-6 rounded-full flex items-center justify-center glass-panel", style: {
                                background: 'rgba(46, 74, 41, 0.15)',
                                borderColor: 'rgba(46, 74, 41, 0.25)'
                            }, children: _jsx("svg", { className: "w-6 h-6", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 1.5, style: { color: '#6b8566' }, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" }) }) }), _jsxs("p", { className: "text-sm font-medium mb-2", style: {
                                color: '#a8c9a0',
                                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
                                textShadow: '0 0 8px rgba(168, 201, 160, 0.4)',
                                animation: 'text-glow-pulse 2s ease-in-out infinite'
                            }, children: [displayedReady, displayedReady.length < readyText.length && showCursor && (_jsx("span", { style: {
                                        display: 'inline-block',
                                        width: '2px',
                                        height: '0.9em',
                                        marginLeft: '2px',
                                        background: '#a8c9a0',
                                        verticalAlign: 'middle',
                                        boxShadow: '0 0 8px rgba(168, 201, 160, 0.6)',
                                        animation: 'crt-flicker 0.15s infinite'
                                    } }))] }), _jsxs("div", { className: "text-xs relative", style: {
                                color: '#6b8566',
                                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
                                textShadow: '0 0 8px rgba(107, 133, 102, 0.4)',
                                animation: 'text-glow-pulse-subtle 2.2s ease-in-out infinite'
                            }, children: [displayedHint, displayedReady.length >= readyText.length && displayedHint.length < hintText.length && showCursor && (_jsx("span", { style: {
                                        display: 'inline-block',
                                        width: '2px',
                                        height: '0.9em',
                                        marginLeft: '2px',
                                        background: '#6b8566',
                                        verticalAlign: 'middle',
                                        boxShadow: '0 0 8px rgba(107, 133, 102, 0.6)',
                                        animation: 'crt-flicker 0.15s infinite'
                                    } }))] })] })) }), _jsx("style", { children: `
        @keyframes crt-scan {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(100%);
          }
        }
        
        @keyframes crt-flicker {
          0% {
            opacity: 0.95;
          }
          50% {
            opacity: 1;
          }
          100% {
            opacity: 0.95;
          }
        }
        
        @keyframes text-glow-pulse {
          0%, 100% {
            text-shadow: 
              0 0 8px rgba(168, 201, 160, 0.4),
              0 0 16px rgba(168, 201, 160, 0.2),
              0 0 24px rgba(168, 201, 160, 0.1);
            filter: brightness(1);
          }
          50% {
            text-shadow: 
              0 0 12px rgba(168, 201, 160, 0.8),
              0 0 24px rgba(168, 201, 160, 0.5),
              0 0 36px rgba(168, 201, 160, 0.3),
              0 0 48px rgba(168, 201, 160, 0.15);
            filter: brightness(1.15);
          }
        }
        
        @keyframes text-glow-pulse-subtle {
          0%, 100% {
            text-shadow: 
              0 0 8px rgba(107, 133, 102, 0.4),
              0 0 16px rgba(107, 133, 102, 0.2);
            filter: brightness(1);
          }
          50% {
            text-shadow: 
              0 0 12px rgba(107, 133, 102, 0.7),
              0 0 24px rgba(107, 133, 102, 0.4),
              0 0 36px rgba(107, 133, 102, 0.2);
            filter: brightness(1.12);
          }
        }
      ` })] }));
}
