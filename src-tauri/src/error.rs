/// Task 9.3: 应用错误类型定义
/// 
/// 使用 thiserror crate 实现统一的错误类型
/// 包含所有错误场景：快捷键、剪贴板、窗口、键盘模拟、AI 服务
/// 
/// # 需求
/// 
/// 验证需求 8.1, 8.2, 8.3, 8.4

use thiserror::Error;

/// 应用错误类型
/// 
/// 统一的错误类型，涵盖应用中所有可能的错误场景
#[derive(Debug, Error)]
pub enum AppError {
    /// 快捷键相关错误
    #[error("快捷键错误: {0}")]
    HotkeyError(String),
    
    /// 剪贴板相关错误
    #[error("剪贴板错误: {0}")]
    ClipboardError(String),
    
    /// 窗口相关错误
    #[error("窗口错误: {0}")]
    WindowError(String),
    
    /// 键盘模拟相关错误
    #[error("键盘模拟错误: {0}")]
    SimulatorError(String),
    
    /// AI 服务相关错误
    #[error("AI 服务错误: {0}")]
    AIError(String),
    
    /// 配置相关错误
    #[error("配置错误: {0}")]
    ConfigError(String),
    
    /// 通用 IO 错误
    #[error("IO 错误: {0}")]
    IoError(#[from] std::io::Error),
    
    /// Tauri 错误
    #[error("Tauri 错误: {0}")]
    TauriError(String),
}

impl AppError {
    /// 创建快捷键错误
    pub fn hotkey<S: Into<String>>(msg: S) -> Self {
        Self::HotkeyError(msg.into())
    }
    
    /// 创建剪贴板错误
    pub fn clipboard<S: Into<String>>(msg: S) -> Self {
        Self::ClipboardError(msg.into())
    }
    
    /// 创建窗口错误
    pub fn window<S: Into<String>>(msg: S) -> Self {
        Self::WindowError(msg.into())
    }
    
    /// 创建键盘模拟错误
    pub fn simulator<S: Into<String>>(msg: S) -> Self {
        Self::SimulatorError(msg.into())
    }
    
    /// 创建 AI 服务错误
    pub fn ai<S: Into<String>>(msg: S) -> Self {
        Self::AIError(msg.into())
    }
    
    /// 创建配置错误
    pub fn config<S: Into<String>>(msg: S) -> Self {
        Self::ConfigError(msg.into())
    }
    
    /// 创建 Tauri 错误
    pub fn tauri<S: Into<String>>(msg: S) -> Self {
        Self::TauriError(msg.into())
    }
    
    /// 获取错误代码
    /// 
    /// 返回一个简短的错误代码，用于日志记录和错误追踪
    pub fn code(&self) -> &'static str {
        match self {
            Self::HotkeyError(_) => "HOTKEY_ERROR",
            Self::ClipboardError(_) => "CLIPBOARD_ERROR",
            Self::WindowError(_) => "WINDOW_ERROR",
            Self::SimulatorError(_) => "SIMULATOR_ERROR",
            Self::AIError(_) => "AI_ERROR",
            Self::ConfigError(_) => "CONFIG_ERROR",
            Self::IoError(_) => "IO_ERROR",
            Self::TauriError(_) => "TAURI_ERROR",
        }
    }
    
    /// 判断错误是否可恢复
    /// 
    /// 某些错误（如剪贴板为空）是可恢复的，应用可以继续运行
    /// 其他错误（如配置错误）可能需要用户干预
    pub fn is_recoverable(&self) -> bool {
        match self {
            Self::ClipboardError(_) => true,  // 剪贴板错误通常可恢复
            Self::SimulatorError(_) => true,  // 键盘模拟失败可以跳过
            Self::AIError(_) => true,         // AI 错误不影响其他功能
            Self::HotkeyError(_) => false,    // 快捷键错误需要用户处理
            Self::WindowError(_) => false,    // 窗口错误可能影响核心功能
            Self::ConfigError(_) => false,    // 配置错误需要修复
            Self::IoError(_) => false,        // IO 错误通常需要处理
            Self::TauriError(_) => false,     // Tauri 错误可能是严重问题
        }
    }
    
    /// 获取用户友好的错误消息
    /// 
    /// 返回适合显示给用户的错误消息
    pub fn user_message(&self) -> String {
        match self {
            Self::HotkeyError(msg) => {
                format!("快捷键注册失败: {}。请检查是否与其他应用冲突。", msg)
            }
            Self::ClipboardError(msg) => {
                format!("剪贴板操作失败: {}。请手动复制文本。", msg)
            }
            Self::WindowError(msg) => {
                format!("窗口操作失败: {}。请重试。", msg)
            }
            Self::SimulatorError(msg) => {
                format!("键盘模拟失败: {}。请手动复制文本。", msg)
            }
            Self::AIError(msg) => {
                format!("AI 服务错误: {}。请重试。", msg)
            }
            Self::ConfigError(msg) => {
                format!("配置错误: {}。请检查配置文件。", msg)
            }
            Self::IoError(e) => {
                format!("文件操作失败: {}。", e)
            }
            Self::TauriError(msg) => {
                format!("应用错误: {}。请重启应用。", msg)
            }
        }
    }
}

