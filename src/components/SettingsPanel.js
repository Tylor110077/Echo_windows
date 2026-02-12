import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useStore } from '../store';
import { useState } from 'react';
export function SettingsPanel() {
    const { promptTemplates, updatePromptTemplate, updatePromptTemplateLabel, setShowSettings, silentMode, setSilentMode, apiKey, setApiKey } = useStore();
    const [showApiKey, setShowApiKey] = useState(false);
    const [apiKeyInput, setApiKeyInput] = useState(apiKey);
    const [saveStatus, setSaveStatus] = useState('idle');
    const handleSaveApiKey = () => {
        setSaveStatus('saving');
        setApiKey(apiKeyInput);
        setTimeout(() => {
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
        }, 300);
    };
    return (_jsx("div", { style: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
        }, onClick: () => setShowSettings(false), children: _jsxs("div", { style: {
                background: 'linear-gradient(135deg, #1a1916 0%, #1f1e1a 100%)',
                border: '1px solid rgba(46, 74, 41, 0.4)',
                borderRadius: '16px',
                padding: '28px',
                maxWidth: '650px',
                width: '100%',
                maxHeight: '85vh',
                overflowY: 'auto',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(90, 148, 73, 0.1)',
                position: 'relative'
            }, onClick: (e) => e.stopPropagation(), children: [_jsx("div", { style: {
                        position: 'absolute',
                        top: '0',
                        left: '0',
                        width: '60px',
                        height: '60px',
                        borderTop: '2px solid rgba(90, 148, 73, 0.3)',
                        borderLeft: '2px solid rgba(90, 148, 73, 0.3)',
                        borderTopLeftRadius: '16px',
                        pointerEvents: 'none'
                    } }), _jsx("div", { style: {
                        position: 'absolute',
                        top: '0',
                        right: '0',
                        width: '60px',
                        height: '60px',
                        borderTop: '2px solid rgba(90, 148, 73, 0.3)',
                        borderRight: '2px solid rgba(90, 148, 73, 0.3)',
                        borderTopRightRadius: '16px',
                        pointerEvents: 'none'
                    } }), _jsxs("div", { style: { marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, children: [_jsxs("div", { children: [_jsx("h2", { style: {
                                        color: '#e8f5e3',
                                        fontSize: '20px',
                                        fontWeight: '600',
                                        margin: 0,
                                        marginBottom: '6px',
                                        textShadow: '0 0 20px rgba(168, 201, 160, 0.3)',
                                        letterSpacing: '0.3px'
                                    }, children: "Settings" }), _jsx("div", { style: {
                                        width: '40px',
                                        height: '2px',
                                        background: 'linear-gradient(90deg, rgba(90, 148, 73, 0.8) 0%, transparent 100%)',
                                        borderRadius: '2px'
                                    } })] }), _jsx("button", { onClick: () => setShowSettings(false), style: {
                                background: 'rgba(46, 74, 41, 0.2)',
                                border: '1px solid rgba(46, 74, 41, 0.3)',
                                borderRadius: '8px',
                                color: '#6b8566',
                                cursor: 'pointer',
                                fontSize: '20px',
                                padding: '6px 10px',
                                lineHeight: '1',
                                transition: 'all 0.2s',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }, onMouseEnter: (e) => {
                                e.currentTarget.style.color = '#e8f5e3';
                                e.currentTarget.style.background = 'rgba(46, 74, 41, 0.4)';
                                e.currentTarget.style.borderColor = 'rgba(90, 148, 73, 0.5)';
                                e.currentTarget.style.transform = 'rotate(90deg)';
                            }, onMouseLeave: (e) => {
                                e.currentTarget.style.color = '#6b8566';
                                e.currentTarget.style.background = 'rgba(46, 74, 41, 0.2)';
                                e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.3)';
                                e.currentTarget.style.transform = 'rotate(0deg)';
                            }, children: "\u00D7" })] }), _jsxs("div", { style: { marginBottom: '28px' }, children: [_jsxs("div", { style: {
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                marginBottom: '12px'
                            }, children: [_jsx("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", style: { color: '#a8c9a0' }, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" }) }), _jsx("h3", { style: {
                                        color: '#e8f5e3',
                                        fontSize: '15px',
                                        fontWeight: '600',
                                        margin: 0,
                                        textShadow: '0 0 12px rgba(168, 201, 160, 0.2)'
                                    }, children: "Prompt Templates" })] }), _jsx("div", { style: { color: '#6b8566', fontSize: '12px', marginBottom: '16px', lineHeight: '1.5', paddingLeft: '28px' }, children: "Configure Alt+1 to Alt+5 shortcuts. Press the hotkey to insert the template at the beginning of your input." }), _jsxs("div", { style: {
                                background: 'linear-gradient(135deg, rgba(46, 74, 41, 0.12) 0%, rgba(46, 74, 41, 0.08) 100%)',
                                border: '1px solid rgba(46, 74, 41, 0.35)',
                                borderRadius: '10px',
                                padding: '16px 18px',
                                marginBottom: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                position: 'relative',
                                overflow: 'hidden',
                                transition: 'all 0.3s'
                            }, onMouseEnter: (e) => {
                                e.currentTarget.style.borderColor = 'rgba(90, 148, 73, 0.5)';
                                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(46, 74, 41, 0.18) 0%, rgba(46, 74, 41, 0.12) 100%)';
                            }, onMouseLeave: (e) => {
                                e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.35)';
                                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(46, 74, 41, 0.12) 0%, rgba(46, 74, 41, 0.08) 100%)';
                            }, children: [_jsx("div", { style: {
                                        position: 'absolute',
                                        top: 0,
                                        left: silentMode ? '0' : '-100%',
                                        width: '100%',
                                        height: '100%',
                                        background: 'linear-gradient(90deg, transparent 0%, rgba(90, 148, 73, 0.08) 50%, transparent 100%)',
                                        transition: 'left 0.5s ease-out',
                                        pointerEvents: 'none'
                                    } }), _jsxs("div", { style: { position: 'relative', zIndex: 1 }, children: [_jsxs("div", { style: {
                                                color: '#e8f5e3',
                                                fontSize: '13px',
                                                fontWeight: '600',
                                                marginBottom: '6px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px'
                                            }, children: [_jsxs("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", style: { color: '#a8c9a0' }, children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" })] }), "Silent Mode"] }), _jsx("div", { style: { color: '#6b8566', fontSize: '11px', lineHeight: '1.5', maxWidth: '400px' }, children: "When enabled, Alt+1~5 will silently replace selected text without showing the window" })] }), _jsxs("label", { style: {
                                        position: 'relative',
                                        display: 'inline-block',
                                        width: '50px',
                                        height: '26px',
                                        cursor: 'pointer',
                                        zIndex: 1
                                    }, children: [_jsx("input", { type: "checkbox", checked: silentMode, onChange: (e) => setSilentMode(e.target.checked), style: { opacity: 0, width: 0, height: 0 } }), _jsx("span", { style: {
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                right: 0,
                                                bottom: 0,
                                                background: silentMode
                                                    ? 'linear-gradient(135deg, rgba(90, 148, 73, 0.9) 0%, rgba(74, 122, 63, 0.9) 100%)'
                                                    : 'rgba(107, 133, 102, 0.25)',
                                                borderRadius: '26px',
                                                transition: 'all 0.3s',
                                                border: '1px solid ' + (silentMode ? 'rgba(90, 148, 73, 1)' : 'rgba(107, 133, 102, 0.4)'),
                                                boxShadow: silentMode ? '0 0 12px rgba(90, 148, 73, 0.4), inset 0 1px 3px rgba(0, 0, 0, 0.2)' : 'inset 0 1px 3px rgba(0, 0, 0, 0.2)'
                                            }, children: _jsx("span", { style: {
                                                    position: 'absolute',
                                                    content: '',
                                                    height: '20px',
                                                    width: '20px',
                                                    left: silentMode ? '27px' : '3px',
                                                    bottom: '2px',
                                                    background: 'linear-gradient(135deg, #e8f5e3 0%, #d4e8cf 100%)',
                                                    borderRadius: '50%',
                                                    transition: 'all 0.3s',
                                                    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)'
                                                } }) })] })] }), _jsx("div", { style: { display: 'flex', flexDirection: 'column', gap: '14px' }, children: promptTemplates.map((template, index) => (_jsxs("div", { style: {
                                    background: 'linear-gradient(135deg, rgba(26, 25, 22, 0.6) 0%, rgba(26, 25, 22, 0.4) 100%)',
                                    border: '1px solid rgba(46, 74, 41, 0.25)',
                                    borderRadius: '10px',
                                    padding: '14px',
                                    transition: 'all 0.3s',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }, onMouseEnter: (e) => {
                                    e.currentTarget.style.borderColor = 'rgba(90, 148, 73, 0.4)';
                                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(26, 25, 22, 0.8) 0%, rgba(26, 25, 22, 0.6) 100%)';
                                }, onMouseLeave: (e) => {
                                    e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.25)';
                                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(26, 25, 22, 0.6) 0%, rgba(26, 25, 22, 0.4) 100%)';
                                }, children: [_jsx("div", { style: {
                                            position: 'absolute',
                                            left: 0,
                                            top: 0,
                                            bottom: 0,
                                            width: '3px',
                                            background: 'linear-gradient(180deg, rgba(90, 148, 73, 0.6) 0%, rgba(90, 148, 73, 0.2) 100%)',
                                            borderRadius: '10px 0 0 10px'
                                        } }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }, children: [_jsx("label", { style: {
                                                    color: '#a8c9a0',
                                                    fontSize: '12px',
                                                    fontWeight: '600',
                                                    minWidth: '55px',
                                                    padding: '4px 8px',
                                                    background: 'rgba(46, 74, 41, 0.3)',
                                                    borderRadius: '6px',
                                                    border: '1px solid rgba(46, 74, 41, 0.4)',
                                                    textAlign: 'center',
                                                    fontFamily: 'Monaco, "Courier New", monospace',
                                                    textShadow: '0 0 8px rgba(168, 201, 160, 0.3)'
                                                }, children: template.key }), _jsx("input", { type: "text", value: template.label, onChange: (e) => updatePromptTemplateLabel(index, e.target.value), placeholder: "Template name", style: {
                                                    flex: 1,
                                                    background: 'rgba(26, 25, 22, 0.8)',
                                                    border: '1px solid rgba(46, 74, 41, 0.3)',
                                                    borderRadius: '6px',
                                                    padding: '7px 12px',
                                                    color: '#e8f5e3',
                                                    fontSize: '12px',
                                                    fontWeight: '500',
                                                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
                                                    outline: 'none',
                                                    transition: 'all 0.2s'
                                                }, onFocus: (e) => {
                                                    e.currentTarget.style.borderColor = 'rgba(90, 148, 73, 0.6)';
                                                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(90, 148, 73, 0.1)';
                                                }, onBlur: (e) => {
                                                    e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.3)';
                                                    e.currentTarget.style.boxShadow = 'none';
                                                } })] }), _jsx("textarea", { value: template.content, onChange: (e) => updatePromptTemplate(index, e.target.value), placeholder: "Template content", style: {
                                            width: '100%',
                                            minHeight: '85px',
                                            background: 'rgba(26, 25, 22, 0.9)',
                                            border: '1px solid rgba(46, 74, 41, 0.3)',
                                            borderRadius: '8px',
                                            padding: '10px 12px',
                                            color: '#e8f5e3',
                                            fontSize: '12px',
                                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
                                            resize: 'vertical',
                                            outline: 'none',
                                            transition: 'all 0.2s',
                                            lineHeight: '1.6'
                                        }, onFocus: (e) => {
                                            e.currentTarget.style.borderColor = 'rgba(90, 148, 73, 0.6)';
                                            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(90, 148, 73, 0.1)';
                                        }, onBlur: (e) => {
                                            e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.3)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        } })] }, index))) })] }), _jsxs("div", { style: {
                        marginTop: '28px',
                        paddingTop: '24px',
                        borderTop: '2px solid rgba(46, 74, 41, 0.2)',
                        position: 'relative'
                    }, children: [_jsx("div", { style: {
                                position: 'absolute',
                                top: '-4px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                display: 'flex',
                                gap: '6px'
                            }, children: [0, 1, 2].map(i => (_jsx("div", { style: {
                                    width: '4px',
                                    height: '4px',
                                    borderRadius: '50%',
                                    background: 'rgba(90, 148, 73, 0.4)',
                                    animation: `pulse-dot 2s ease-in-out infinite ${i * 0.3}s`
                                } }, i))) }), _jsxs("div", { style: { marginBottom: '16px' }, children: [_jsxs("h3", { style: {
                                        color: '#e8f5e3',
                                        fontSize: '15px',
                                        fontWeight: '600',
                                        margin: 0,
                                        marginBottom: '8px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        textShadow: '0 0 12px rgba(168, 201, 160, 0.2)'
                                    }, children: [_jsx("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", style: { color: '#a8c9a0' }, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" }) }), "API Configuration"] }), _jsx("div", { style: { color: '#6b8566', fontSize: '12px', lineHeight: '1.5', paddingLeft: '28px' }, children: "Configure your Qwen API key for AI responses. Your key is stored locally and never shared." })] }), _jsxs("div", { style: {
                                background: 'linear-gradient(135deg, rgba(46, 74, 41, 0.08) 0%, rgba(46, 74, 41, 0.15) 100%)',
                                border: '1px solid rgba(46, 74, 41, 0.3)',
                                borderRadius: '10px',
                                padding: '16px',
                                position: 'relative',
                                overflow: 'hidden'
                            }, children: [_jsx("div", { style: {
                                        position: 'absolute',
                                        top: 0,
                                        left: '-100%',
                                        width: '100%',
                                        height: '100%',
                                        background: 'linear-gradient(90deg, transparent 0%, rgba(90, 148, 73, 0.3) 50%, transparent 100%)',
                                        pointerEvents: 'none',
                                        animation: 'scan-light 3s ease-in-out infinite',
                                        zIndex: 0
                                    } }), _jsx("div", { style: {
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                        backgroundImage: 'linear-gradient(rgba(46, 74, 41, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(46, 74, 41, 0.05) 1px, transparent 1px)',
                                        backgroundSize: '20px 20px',
                                        pointerEvents: 'none',
                                        opacity: 0.5,
                                        zIndex: 0
                                    } }), _jsxs("div", { style: { position: 'relative', zIndex: 1 }, children: [_jsx("label", { style: {
                                                display: 'block',
                                                color: '#a8c9a0',
                                                fontSize: '12px',
                                                fontWeight: '500',
                                                marginBottom: '8px',
                                                textShadow: '0 0 8px rgba(168, 201, 160, 0.3)'
                                            }, children: "Qwen API Key" }), _jsxs("div", { style: { position: 'relative' }, children: [_jsx("input", { type: showApiKey ? 'text' : 'password', value: apiKeyInput, onChange: (e) => setApiKeyInput(e.target.value), placeholder: "sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx", style: {
                                                        width: '100%',
                                                        background: 'rgba(26, 25, 22, 0.8)',
                                                        border: '1px solid rgba(46, 74, 41, 0.4)',
                                                        borderRadius: '8px',
                                                        padding: '10px 40px 10px 12px',
                                                        color: '#e8f5e3',
                                                        fontSize: '13px',
                                                        fontFamily: 'Monaco, "Courier New", monospace',
                                                        outline: 'none',
                                                        transition: 'all 0.3s',
                                                        boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2)'
                                                    }, onFocus: (e) => {
                                                        e.currentTarget.style.borderColor = 'rgba(90, 148, 73, 0.6)';
                                                        e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.2), 0 0 0 3px rgba(90, 148, 73, 0.1)';
                                                    }, onBlur: (e) => {
                                                        e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.4)';
                                                        e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.2)';
                                                    } }), _jsx("button", { onClick: () => setShowApiKey(!showApiKey), style: {
                                                        position: 'absolute',
                                                        right: '8px',
                                                        top: '50%',
                                                        transform: 'translateY(-50%)',
                                                        background: 'transparent',
                                                        border: 'none',
                                                        color: '#6b8566',
                                                        cursor: 'pointer',
                                                        padding: '4px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        borderRadius: '4px',
                                                        transition: 'all 0.2s'
                                                    }, onMouseEnter: (e) => {
                                                        e.currentTarget.style.color = '#a8c9a0';
                                                        e.currentTarget.style.background = 'rgba(46, 74, 41, 0.2)';
                                                    }, onMouseLeave: (e) => {
                                                        e.currentTarget.style.color = '#6b8566';
                                                        e.currentTarget.style.background = 'transparent';
                                                    }, title: showApiKey ? 'Hide API key' : 'Show API key', children: showApiKey ? (_jsx("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" }) })) : (_jsxs("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" })] })) })] }), _jsxs("div", { style: {
                                                marginTop: '12px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between'
                                            }, children: [_jsxs("div", { style: {
                                                        color: '#6b8566',
                                                        fontSize: '11px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '6px'
                                                    }, children: [_jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" }) }), "Stored securely in local storage"] }), _jsx("button", { onClick: handleSaveApiKey, disabled: saveStatus === 'saving', style: {
                                                        background: saveStatus === 'saved'
                                                            ? 'linear-gradient(135deg, rgba(90, 148, 73, 0.8) 0%, rgba(74, 122, 63, 0.8) 100%)'
                                                            : 'linear-gradient(135deg, rgba(46, 74, 41, 0.6) 0%, rgba(46, 74, 41, 0.8) 100%)',
                                                        border: '1px solid rgba(90, 148, 73, 0.5)',
                                                        borderRadius: '6px',
                                                        padding: '6px 16px',
                                                        color: '#e8f5e3',
                                                        fontSize: '12px',
                                                        fontWeight: '500',
                                                        cursor: saveStatus === 'saving' ? 'not-allowed' : 'pointer',
                                                        transition: 'all 0.3s',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                                                        textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
                                                    }, onMouseEnter: (e) => {
                                                        if (saveStatus === 'idle') {
                                                            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(90, 148, 73, 0.9) 0%, rgba(74, 122, 63, 0.9) 100%)';
                                                            e.currentTarget.style.transform = 'translateY(-1px)';
                                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(90, 148, 73, 0.3)';
                                                        }
                                                    }, onMouseLeave: (e) => {
                                                        if (saveStatus === 'idle') {
                                                            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(46, 74, 41, 0.6) 0%, rgba(46, 74, 41, 0.8) 100%)';
                                                            e.currentTarget.style.transform = 'translateY(0)';
                                                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.2)';
                                                        }
                                                    }, children: saveStatus === 'saving' ? (_jsxs(_Fragment, { children: [_jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", style: { animation: 'spin 1s linear infinite' }, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" }) }), "Saving..."] })) : saveStatus === 'saved' ? (_jsxs(_Fragment, { children: [_jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M5 13l4 4L19 7" }) }), "Saved!"] })) : (_jsxs(_Fragment, { children: [_jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" }) }), "Save Key"] })) })] })] })] })] }), _jsx("style", { children: `
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          
          @keyframes scan-light {
            0% {
              left: -100%;
            }
            50% {
              left: 100%;
            }
            100% {
              left: 100%;
            }
          }
          
          @keyframes pulse-dot {
            0%, 100% {
              opacity: 0.3;
              transform: scale(1);
            }
            50% {
              opacity: 1;
              transform: scale(1.3);
            }
          }
        ` }), _jsx("div", { style: { marginTop: '28px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }, children: _jsx("button", { onClick: () => setShowSettings(false), style: {
                            background: 'linear-gradient(135deg, rgba(90, 148, 73, 0.6) 0%, rgba(74, 122, 63, 0.6) 100%)',
                            border: '1px solid rgba(90, 148, 73, 0.5)',
                            borderRadius: '8px',
                            padding: '10px 24px',
                            color: '#e8f5e3',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                            textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
                            position: 'relative',
                            overflow: 'hidden'
                        }, onMouseEnter: (e) => {
                            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(90, 148, 73, 0.8) 0%, rgba(74, 122, 63, 0.8) 100%)';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 4px 16px rgba(90, 148, 73, 0.4)';
                        }, onMouseLeave: (e) => {
                            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(90, 148, 73, 0.6) 0%, rgba(74, 122, 63, 0.6) 100%)';
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.2)';
                        }, children: "Done" }) })] }) }));
}
