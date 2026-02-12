/// Task 9.2: 应用配置模块
/// 
/// 定义窗口配置、快捷键配置、Mock AI 配置
/// 
/// # 需求
/// 
/// 验证需求 1.1, 1.2, 2.2, 5.2

use serde::Deserialize;

/// 应用配置
/// 
/// 包含所有应用级别的配置选项，包括窗口、快捷键和 Mock AI 配置
#[derive(Debug, Clone, Deserialize)]
pub struct AppConfig {
    /// 窗口配置
    pub window: WindowConfig,
    /// 快捷键配置
    pub hotkeys: HotkeyConfig,
    /// Mock AI 配置
    pub mock_ai: MockAIConfig,
}

/// 窗口配置
/// 
/// 定义主窗口的尺寸、行为和外观
#[derive(Debug, Clone, Deserialize)]
pub struct WindowConfig {
    /// 窗口宽度（像素）
    pub width: u32,
    /// 窗口高度（像素）
    pub height: u32,
    /// 是否始终置顶
    pub always_on_top: bool,
    /// 是否显示窗口装饰（标题栏、边框）
    pub decorations: bool,
    /// 是否透明
    pub transparent: bool,
    /// 失焦后自动隐藏延迟（毫秒）
    pub blur_timeout_ms: u64,
}

/// 快捷键配置
/// 
/// 定义全局快捷键和相关时序参数
#[derive(Debug, Clone, Deserialize)]
pub struct HotkeyConfig {
    /// 编辑模式快捷键（例如 "Alt+W"）
    pub edit_mode: String,
    /// 问答模式快捷键（例如 "Alt+Q"）
    pub chat_mode: String,
    /// Ctrl+C 后等待剪贴板更新的时间（毫秒）
    pub clipboard_delay_ms: u64,
}

/// Mock AI 配置
/// 
/// 定义 Mock AI 服务的流式响应参数
#[derive(Debug, Clone, Deserialize)]
pub struct MockAIConfig {
    /// 流式响应每个数据块之间的延迟（毫秒）
    pub chunk_delay_ms: u64,
    /// 每次发送的字符数
    pub chars_per_chunk: usize,
}

impl Default for AppConfig {
    /// 创建默认配置
    /// 
    /// # 默认值
    /// 
    /// - 窗口: 600x400, 始终置顶, 无边框, 失焦后 500ms 隐藏
    /// - 快捷键: Alt+W (编辑), Alt+Q (问答), 50ms 剪贴板延迟
    /// - Mock AI: 50ms 数据块延迟, 每次 2 个字符
    fn default() -> Self {
        Self {
            window: WindowConfig {
                width: 600,
                height: 400,
                always_on_top: true,
                decorations: false,
                transparent: false,
                blur_timeout_ms: 500,
            },
            hotkeys: HotkeyConfig {
                edit_mode: "Alt+W".to_string(),
                chat_mode: "Alt+Q".to_string(),
                clipboard_delay_ms: 50,
            },
            mock_ai: MockAIConfig {
                chunk_delay_ms: 50,
                chars_per_chunk: 2,
            },
        }
    }
}

impl AppConfig {
    /// 从配置文件加载配置（可选功能）
    /// 
    /// 如果配置文件不存在或加载失败，返回默认配置
    /// 
    /// # 参数
    /// 
    /// * `path` - 配置文件路径
    /// 
    /// # 返回
    /// 
    /// * `AppConfig` - 加载的配置或默认配置
    pub fn load_from_file(path: &str) -> Self {
        match std::fs::read_to_string(path) {
            Ok(content) => match toml::from_str(&content) {
                Ok(config) => {
                    tracing::info!("Loaded configuration from: {}", path);
                    config
                }
                Err(e) => {
                    tracing::warn!("Failed to parse config file {}: {}, using defaults", path, e);
                    Self::default()
                }
            },
            Err(e) => {
                tracing::info!("Config file {} not found: {}, using defaults", path, e);
                Self::default()
            }
        }
    }
    