/// 将 AppError 转换为 String，用于 Tauri 命令返回
impl From<AppError> for String {
    fn from(error: AppError) -> Self {
        error.to_string()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    
    /// Test error creation using convenience methods
    #[test]
    fn test_error_creation() {
        let err = AppError::hotkey("Test hotkey error");
        assert!(matches!(err, AppError::HotkeyError(_)));
        
        let err = AppError::clipboard("Test clipboard error");
        assert!(matches!(err, AppError::ClipboardError(_)));
        
        let err = AppError::window("Test window error");
        assert!(matches!(err, AppError::WindowError(_)));
        
        let err = AppError::simulator("Test simulator error");
        assert!(matches!(err, AppError::SimulatorError(_)));
        
        let err = AppError::ai("Test AI error");
        assert!(matches!(err, AppError::AIError(_)));
        
        let err = AppError::config("Test config error");
        assert!(matches!(err, AppError::ConfigError(_)));
        
        let err = AppError::tauri("Test Tauri error");
        assert!(matches!(err, AppError::TauriError(_)));
    }
    
    /// Test error codes
    #[test]
    fn test_error_codes() {
        assert_eq!(AppError::hotkey("test").code(), "HOTKEY_ERROR");
        assert_eq!(AppError::clipboard("test").code(), "CLIPBOARD_ERROR");
        assert_eq!(AppError::window("test").code(), "WINDOW_ERROR");
        assert_eq!(AppError::simulator("test").code(), "SIMULATOR_ERROR");
        assert_eq!(AppError::ai("test").code(), "AI_ERROR");
        assert_eq!(AppError::config("test").code(), "CONFIG_ERROR");
        assert_eq!(AppError::tauri("test").code(), "TAURI_ERROR");
    }
    
    /// Test error recoverability
    #[test]
    fn test_error_recoverability() {
        // Recoverable errors
        assert!(AppError::clipboard("test").is_recoverable());
        assert!(AppError::simulator("test").is_recoverable());
        assert!(AppError::ai("test").is_recoverable());
        
        // Non-recoverable errors
        assert!(!AppError::hotkey("test").is_recoverable());
        assert!(!AppError::window("test").is_recoverable());
        assert!(!AppError::config("test").is_recoverable());
        assert!(!AppError::tauri("test").is_recoverable());
    }
    
    /// Test user-friendly messages
    #[test]
    fn test_user_messages() {
        let err = AppError::hotkey("conflict");
        let msg = err.user_message();
        assert!(msg.contains("快捷键"));
        assert!(msg.contains("冲突"));
        
        let err = AppError::clipboard("empty");
        let msg = err.user_message();
        assert!(msg.contains("剪贴板"));
        assert!(msg.contains("手动"));
        
        let err = AppError::window("not found");
        let msg = err.user_message();
        assert!(msg.contains("窗口"));
        assert!(msg.contains("重试"));
    }
    
    /// Test error display formatting
    #[test]
    fn test_error_display() {
        let err = AppError::hotkey("test error");
        let display = format!("{}", err);
        assert!(display.contains("快捷键错误"));
        assert!(display.contains("test error"));
        
        let err = AppError::clipboard("empty clipboard");
        let display = format!("{}", err);
        assert!(display.contains("剪贴板错误"));
        assert!(display.contains("empty clipboard"));
    }
    
    /// Test error debug formatting
    #[test]
    fn test_error_debug() {
        let err = AppError::hotkey("test");
        let debug = format!("{:?}", err);
        assert!(debug.contains("HotkeyError"));
        
        let err = AppError::clipboard("test");
        let debug = format!("{:?}", err);
        assert!(debug.contains("ClipboardError"));
    }
    
    /// Test conversion to String
    #[test]
    fn test_error_to_string_conversion() {
        let err = AppError::hotkey("test error");
        let s: String = err.into();
        assert!(s.contains("快捷键错误"));
        assert!(s.contains("test error"));
    }
    
    /// Test IO error conversion
    #[test]
    fn test_io_error_conversion() {
        let io_err = std::io::Error::new(std::io::ErrorKind::NotFound, "file not found");
        let app_err: AppError = io_err.into();
        
        assert!(matches!(app_err, AppError::IoError(_)));
        assert_eq!(app_err.code(), "IO_ERROR");
    }
    
    /// Test error message contains context
    #[test]
    fn test_error_messages_contain_context() {
        let errors = vec![
            AppError::hotkey("conflict with system"),
            AppError::clipboard("empty"),
            AppError::window("not visible"),
            AppError::simulator("permission denied"),
            AppError::ai("timeout"),
            AppError::config("invalid format"),
            AppError::tauri("initialization failed"),
        ];
        
        for err in errors {
            let msg = err.to_string();
            assert!(!msg.is_empty(), "Error message should not be empty");
            assert!(msg.len() > 5, "Error message should be descriptive");
        }
    }
    
    /// Test all error variants have unique codes
    #[test]
    fn test_error_codes_are_unique() {
        let codes = vec![
            AppError::hotkey("test").code(),
            AppError::clipboard("test").code(),
            AppError::window("test").code(),
            AppError::simulator("test").code(),
            AppError::ai("test").code(),
            AppError::config("test").code(),
            AppError::tauri("test").code(),
        ];
        
        // Check all codes are unique
        for i in 0..codes.len() {
            for j in (i + 1)..codes.len() {
                assert_ne!(
                    codes[i], codes[j],
                    "Error codes should be unique: {} vs {}",
                    codes[i], codes[j]
                );
            }
        }
    }
    
    /// Test error creation with different string types
    #[test]
    fn test_error_creation_with_different_string_types() {
        // String
        let err = AppError::hotkey(String::from("test"));
        assert!(matches!(err, AppError::HotkeyError(_)));
        
        // &str
        let err = AppError::clipboard("test");
        assert!(matches!(err, AppError::ClipboardError(_)));
        
        // String slice
        let msg = String::from("test");
        let err = AppError::window(&msg);
        assert!(matches!(err, AppError::WindowError(_)));
    }
}

#[cfg(test)]
mod property_tests {
    use super::*;
    use proptest::prelude::*;
    
