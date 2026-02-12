import { create } from 'zustand';
/**
 * Create the Zustand store for application state management
 */
export const useStore = create((set, get) => {
    // 保存 sessions 到 localStorage 的辅助函数
    const saveSessions = (sessions) => {
        if (typeof window !== 'undefined') {
            try {
                localStorage.setItem('sessions', JSON.stringify(sessions));
            }
            catch (e) {
                console.error('Failed to save sessions:', e);
            }
        }
    };
    // 保存流式输出状态到 localStorage
    const saveStreamingState = (currentResponse, streamingSessionId) => {
        if (typeof window !== 'undefined') {
            try {
                if (streamingSessionId && currentResponse) {
                    localStorage.setItem('streamingState', JSON.stringify({
                        currentResponse,
                        streamingSessionId,
                        timestamp: Date.now()
                    }));
                }
                else {
                    localStorage.removeItem('streamingState');
                }
            }
            catch (e) {
                console.error('Failed to save streaming state:', e);
            }
        }
    };
    // 创建初始会话
    const initialSession = {
        id: `session-${Date.now()}`,
        title: 'New Chat',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
    };
    // 默认快捷题词模板
    const defaultPromptTemplates = [
        {
            key: 'Alt+1',
            label: '润色',
            content: '[润色] 请优化以下文字的表达，使其更加专业、精炼，修正语法错误，但保留原意：\n\n'
        },
        {
            key: 'Alt+2',
            label: '解释',
            content: '[解释] 请用通俗易懂的语言详细解释以下内容的逻辑、背景和核心概念：\n\n'
        },
        {
            key: 'Alt+3',
            label: '重构',
            content: '[重构] 请分析以下代码，指出潜在 Bug，并按最佳实践进行重构，提高可读性和性能：\n\n'
        },
        {
            key: 'Alt+4',
            label: '总结',
            content: '[总结] 请提取以下内容的 3-5 个核心要点，并使用 Markdown 列表格式输出：\n\n'
        },
        {
            key: 'Alt+5',
            label: '翻译',
            content: '[翻译] 如果下文是中文请翻译成地道的英文；如果是英文请翻译成优雅的中文：\n\n'
        }
    ];
    // 从 localStorage 读取保存的模型，默认为 qwen-plus
    const savedModel = typeof window !== 'undefined'
        ? localStorage.getItem('currentModel') || 'qwen-plus'
        : 'qwen-plus';
    // 从 localStorage 读取 Silent Mode 设置，默认为 false
    const savedSilentMode = typeof window !== 'undefined'
        ? localStorage.getItem('silentMode') === 'true'
        : false;
    // 从 localStorage 读取保存的 API Key
    const savedApiKey = typeof window !== 'undefined'
        ? localStorage.getItem('apiKey') || ''
        : '';
    // 从 localStorage 读取保存的 sessions
    const savedSessions = typeof window !== 'undefined'
        ? (() => {
            try {
                const saved = localStorage.getItem('sessions');
                if (!saved)
                    return null;
                const parsed = JSON.parse(saved);
                // 验证数据结构
                if (!Array.isArray(parsed) || parsed.length === 0) {
                    console.warn('Invalid sessions data in localStorage, clearing...');
                    localStorage.removeItem('sessions');
                    return null;
                }
                // 验证每个session的结构
                const validSessions = parsed.filter(s => s &&
                    typeof s.id === 'string' &&
                    typeof s.title === 'string' &&
                    Array.isArray(s.messages));
                if (validSessions.length === 0) {
                    console.warn('No valid sessions found, clearing localStorage...');
                    localStorage.removeItem('sessions');
                    return null;
                }
                console.log('Loaded sessions from localStorage:', validSessions.length);
                return validSessions;
            }
            catch (e) {
                console.error('Failed to parse saved sessions:', e);
                localStorage.removeItem('sessions');
                return null;
            }
        })()
        : null;
    // 如果有保存的 sessions，使用它们；否则创建初始 session
    const initialSessions = savedSessions && savedSessions.length > 0
        ? savedSessions
        : [initialSession];
    const initialCurrentSessionId = savedSessions && savedSessions.length > 0
        ? savedSessions[0].id
        : initialSession.id;
    // 从 localStorage 恢复流式输出状态
    const savedStreamingState = typeof window !== 'undefined'
        ? (() => {
            try {
                const saved = localStorage.getItem('streamingState');
                if (!saved)
                    return null;
                const parsed = JSON.parse(saved);
                // 验证数据结构和时间戳（只恢复5分钟内的状态）
                if (parsed &&
                    typeof parsed.currentResponse === 'string' &&
                    typeof parsed.streamingSessionId === 'string' &&
                    typeof parsed.timestamp === 'number' &&
                    Date.now() - parsed.timestamp < 5 * 60 * 1000) {
                    console.log('Restored streaming state:', parsed.currentResponse.length, 'chars');
                    return parsed;
                }
                // 过期或无效的数据，清除
                localStorage.removeItem('streamingState');
                return null;
            }
            catch (e) {
                console.error('Failed to parse saved streaming state:', e);
                localStorage.removeItem('streamingState');
                return null;
            }
        })()
        : null;
    return {
        // Initial state
        mode: 'chat',
        inputText: '',
        sessions: initialSessions,
        currentSessionId: initialCurrentSessionId,
        streamingSessionId: savedStreamingState?.streamingSessionId || null,
        currentResponse: savedStreamingState?.currentResponse || '',
        isStreaming: false,
        error: null,
        sessionKey: Date.now(),
        promptTemplates: defaultPromptTemplates,
        showSettings: false,
        currentModel: savedModel,
        silentMode: savedSilentMode,
        apiKey: savedApiKey,
        // Getters
        getCurrentSession: () => {
            const state = get();
            return state.sessions.find(s => s.id === state.currentSessionId);
        },
        // Action implementations
        setMode: (mode) => set({ mode }),
        setInputText: (text) => set({ inputText: text }),
        createNewSession: () => set((state) => {
            // 首先查找是否有空白session（没有消息的session）
            const emptySession = state.sessions.find(s => s.messages.length === 0);
            if (emptySession) {
                // 如果找到空白session，切换到它
                console.log('[Store] Reusing empty session for new session request:', emptySession.id);
                return {
                    currentSessionId: emptySession.id,
                    inputText: '',
                    sessionKey: Date.now()
                };
            }
            // 如果没有空白session，创建新会话
            const newSession = {
                id: `session-${Date.now()}`,
                title: 'New Chat',
                messages: [],
                createdAt: Date.now(),
                updatedAt: Date.now()
            };
            // 保持最多5个会话，移除最旧的
            let updatedSessions = [...state.sessions, newSession];
            if (updatedSessions.length > 5) {
                updatedSessions = updatedSessions.slice(-5);
            }
            console.log('[Store] Creating new session:', newSession.id);
            // 保存到 localStorage
            saveSessions(updatedSessions);
            // 不清空 currentResponse，让后台流式输出继续
            return {
                sessions: updatedSessions,
                currentSessionId: newSession.id,
                inputText: '',
                sessionKey: Date.now()
            };
        }),
        switchSession: (sessionId) => set((state) => {
            const session = state.sessions.find(s => s.id === sessionId);
            if (!session)
                return state;
            // 不清空 currentResponse，让后台流式输出继续
            // 只更新当前会话ID和sessionKey
            return {
                currentSessionId: sessionId,
                inputText: '',
                sessionKey: Date.now()
            };
        }),
        deleteSession: (sessionId) => set((state) => {
            // 不能删除最后一个session
            if (state.sessions.length <= 1)
                return state;
            // 不能删除正在流式输出的session
            if (state.streamingSessionId === sessionId)
                return state;
            const updatedSessions = state.sessions.filter(s => s.id !== sessionId);
            // 如果删除的是当前session，切换到第一个session
            let newCurrentSessionId = state.currentSessionId;
            if (state.currentSessionId === sessionId) {
                newCurrentSessionId = updatedSessions[0].id;
            }
            // 保存到 localStorage
            saveSessions(updatedSessions);
            return {
                sessions: updatedSessions,
                currentSessionId: newCurrentSessionId,
                inputText: '',
                sessionKey: Date.now()
            };
        }),
        addMessage: (role, content) => set((state) => {
            const sessions = state.sessions.map(session => {
                if (session.id === state.currentSessionId) {
                    return {
                        ...session,
                        messages: [...session.messages, {
                                id: `msg-${Date.now()}-${Math.random()}`,
                                role,
                                content,
                                timestamp: Date.now()
                            }],
                        updatedAt: Date.now()
                    };
                }
                return session;
            });
            // 保存到 localStorage
            saveSessions(sessions);
            return { sessions };
        }),
        setCurrentResponse: (text) => set({ currentResponse: text }),
        appendCurrentResponse: (chunk) => set((state) => {
            if (!state.streamingSessionId)
                return state;
            const newCurrentResponse = state.currentResponse + chunk;
            // 保存流式输出状态到 localStorage
            saveStreamingState(newCurrentResponse, state.streamingSessionId);
            // 只更新 currentResponse，不频繁更新 sessions
            // sessions 的更新会在 completeCurrentResponse 时一次性完成
            return {
                currentResponse: newCurrentResponse
            };
        }),
        completeCurrentResponse: () => set((state) => {
            if (!state.currentResponse.trim() || !state.streamingSessionId)
                return state;
            const sessions = state.sessions.map(session => {
                if (session.id === state.streamingSessionId) {
                    // 添加完整的消息
                    const newMessage = {
                        id: `msg-${Date.now()}-${Math.random()}`,
                        role: 'assistant',
                        content: state.currentResponse,
                        timestamp: Date.now()
                    };
                    const updatedMessages = [...session.messages, newMessage];
                    // 如果是第一条AI回复，自动生成标题
                    let title = session.title;
                    const assistantMessages = session.messages.filter(m => m.role === 'assistant');
                    if (assistantMessages.length === 0) {
                        title = state.currentResponse.slice(0, 15).trim() + (state.currentResponse.length > 15 ? '...' : '');
                    }
                    return {
                        ...session,
                        messages: updatedMessages,
                        title,
                        updatedAt: Date.now()
                    };
                }
                return session;
            });
            // 保存到 localStorage
            saveSessions(sessions);
            // 清除流式输出状态
            saveStreamingState('', null);
            return {
                sessions,
                currentResponse: '',
                streamingSessionId: null
            };
        }),
        updateSessionTitle: (sessionId, title) => set((state) => ({
            sessions: state.sessions.map(session => session.id === sessionId ? { ...session, title } : session)
        })),
        setIsStreaming: (streaming) => set({ isStreaming: streaming }),
        setStreamingSessionId: (sessionId) => set((state) => {
            // 保存流式输出状态
            saveStreamingState(state.currentResponse, sessionId);
            return { streamingSessionId: sessionId };
        }),
        setError: (error) => set({ error }),
        updatePromptTemplate: (index, content) => set((state) => {
            const newTemplates = [...state.promptTemplates];
            if (index >= 0 && index < newTemplates.length) {
                newTemplates[index] = { ...newTemplates[index], content };
            }
            return { promptTemplates: newTemplates };
        }),
        updatePromptTemplateLabel: (index, label) => set((state) => {
            const newTemplates = [...state.promptTemplates];
            if (index >= 0 && index < newTemplates.length) {
                newTemplates[index] = { ...newTemplates[index], label };
            }
            return { promptTemplates: newTemplates };
        }),
        setShowSettings: (show) => set({ showSettings: show }),
        applyPromptTemplate: (index) => set((state) => {
            if (index >= 0 && index < state.promptTemplates.length) {
                const template = state.promptTemplates[index];
                const newText = template.content + state.inputText;
                return { inputText: newText };
            }
            return state;
        }),
        setCurrentModel: (model) => {
            // 保存到 localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem('currentModel', model);
            }
            set({ currentModel: model });
        },
        setSilentMode: (enabled) => {
            // 保存到 localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem('silentMode', enabled.toString());
            }
            set({ silentMode: enabled });
        },
        setApiKey: (key) => {
            // 保存到 localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem('apiKey', key);
            }
            set({ apiKey: key });
        },
        reset: () => set((state) => {
            // 首先查找是否有空白session（没有消息的session）
            const emptySession = state.sessions.find(s => s.messages.length === 0);
            if (emptySession) {
                // 如果找到空白session，切换到它
                console.log('[Store] Reusing empty session:', emptySession.id);
                return {
                    inputText: '',
                    currentSessionId: emptySession.id,
                    isStreaming: false,
                    error: null,
                    sessionKey: Date.now()
                    // 不清空 currentResponse 和 streamingSessionId，让后台流式输出继续
                };
            }
            // 如果没有空白session，创建新会话
            const newSession = {
                id: `session-${Date.now()}`,
                title: 'New Chat',
                messages: [],
                createdAt: Date.now(),
                updatedAt: Date.now()
            };
            // 保持最多5个会话
            let updatedSessions = [...state.sessions, newSession];
            if (updatedSessions.length > 5) {
                updatedSessions = updatedSessions.slice(-5);
            }
            console.log('[Store] Creating new session:', newSession.id);
            // 保存到 localStorage
            saveSessions(updatedSessions);
            return {
                inputText: '',
                sessions: updatedSessions,
                currentSessionId: newSession.id,
                isStreaming: false,
                error: null,
                sessionKey: Date.now()
                // 不清空 currentResponse 和 streamingSessionId，让后台流式输出继续
            };
        }),
    };
});
