import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useStore } from '../store';
export function ModelSelector() {
    const { currentModel, setCurrentModel } = useStore();
    const models = [
        { value: 'qwen-turbo', label: 'Turbo' },
        { value: 'qwen-plus', label: 'Plus' },
        { value: 'qwen-max', label: 'Max' }
    ];
    return (_jsxs("div", { style: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            borderTop: '1px solid rgba(46, 74, 41, 0.15)',
            background: 'rgba(15, 14, 10, 0.3)',
            backdropFilter: 'blur(8px)'
        }, children: [_jsx("span", { style: {
                    fontSize: '11px',
                    color: '#a8c9a0',
                    fontWeight: '500',
                    minWidth: '45px'
                }, children: "Model:" }), _jsx("div", { style: {
                    display: 'flex',
                    gap: '4px',
                    flex: 1
                }, children: models.map((model) => (_jsx("button", { onClick: () => setCurrentModel(model.value), style: {
                        flex: 1,
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '500',
                        background: currentModel === model.value
                            ? 'rgba(46, 74, 41, 0.4)'
                            : 'rgba(26, 25, 22, 0.6)',
                        color: currentModel === model.value
                            ? '#e8f5e3'
                            : '#6b8566',
                        border: currentModel === model.value
                            ? '1px solid rgba(46, 74, 41, 0.5)'
                            : '1px solid rgba(46, 74, 41, 0.2)',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        whiteSpace: 'nowrap'
                    }, onMouseEnter: (e) => {
                        if (currentModel !== model.value) {
                            e.currentTarget.style.background = 'rgba(46, 74, 41, 0.2)';
                            e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.3)';
                        }
                    }, onMouseLeave: (e) => {
                        if (currentModel !== model.value) {
                            e.currentTarget.style.background = 'rgba(26, 25, 22, 0.6)';
                            e.currentTarget.style.borderColor = 'rgba(46, 74, 41, 0.2)';
                        }
                    }, children: model.label }, model.value))) })] }));
}
