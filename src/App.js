import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { setupEventListeners, cleanupEventListeners } from './eventListeners';
import { Header } from './components/Header';
import { SessionTabs } from './components/SessionTabs';
import { InputArea } from './components/InputArea';
import { ResponseArea } from './components/ResponseArea';
import { SettingsPanel } from './components/SettingsPanel';
import { ModelSelector } from './components/ModelSelector';
import { useStore } from './store';
/**
 * Main App component
 *
 * Integrates all components and manages window lifecycle
 * Requirements: 6.1, 6.2, 3.4, 7.4
 */
function App() {
    const hideTimeoutRef = useRef(null);
    const listenersSetupRef = useRef(false);
    const sessionKey = useStore((state) => state.sessionKey); // 获取会话key
    const showSettings = useStore((state) => state.showSettings); // 获取设置面板状态
    useEffect(() => {
        // 确保事件监听器只设置一次
        if (!listenersSetupRef.current) {
            listenersSetupRef.current = true;
            setupEventListeners().catch(console.error);
        }
        // 如果恢复了流式输出状态，自动将其保存为完整消息
        const store = useStore.getState();
        if (store.streamingSessionId && store.currentResponse) {
            console.log('[App] Restored streaming state, completing and saving as message');
            // 切换到对应的session
            store.switchSession(store.streamingSessionId);
            // 将恢复的内容保存为完整消息
            setTimeout(() => {
                store.completeCurrentResponse();
            }, 100);
        }
        // Cleanup on unmount
        return () => {
            if (listenersSetupRef.current) {
                cleanupEventListeners();
                listenersSetupRef.current = false;
            }
            if (hideTimeoutRef.current) {
                clearTimeout(hideTimeoutRef.current);
            }
        };
    }, []);
    useEffect(() => {
        // Handle window blur (auto-hide after 500ms)
        const handleBlur = () => {
            hideTimeoutRef.current = window.setTimeout(() => {
                invoke('hide_window').catch(console.error);
            }, 500);
        };
        // Handle window focus (cancel auto-hide)
        const handleFocus = () => {
            if (hideTimeoutRef.current) {
                clearTimeout(hideTimeoutRef.current);
                hideTimeoutRef.current = null;
            }
        };
        // Handle beforeunload - 流式状态已经在appendCurrentResponse中保存到localStorage了
        // 这里不需要额外操作，因为每次chunk都会保存
        const handleBeforeUnload = () => {
            // 流式状态已自动保存，无需额外操作
            console.log('[App] Window closing, streaming state already saved to localStorage');
        };
        window.addEventListener('blur', handleBlur);
        window.addEventListener('focus', handleFocus);
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('blur', handleBlur);
            window.removeEventListener('focus', handleFocus);
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, []);
    return (_jsxs("div", { className: "h-screen w-screen flex flex-col overflow-hidden", style: { background: '#0f0e0a' }, children: [_jsx(Header, {}), _jsx(SessionTabs, {}), _jsxs("div", { className: "flex-1 flex flex-col overflow-hidden", style: { minHeight: 0 }, children: [_jsx(ResponseArea, {}), _jsx(ModelSelector, {}), _jsx(InputArea, {}, sessionKey)] }), showSettings && _jsx(SettingsPanel, {})] }));
}
export default App;