    /// 验证配置的有效性
    /// 
    /// # 返回
    /// 
    /// * `Result<(), String>` - 配置有效返回 Ok，否则返回错误信息
    pub fn validate(&self) -> Result<(), String> {
        // 验证窗口尺寸
        if self.window.width < 200 || self.window.width > 3840 {
            return Err(format!("Invalid window width: {}", self.window.width));
        }
        if self.window.height < 150 || self.window.height > 2160 {
            return Err(format!("Invalid window height: {}", self.window.height));
        }
        
        // 验证快捷键不为空
        if self.hotkeys.edit_mode.is_empty() {
            return Err("Edit mode hotkey cannot be empty".to_string());
        }
        if self.hotkeys.chat_mode.is_empty() {
            return Err("Chat mode hotkey cannot be empty".to_string());
        }
        
        // 验证时序参数
        if self.hotkeys.clipboard_delay_ms > 1000 {
            return Err(format!(
                "Clipboard delay too long: {}ms",
                self.hotkeys.clipboard_delay_ms
            ));
        }
        
        if self.mock_ai.chunk_delay_ms > 500 {
            return Err(format!(
                "Mock AI chunk delay too long: {}ms",
                self.mock_ai.chunk_delay_ms
            ));
        }
        
        if self.mock_ai.chars_per_chunk == 0 || self.mock_ai.chars_per_chunk > 100 {
            return Err(format!(
                "Invalid chars per chunk: {}",
                self.mock_ai.chars_per_chunk
            ));
        }
        
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    
    /// Test default configuration values
    #[test]
    fn test_default_config() {
        let config = AppConfig::default();
        
        // Verify window config
        assert_eq!(config.window.width, 600);
        assert_eq!(config.window.height, 400);
        assert!(config.window.always_on_top);
        assert!(!config.window.decorations);
        assert!(!config.window.transparent);
        assert_eq!(config.window.blur_timeout_ms, 500);
        
        // Verify hotkey config
        assert_eq!(config.hotkeys.edit_mode, "Alt+W");
        assert_eq!(config.hotkeys.chat_mode, "Alt+Q");
        assert_eq!(config.hotkeys.clipboard_delay_ms, 50);
        
        // Verify Mock AI config
        assert_eq!(config.mock_ai.chunk_delay_ms, 50);
        assert_eq!(config.mock_ai.chars_per_chunk, 2);
    }
    
    /// Test configuration validation
    #[test]
    fn test_config_validation() {
        let config = AppConfig::default();
        assert!(config.validate().is_ok());
    }
    
    /// Test invalid window width
    #[test]
    fn test_invalid_window_width() {
        let mut config = AppConfig::default();
        config.window.width = 100; // Too small
        assert!(config.validate().is_err());
        
        config.window.width = 5000; // Too large
        assert!(config.validate().is_err());
    }
    
    /// Test invalid window height
    #[test]
    fn test_invalid_window_height() {
        let mut config = AppConfig::default();
        config.window.height = 100; // Too small
        assert!(config.validate().is_err());
        
        config.window.height = 3000; // Too large
        assert!(config.validate().is_err());
    }
    
    /// Test empty hotkey strings
    #[test]
    fn test_empty_hotkeys() {
        let mut config = AppConfig::default();
        config.hotkeys.edit_mode = String::new();
        assert!(config.validate().is_err());
        
        let mut config = AppConfig::default();
        config.hotkeys.chat_mode = String::new();
        assert!(config.validate().is_err());
    }
    
    /// Test invalid timing parameters
    #[test]
    fn test_invalid_timing_parameters() {
        let mut config = AppConfig::default();
        config.hotkeys.clipboard_delay_ms = 2000; // Too long
        assert!(config.validate().is_err());
        
        let mut config = AppConfig::default();
        config.mock_ai.chunk_delay_ms = 1000; // Too long
        assert!(config.validate().is_err());
        
        let mut config = AppConfig::default();
        config.mock_ai.chars_per_chunk = 0; // Invalid
        assert!(config.validate().is_err());
        
        let mut config = AppConfig::default();
        config.mock_ai.chars_per_chunk = 200; // Too large
        assert!(config.validate().is_err());
    }
    
    /// Test configuration cloning
    #[test]
    fn test_config_clone() {
        let config1 = AppConfig::default();
        let config2 = config1.clone();
        
        assert_eq!(config1.window.width, config2.window.width);
        assert_eq!(config1.hotkeys.edit_mode, config2.hotkeys.edit_mode);
        assert_eq!(config1.mock_ai.chunk_delay_ms, config2.mock_ai.chunk_delay_ms);
    }
    
    /// Test configuration debug formatting
    #[test]
    fn test_config_debug() {
        let config = AppConfig::default();
        let debug_str = format!("{:?}", config);
        
        assert!(debug_str.contains("AppConfig"));
        assert!(debug_str.contains("WindowConfig"));
        assert!(debug_str.contains("HotkeyConfig"));
        assert!(debug_str.contains("MockAIConfig"));
    }
    
    /// Test load from non-existent file returns default
    #[test]
    fn test_load_from_nonexistent_file() {
        let config = AppConfig::load_from_file("/nonexistent/path/config.toml");
        
        // Should return default config
        assert_eq!(config.window.width, 600);
        assert_eq!(config.window.height, 400);
    }
}
