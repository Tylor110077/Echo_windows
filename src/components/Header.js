import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { invoke } from '@tauri-apps/api/core';
import { useStore } from '../store';
export function Header() {
    const mode = useStore(state => state.mode);
    const setShowSettings = useStore(state => state.setShowSettings);
    const handleClose = async () => {
        try {
            await invoke('hide_window');
        }
        catch (error) {
            console.error('Failed to hide window:', error);
        }
    };
    return (_jsxs("div", { "data-tauri-drag-region": true, className: "flex items-center justify-between px-6 py-4 select-none border-b transition-smooth glass-panel", style: {
            borderColor: 'rgba(46, 74, 41, 0.15)',
            borderRadius: '6px 6px 0 0'
        }, children: [_jsx("div", { className: "flex items-center gap-4 flex-1 min-w-0", "data-tauri-drag-region": true, children: _jsxs("div", { className: "flex items-center gap-3 transition-smooth", style: {
                        background: 'transparent',
                        border: 'none',
                        paddingLeft: '12px',
                        paddingRight: '14px',
                        paddingTop: '6px',
                        paddingBottom: '6px',
                        marginLeft: '5px',
                        marginTop: '2px',
                        marginBottom: '2px',
                        position: 'relative'
                    }, children: [_jsxs("div", { style: {
                                position: 'relative',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '2px',
                                height: '20px',
                                minHeight: '20px',
                                maxHeight: '20px'
                            }, children: [_jsx("div", { style: {
                                        width: '3px',
                                        height: '12px',
                                        background: 'linear-gradient(to top, #2e4a29, #4a7a3f)',
                                        borderRadius: '2px',
                                        boxShadow: '0 0 6px rgba(46, 74, 41, 0.6)',
                                        animation: 'wave1 1.2s ease-in-out infinite',
                                        transformOrigin: 'center',
                                        willChange: 'transform'
                                    } }), _jsx("div", { style: {
                                        width: '3px',
                                        height: '16px',
                                        background: 'linear-gradient(to top, #3d6234, #5a9449)',
                                        borderRadius: '2px',
                                        boxShadow: '0 0 8px rgba(90, 148, 73, 0.7)',
                                        animation: 'wave2 1.2s ease-in-out infinite 0.1s',
                                        transformOrigin: 'center',
                                        willChange: 'transform'
                                    } }), _jsx("div", { style: {
                                        width: '3px',
                                        height: '10px',
                                        background: 'linear-gradient(to top, #2e4a29, #4a7a3f)',
                                        borderRadius: '2px',
                                        boxShadow: '0 0 6px rgba(46, 74, 41, 0.6)',
                                        animation: 'wave3 1.2s ease-in-out infinite 0.2s',
                                        transformOrigin: 'center',
                                        willChange: 'transform'
                                    } }), _jsx("div", { style: {
                                        width: '3px',
                                        height: '14px',
                                        background: 'linear-gradient(to top, #3d6234, #5a9449)',
                                        borderRadius: '2px',
                                        boxShadow: '0 0 8px rgba(90, 148, 73, 0.7)',
                                        animation: 'wave4 1.2s ease-in-out infinite 0.3s',
                                        transformOrigin: 'center',
                                        willChange: 'transform'
                                    } })] }), _jsx("span", { style: {
                                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
                                fontSize: '13px',
                                fontWeight: '800',
                                letterSpacing: '0.5px',
                                background: 'linear-gradient(135deg, #a8c9a0 0%, #7a9e72 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text',
                                textShadow: '0 0 20px rgba(168, 201, 160, 0.3)',
                                position: 'relative',
                                zIndex: 1,
                                transform: 'translateY(-1.3px)'
                            }, children: "ECH" }), _jsx("div", { style: {
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: '#5a9449',
                                boxShadow: '0 0 10px rgba(90, 148, 73, 0.8), 0 0 20px rgba(90, 148, 73, 0.4)',
                                animation: 'pulse-glow 2s ease-in-out infinite'
                            } })] }) }), _jsx("style", { children: `
        @keyframes wave1 {
          0%, 100% { transform: scaleY(1); opacity: 0.7; }
          50% { transform: scaleY(1.33); opacity: 1; }
        }
        @keyframes wave2 {
          0%, 100% { transform: scaleY(1); opacity: 0.8; }
          50% { transform: scaleY(1.25); opacity: 1; }
        }
        @keyframes wave3 {
          0%, 100% { transform: scaleY(1); opacity: 0.7; }
          50% { transform: scaleY(1.4); opacity: 1; }
        }
        @keyframes wave4 {
          0%, 100% { transform: scaleY(1); opacity: 0.8; }
          50% { transform: scaleY(1.29); opacity: 1; }
        }
        @keyframes pulse-glow {
          0%, 100% { 
            box-shadow: 0 0 10px rgba(90, 148, 73, 0.8), 0 0 20px rgba(90, 148, 73, 0.4);
            transform: scale(1);
          }
          50% { 
            box-shadow: 0 0 15px rgba(90, 148, 73, 1), 0 0 30px rgba(90, 148, 73, 0.6);
            transform: scale(1.1);
          }
        }
      ` }), _jsxs("div", { style: { display: 'flex', gap: '4px' }, children: [_jsx("button", { onClick: () => setShowSettings(true), className: "group rounded-lg transition-smooth", style: {
                            background: 'transparent',
                            border: '1px solid transparent',
                            padding: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }, onMouseEnter: (e) => {
                            const svg = e.currentTarget.querySelector('svg');
                            if (svg)
                                svg.style.color = '#e8f5e3';
                        }, onMouseLeave: (e) => {
                            const svg = e.currentTarget.querySelector('svg');
                            if (svg)
                                svg.style.color = '#a8c9a0';
                        }, "aria-label": "\u8BBE\u7F6E", title: "\u5FEB\u6377\u9898\u8BCD\u8BBE\u7F6E", children: _jsxs("svg", { className: "transition-smooth", width: "16", height: "16", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", strokeWidth: 2, style: { color: '#a8c9a0' }, children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" })] }) }), _jsx("button", { onClick: handleClose, className: "group rounded-lg transition-smooth", style: {
                            background: 'transparent',
                            border: '1px solid transparent',
                            padding: '8px',
                            marginRight: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }, onMouseEnter: (e) => {
                            const svg = e.currentTarget.querySelector('svg');
                            if (svg)
                                svg.style.color = '#ef4444';
                        }, onMouseLeave: (e) => {
                            const svg = e.currentTarget.querySelector('svg');
                            if (svg)
                                svg.style.color = '#a8c9a0';
                        }, "aria-label": "\u5173\u95ED\u7A97\u53E3", children: _jsx("svg", { className: "transition-smooth", width: "16", height: "16", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", strokeWidth: 2, style: { color: '#a8c9a0' }, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M6 18L18 6M6 6l12 12" }) }) })] })] }));
}
