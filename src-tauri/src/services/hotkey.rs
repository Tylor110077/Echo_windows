use tauri::{AppHandle, Manager, Emitter};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};
use thiserror::Error;
use serde::{Serialize, Deserialize};

use crate::services::{ClipboardService, KeyboardSimulator, WindowManager};

/// 快捷键监听器错误类型
#[derive(Debug, Error)]
pub enum HotkeyError {
    #[error("快捷键管理器初始化失败: {0}")]
    ManagerInitError(String),

    #[error("快捷键注册失败: {0}")]
    RegisterError(String),

    #[error("快捷键注销失败: {0}")]
    UnregisterError(String),

    #[error("快捷键监听失败: {0}")]
    ListenError(String),

    #[error("应用句柄错误: {0}")]
    AppHandleError(String),

    #[error("键盘模拟失败: {0}")]
    KeyboardSimulatorError(String),

    #[error("剪贴板操作失败: {0}")]
    ClipboardError(String),

    #[error("窗口操作失败: {0}")]
    WindowError(String),

    #[error("事件发送失败: {0}")]
    EventEmitError(String),
}

/// 快捷键触发事件负载
#[derive(Clone, Serialize, Deserialize)]
pub struct HotkeyTriggeredPayload {
    pub mode: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub clipboard_text: Option<String>,
    pub timestamp: u64,
}

/// 快捷键监听器
///
/// 使用 Tauri 内置的全局快捷键 API 实现跨平台全局快捷键监听。
///
/// # 快捷键
///
/// - 快捷键 A (Alt + W): 触发编辑模式
/// - 快捷键 B (Alt + Q): 触发问答模式
pub struct HotkeyListener {
    app_handle: AppHandle,
}

impl HotkeyListener {
    /// 初始化并注册全局快捷键
    ///
    /// 使用 Tauri 的 global-shortcut 插件注册快捷键并设置回调函数。
    ///
    /// # 参数
    ///
    /// * `app_handle` - Tauri 应用句柄
    ///
    /// # 返回
    ///
    /// * `Ok(HotkeyListener)` - 成功创建的监听器实例
    /// * `Err(HotkeyError)` - 初始化或注册失败
    pub fn new(app_handle: AppHandle) -> Result<Self, HotkeyError> {
        tracing::info!("初始化全局快捷键监听器");

        let listener = Self {
            app_handle: app_handle.clone(),
        };

        // 注册快捷键 A: Alt + W (编辑模式)
        let app_handle_a = app_handle.clone();
        let shortcut_a = "Alt+W".parse::<Shortcut>()
            .map_err(|e| HotkeyError::RegisterError(format!("Alt+W 解析失败: {}", e)))?;
        
        app_handle
            .global_shortcut()
            .on_shortcut(shortcut_a, move |_app, _shortcut, event| {
                if event.state == ShortcutState::Pressed {
                    tracing::info!("快捷键 A (Alt+W) 被触发");
                    if let Err(e) = Self::handle_hotkey_a_static(app_handle_a.clone()) {
                        tracing::error!("处理快捷键 A 失败: {}", e);
                    }
                }
            })
            .map_err(|e| {
                tracing::warn!("快捷键 A (Alt+W) 注册失败: {}", e);
                HotkeyError::RegisterError(format!("Alt+W: {}", e))
            })?;

        // 注册快捷键 B: Alt + Q (问答模式)
        let app_handle_b = app_handle.clone();
        let shortcut_b = "Alt+Q".parse::<Shortcut>()
            .map_err(|e| HotkeyError::RegisterError(format!("Alt+Q 解析失败: {}", e)))?;
        
        app_handle
            .global_shortcut()
            .on_shortcut(shortcut_b, move |_app, _shortcut, event| {
                if event.state == ShortcutState::Pressed {
                    tracing::info!("快捷键 B (Alt+Q) 被触发");
                    if let Err(e) = Self::handle_hotkey_b_static(app_handle_b.clone()) {
                        tracing::error!("处理快捷键 B 失败: {}", e);
                    }
                }
            })
            .map_err(|e| {
                tracing::warn!("快捷键 B (Alt+Q) 注册失败: {}", e);
                HotkeyError::RegisterError(format!("Alt+Q: {}", e))
            })?;

        tracing::info!("全局快捷键注册成功");
        
        // 注册 Alt+1~5 快捷键（用于快捷题词）
        for i in 1..=5 {
            let app_handle_template = app_handle.clone();
            let shortcut_str = format!("Alt+{}", i);
            let shortcut = shortcut_str.parse::<Shortcut>()
                .map_err(|e| HotkeyError::RegisterError(format!("{} 解析失败: {}", shortcut_str, e)))?;
            
            let template_index = i - 1;
            app_handle
                .global_shortcut()
                .on_shortcut(shortcut, move |_app, _shortcut, event| {
                    if event.state == ShortcutState::Pressed {
                        tracing::info!("快捷键 Alt+{} 被触发", i);
                        if let Err(e) = Self::handle_template_hotkey_static(app_handle_template.clone(), template_index) {
                            tracing::error!("处理快捷键 Alt+{} 失败: {}", i, e);
                        }
                    }
                })
                .map_err(|e| {
                    tracing::warn!("快捷键 {} 注册失败: {}", shortcut_str, e);
                    HotkeyError::RegisterError(format!("{}: {}", shortcut_str, e))
                })?;
        }
        
        tracing::info!("所有全局快捷键注册成功（包括Alt+1~5）");
        
        Ok(listener)
    }
    