    proptest! {
        #![proptest_config(ProptestConfig {
            cases: 100,
            .. ProptestConfig::default()
        })]
        
        /// Property: All error messages should be non-empty
        #[test]
        fn prop_error_messages_non_empty(
            msg in "[a-zA-Z0-9 ]{1,100}"
        ) {
            let errors = vec![
                AppError::hotkey(&msg),
                AppError::clipboard(&msg),
                AppError::window(&msg),
                AppError::simulator(&msg),
                AppError::ai(&msg),
                AppError::config(&msg),
                AppError::tauri(&msg),
            ];
            
            for err in errors {
                let display = err.to_string();
                prop_assert!(!display.is_empty(), "Error message should not be empty");
                prop_assert!(display.len() > msg.len(), "Error message should include context");
            }
        }
        
        /// Property: Error codes should always be uppercase and contain ERROR
        #[test]
        fn prop_error_codes_format(
            msg in "[a-zA-Z0-9 ]{1,50}"
        ) {
            let errors = vec![
                AppError::hotkey(&msg),
                AppError::clipboard(&msg),
                AppError::window(&msg),
                AppError::simulator(&msg),
                AppError::ai(&msg),
                AppError::config(&msg),
                AppError::tauri(&msg),
            ];
            
            for err in errors {
                let code = err.code();
                prop_assert!(code.chars().all(|c| c.is_uppercase() || c == '_'), 
                    "Error code should be uppercase: {}", code);
                prop_assert!(code.contains("ERROR"), 
                    "Error code should contain ERROR: {}", code);
            }
        }
        
        /// Property: User messages should be longer than error messages
        #[test]
        fn prop_user_messages_are_descriptive(
            msg in "[a-zA-Z0-9 ]{1,50}"
        ) {
            let errors = vec![
                AppError::hotkey(&msg),
                AppError::clipboard(&msg),
                AppError::window(&msg),
                AppError::simulator(&msg),
                AppError::ai(&msg),
                AppError::config(&msg),
                AppError::tauri(&msg),
            ];
            
            for err in errors {
                let user_msg = err.user_message();
                prop_assert!(!user_msg.is_empty(), "User message should not be empty");
                prop_assert!(user_msg.len() > 10, "User message should be descriptive");
            }
        }
        
        /// Property: Recoverable errors should be consistent
        #[test]
        fn prop_recoverable_errors_consistent(
            msg in "[a-zA-Z0-9 ]{1,50}"
        ) {
            // Create same error type multiple times
            let err1 = AppError::clipboard(&msg);
            let err2 = AppError::clipboard(&msg);
            
            // Recoverability should be consistent for same error type
            prop_assert_eq!(err1.is_recoverable(), err2.is_recoverable(),
                "Same error type should have consistent recoverability");
            
            // Clipboard errors should always be recoverable
            prop_assert!(err1.is_recoverable(), "Clipboard errors should be recoverable");
        }
        
        /// Property: Error conversion to String should preserve information
        #[test]
        fn prop_error_string_conversion_preserves_info(
            msg in "[a-zA-Z0-9 ]{1,50}"
        ) {
            let err = AppError::hotkey(&msg);
            let s: String = err.into();
            
            prop_assert!(!s.is_empty(), "Converted string should not be empty");
            prop_assert!(s.contains(&msg), "Converted string should contain original message");
        }
    }
}
