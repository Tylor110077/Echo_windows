import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
import { useStore } from '../store';
export function SessionTabs() {
    const { sessions, currentSessionId, switchSession, createNewSession, deleteSession, streamingSessionId } = useStore();
    const containerRef = useRef(null);
    const currentTabRef = useRef(null);
    // 快捷键支持 Ctrl + 1-5
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.ctrlKey && e.key >= '1' && e.key <= '5') {
                e.preventDefault();
                const index = parseInt(e.key) - 1;
                if (sessions[index]) {
                    switchSession(sessions[index].id);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [sessions, switchSession]);
    // 自动滚动到当前选中的session
    useEffect(() => {
        if (currentTabRef.current && containerRef.current) {
            currentTabRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'center'
            });
        }
    }, [currentSessionId]);
    return (_jsxs("div", { ref: containerRef, className: "flex items-center border-b session-tabs-container", style: {
            gap: '6px',
            paddingLeft: '20px',
            paddingRight: '20px',
            paddingTop: '6px',
            paddingBottom: '6px',
            borderColor: 'rgba(46, 74, 41, 0.2)',
            background: 'linear-gradient(180deg, rgba(26, 25, 22, 0.4) 0%, rgba(26, 25, 22, 0.6) 100%)',
            backdropFilter: 'blur(8px)',
            overflowX: 'auto',
            overflowY: 'hidden',
            position: 'relative'
        }, children: [_jsx("div", { style: {
                    position: 'absolute',
                    top: 0,
                    left: '20px',
                    right: '20px',
                    height: '1px',
                    background: 'linear-gradient(90deg, transparent 0%, rgba(90, 148, 73, 0.2) 50%, transparent 100%)',
                    pointerEvents: 'none'
                } }), _jsx("style", { children: `
        .session-tabs-container::-webkit-scrollbar {
          height: 5px;
        }
        .session-tabs-container::-webkit-scrollbar-track {
          background: rgba(26, 25, 22, 0.3);
          borderRadius: 3px;
        }
        .session-tabs-container::-webkit-scrollbar-thumb {
          background: linear-gradient(90deg, rgba(46, 74, 41, 0.4) 0%, rgba(90, 148, 73, 0.4) 100%);
          border-radius: 3px;
        }
        .session-tabs-container::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(90deg, rgba(46, 74, 41, 0.6) 0%, rgba(90, 148, 73, 0.6) 100%);
        }
      ` }), sessions.map((session, index) => (_jsxs("div", { ref: session.id === currentSessionId ? currentTabRef : null, className: "transition-smooth", style: {
                    padding: '4px 8px 4px 10px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: '600',
                    background: session.id === currentSessionId
                        ? 'linear-gradient(135deg, rgba(90, 148, 73, 0.25) 0%, rgba(74, 122, 63, 0.25) 100%)'
                        : 'rgba(26, 25, 22, 0.5)',
                    color: session.id === currentSessionId
                        ? '#e8f5e3'
                        : '#6b8566',
                    border: session.id === currentSessionId
                        ? '1px solid rgba(90, 148, 73, 0.4)'
                        : '1px solid rgba(46, 74, 41, 0.25)',
                    cursor: 'pointer',
                    maxWidth: '160px',
                    minHeight: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: session.id === currentSessionId
                        ? '0 2px 8px rgba(90, 148, 73, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.05)'
                        : '0 1px 3px rgba(0, 0, 0, 0.1)',
                    position: 'relative',
                    overflow: 'hidden'
                }, onClick: () => switchSession(session.id), onMouseEnter: (e) => {
                    if (session.id !== currentSessionId) {
                        e.currentTarget.style.background = 'rgba(46, 74, 41, 0.2)';
                        e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.35)';
                        e.currentTarget.style.transform = 'translateY(-1px)';
                    }
                }, onMouseLeave: (e) => {
                    if (session.id !== currentSessionId) {
                        e.currentTarget.style.background = 'rgba(26, 25, 22, 0.5)';
                        e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.25)';
                        e.currentTarget.style.transform = 'translateY(0)';
                    }
                }, title: `${session.title} (Ctrl+${index + 1})`, children: [session.id === currentSessionId && (_jsx("div", { style: {
                            position: 'absolute',
                            left: 0,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '3px',
                            height: '60%',
                            background: 'linear-gradient(180deg, rgba(90, 148, 73, 0.8) 0%, rgba(90, 148, 73, 0.4) 100%)',
                            borderRadius: '0 2px 2px 0',
                            boxShadow: '0 0 8px rgba(90, 148, 73, 0.5)'
                        } })), _jsx("span", { style: {
                            flex: 1,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            lineHeight: '1.2',
                            textShadow: session.id === currentSessionId
                                ? '0 0 8px rgba(168, 201, 160, 0.3)'
                                : 'none'
                        }, children: session.title }), sessions.length > 1 && streamingSessionId !== session.id && (_jsx("button", { onClick: (e) => {
                            e.stopPropagation();
                            deleteSession(session.id);
                        }, className: "transition-smooth", style: {
                            padding: '2px',
                            borderRadius: '3px',
                            background: 'rgba(26, 25, 22, 0.6)',
                            color: '#6b8566',
                            border: '1px solid rgba(46, 74, 41, 0.2)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '14px',
                            height: '14px',
                            opacity: 0.6,
                            flexShrink: 0
                        }, onMouseEnter: (e) => {
                            e.currentTarget.style.background = 'rgba(220, 38, 38, 0.2)';
                            e.currentTarget.style.borderColor = 'rgba(220, 38, 38, 0.4)';
                            e.currentTarget.style.color = '#ef4444';
                            e.currentTarget.style.opacity = '1';
                            e.currentTarget.style.transform = 'scale(1.1)';
                        }, onMouseLeave: (e) => {
                            e.currentTarget.style.background = 'rgba(26, 25, 22, 0.6)';
                            e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.2)';
                            e.currentTarget.style.color = '#6b8566';
                            e.currentTarget.style.opacity = '0.6';
                            e.currentTarget.style.transform = 'scale(1)';
                        }, title: "Delete session", children: _jsx("svg", { width: "9", height: "9", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("path", { d: "M18 6L6 18M6 6l12 12" }) }) }))] }, session.id))), sessions.length < 5 && (_jsx("button", { onClick: createNewSession, className: "transition-smooth", style: {
                    padding: '0',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    background: 'linear-gradient(135deg, rgba(46, 74, 41, 0.3) 0%, rgba(46, 74, 41, 0.2) 100%)',
                    color: '#a8c9a0',
                    border: '1px solid rgba(46, 74, 41, 0.4)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '24px',
                    height: '24px',
                    flexShrink: 0,
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }, onMouseEnter: (e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(90, 148, 73, 0.4) 0%, rgba(74, 122, 63, 0.4) 100%)';
                    e.currentTarget.style.color = '#e8f5e3';
                    e.currentTarget.style.borderColor = 'rgba(90, 148, 73, 0.5)';
                    e.currentTarget.style.transform = 'translateY(-1px) scale(1.05)';
                    e.currentTarget.style.boxShadow = '0 3px 8px rgba(90, 148, 73, 0.2)';
                }, onMouseLeave: (e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(46, 74, 41, 0.3) 0%, rgba(46, 74, 41, 0.2) 100%)';
                    e.currentTarget.style.color = '#a8c9a0';
                    e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.4)';
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
                }, title: "New Session", children: _jsx("svg", { width: "12", height: "12", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("path", { d: "M12 5v14M5 12h14" }) }) }))] }));
}