    /// 处理模板快捷键触发事件 (Alt+1~5)
    ///
    /// 1. 模拟 Ctrl+C 复制选中文本
    /// 2. 发送事件到前端，由前端根据Silent Mode状态决定如何处理
    fn handle_template_hotkey_static(app_handle: AppHandle, template_index: u8) -> Result<(), HotkeyError> {
        tracing::info!("处理模板快捷键: Alt+{}", template_index + 1);
        
        // 1. 创建服务实例
        let mut keyboard_simulator = KeyboardSimulator::new()
            .map_err(|e| HotkeyError::KeyboardSimulatorError(e.to_string()))?;

        let mut clipboard_service = ClipboardService::new()
            .map_err(|e| HotkeyError::ClipboardError(e.to_string()))?;

        // 2. 模拟 Ctrl+C 复制选中文本
        tracing::info!("模拟 Ctrl+C 复制选中文本");
        let _clipboard_text = match keyboard_simulator.simulate_ctrl_c_verified(&mut clipboard_service) {
            Ok(text) => {
                tracing::info!("成功复制选中文本: {} 字符", text.len());
                tracing::debug!("选中文本前50字符: {}", &text.chars().take(50).collect::<String>());
                Some(text)
            }
            Err(e) => {
                tracing::warn!("首次复制失败: {}, 尝试第二次", e);
                
                // 尝试第二次复制
                std::thread::sleep(std::time::Duration::from_millis(50));
                match keyboard_simulator.simulate_ctrl_c_verified(&mut clipboard_service) {
                    Ok(text) => {
                        tracing::info!("第二次复制成功: {} 字符", text.len());
                        Some(text)
                    }
                    Err(e2) => {
                        tracing::error!("第二次复制也失败: {}", e2);
                        None
                    }
                }
            }
        };
        
        // 3. 发送事件到前端
        #[derive(Clone, Serialize)]
        struct TemplateHotkeyPayload {
            template_index: u8,
            timestamp: u64,
        }
        
        let payload = TemplateHotkeyPayload {
            template_index,
            timestamp: std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_secs(),
        };
        
        app_handle
            .emit("template-hotkey-triggered", payload)
            .map_err(|e| HotkeyError::EventEmitError(format!("发送模板快捷键事件失败: {}", e)))?;
        
        tracing::info!("模板快捷键事件已发送到前端");
        Ok(())
    }

    /// 处理快捷键 A 触发事件 (静态方法)
    ///
    /// 快捷键 A (Alt + W) 触发编辑模式：
    /// 1. 模拟 Ctrl+C 复制选中文本
    /// 2. 等待并验证剪贴板更新
    /// 3. 读取剪贴板内容
    /// 4. 显示窗口并发送事件到前端
    fn handle_hotkey_a_static(app_handle: AppHandle) -> Result<(), HotkeyError> {
        tracing::info!("处理快捷键 A: 编辑模式");

        // 1. 创建服务实例
        let mut keyboard_simulator = KeyboardSimulator::new()
            .map_err(|e| HotkeyError::KeyboardSimulatorError(e.to_string()))?;

        let mut clipboard_service = ClipboardService::new()
            .map_err(|e| HotkeyError::ClipboardError(e.to_string()))?;

        // 2. 使用带验证的 Ctrl+C 模拟（会自动等待剪贴板更新）
        // 对于终端应用，可能需要多次尝试
        let clipboard_text = match keyboard_simulator.simulate_ctrl_c_verified(&mut clipboard_service) {
            Ok(text) => {
                tracing::info!("成功复制并读取剪贴板内容: {} 字符", text.len());
                tracing::debug!("剪贴板内容前100字符: {}", &text.chars().take(100).collect::<String>());
                tracing::debug!("剪贴板内容后100字符: {}", &text.chars().skip(text.chars().count().saturating_sub(100)).collect::<String>());
                Some(text)
            }
            Err(e) => {
                tracing::warn!("首次复制失败或剪贴板未更新: {}, 尝试第二次复制（针对终端应用）", e);
                
                // 对于终端应用，尝试第二次复制
                std::thread::sleep(std::time::Duration::from_millis(50));
                match keyboard_simulator.simulate_ctrl_c_verified(&mut clipboard_service) {
                    Ok(text) => {
                        tracing::info!("第二次复制成功: {} 字符", text.len());
                        Some(text)
                    }
                    Err(e2) => {
                        tracing::warn!("第二次复制也失败: {}, 尝试直接读取剪贴板", e2);
                        // 如果两次复制都失败，尝试直接读取剪贴板（可能用户之前已经复制过）
                        match clipboard_service.get_text() {
                            Ok(text) => {
                                tracing::info!("从剪贴板读取到内容: {} 字符", text.len());
                                Some(text)
                            }
                            Err(e3) => {
                                tracing::warn!("读取剪贴板也失败: {}, 将显示空窗口", e3);
                                None
                            }
                        }
                    }
                }
            }
        };

        // 3. 获取窗口并显示
        let window = app_handle
            .get_webview_window("main")
            .ok_or_else(|| HotkeyError::WindowError("主窗口不存在".to_string()))?;

        let window_manager = WindowManager::new(window);

        window_manager
            .show()
            .map_err(|e| HotkeyError::WindowError(e.to_string()))?;
        window_manager
            .center()
            .map_err(|e| HotkeyError::WindowError(e.to_string()))?;
        window_manager
            .focus()
            .map_err(|e| HotkeyError::WindowError(e.to_string()))?;

        // 4. 发送 hotkey-triggered 事件到前端
        let payload = HotkeyTriggeredPayload {
            mode: "chat".to_string(),
            clipboard_text,
            timestamp: std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_millis() as u64,
        };

        app_handle
            .emit("hotkey-triggered", payload)
            .map_err(|e| HotkeyError::EventEmitError(e.to_string()))?;

        tracing::info!("快捷键 A 处理完成");
        Ok(())
    }

    /// 处理快捷键 B 触发事件 (静态方法)
    ///
    /// 快捷键 B (Alt + Q) 触发问答模式：
    /// 1. 显示窗口
    /// 2. 发送事件到前端
    fn handle_hotkey_b_static(app_handle: AppHandle) -> Result<(), HotkeyError> {
        tracing::info!("处理快捷键 B: 问答模式");

        // 1. 获取窗口并显示
        let window = app_handle
            .get_webview_window("main")
            .ok_or_else(|| HotkeyError::WindowError("主窗口不存在".to_string()))?;

        let window_manager = WindowManager::new(window);

        window_manager
            .show()
            .map_err(|e| HotkeyError::WindowError(e.to_string()))?;
        window_manager
            .center()
            .map_err(|e| HotkeyError::WindowError(e.to_string()))?;
        window_manager
            .focus()
            .map_err(|e| HotkeyError::WindowError(e.to_string()))?;

        // 2. 发送 hotkey-triggered 事件到前端
        let payload = HotkeyTriggeredPayload {
            mode: "chat".to_string(),
            clipboard_text: None,
            timestamp: std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_millis() as u64,
        };

        app_handle
            .emit("hotkey-triggered", payload)
            .map_err(|e| HotkeyError::EventEmitError(e.to_string()))?;

        tracing::info!("快捷键 B 处理完成");
        Ok(())
    }

    /// 注销快捷键
    ///
    /// 注销所有已注册的全局快捷键。
    pub fn unregister(&self) -> Result<(), HotkeyError> {
        tracing::info!("注销全局快捷键");

        let shortcut_a = "Alt+W".parse::<Shortcut>()
            .map_err(|e| HotkeyError::UnregisterError(format!("Alt+W 解析失败: {}", e)))?;
        let shortcut_b = "Alt+Q".parse::<Shortcut>()
            .map_err(|e| HotkeyError::UnregisterError(format!("Alt+Q 解析失败: {}", e)))?;

        self.app_handle
            .global_shortcut()
            .unregister(shortcut_a)
            .map_err(|e| HotkeyError::UnregisterError(format!("Alt+W: {}", e)))?;

        self.app_handle
            .global_shortcut()
            .unregister(shortcut_b)
            .map_err(|e| HotkeyError::UnregisterError(format!("Alt+Q: {}", e)))?;

        tracing::info!("全局快捷键注销成功");
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_hotkey_error_display() {
        let error = HotkeyError::ManagerInitError("测试错误".to_string());
        assert!(error.to_string().contains("初始化失败"));

        let error = HotkeyError::RegisterError("Alt+Q".to_string());
        assert!(error.to_string().contains("注册失败"));
    }

    #[test]
    fn test_hotkey_triggered_payload_serialization() {
        let payload = HotkeyTriggeredPayload {
            mode: "edit".to_string(),
            clipboard_text: Some("test text".to_string()),
            timestamp: 1234567890,
        };

        let json = serde_json::to_string(&payload).expect("Should serialize");
        assert!(json.contains("edit"));
        assert!(json.contains("test text"));
    }

    #[test]
    fn test_all_error_variants() {
        let errors = vec![
            HotkeyError::ManagerInitError("test".to_string()),
            HotkeyError::RegisterError("test".to_string()),
            HotkeyError::UnregisterError("test".to_string()),
            HotkeyError::KeyboardSimulatorError("test".to_string()),
            HotkeyError::ClipboardError("test".to_string()),
            HotkeyError::WindowError("test".to_string()),
            HotkeyError::EventEmitError("test".to_string()),
        ];

        for error in errors {
            assert!(!error.to_string().is_empty());
        }
    }

    #[test]
    fn test_payload_clone() {
        let original = HotkeyTriggeredPayload {
            mode: "edit".to_string(),
            clipboard_text: Some("test".to_string()),
            timestamp: 12345,
        };

        let cloned = original.clone();
        assert_eq!(original.mode, cloned.mode);
        assert_eq!(original.clipboard_text, cloned.clipboard_text);
    }
}
