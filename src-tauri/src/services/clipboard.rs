use arboard::Clipboard;
use std::time::Duration;
use thiserror::Error;

/// 剪贴板服务错误类型
#[derive(Debug, Error)]
pub enum ClipboardError {
    #[error("剪贴板初始化失败: {0}")]
    InitializationError(String),
    
    #[error("剪贴板读取失败: {0}")]
    ReadError(String),
    
    #[error("剪贴板写入失败: {0}")]
    WriteError(String),
    
    #[error("剪贴板为空或不包含文本")]
    EmptyClipboard,
    
    #[error("剪贴板操作重试失败")]
    RetryExhausted,
}

/// 剪贴板服务
/// 
/// 负责读取和写入系统剪贴板内容，提供跨平台支持。
/// 包含重试机制以应对剪贴板访问冲突。
pub struct ClipboardService {
    clipboard: Clipboard,
}

impl ClipboardService {
    /// 创建剪贴板服务实例
    /// 
    /// # 返回
    /// 
    /// * `Ok(ClipboardService)` - 成功创建的服务实例
    /// * `Err(ClipboardError)` - 初始化失败
    /// 
    /// # 示例
    /// 
    /// ```
    /// use tauri_ai_assistant_lib::services::ClipboardService;
    /// 
    /// let service = ClipboardService::new().expect("Failed to create clipboard service");
    /// ```
    pub fn new() -> Result<Self, ClipboardError> {
        let clipboard = Clipboard::new()
            .map_err(|e| ClipboardError::InitializationError(e.to_string()))?;
        
        Ok(Self { clipboard })
    }
    
    /// 读取剪贴板文本内容
    /// 
    /// 使用重试机制（最多 3 次，间隔 20ms）以应对剪贴板访问冲突。
    /// 
    /// # 返回
    /// 
    /// * `Ok(String)` - 剪贴板中的文本内容
    /// * `Err(ClipboardError)` - 读取失败或剪贴板为空
    /// 
    /// # 示例
    /// 
    /// ```no_run
    /// use tauri_ai_assistant_lib::services::ClipboardService;
    /// 
    /// let mut service = ClipboardService::new().unwrap();
    /// match service.get_text() {
    ///     Ok(text) => println!("Clipboard content: {}", text),
    ///     Err(e) => eprintln!("Failed to read clipboard: {}", e),
    /// }
    /// ```
    pub fn get_text(&mut self) -> Result<String, ClipboardError> {
        const MAX_RETRIES: u32 = 3;
        const RETRY_DELAY_MS: u64 = 20;
        
        tracing::debug!("尝试读取剪贴板内容");
        
        let mut last_error = None;
        
        for attempt in 0..MAX_RETRIES {
            match self.clipboard.get_text() {
                Ok(text) => {
                    if text.is_empty() {
                        tracing::warn!("剪贴板为空");
                        return Err(ClipboardError::EmptyClipboard);
                    }
                    tracing::info!("成功读取剪贴板内容: {} 字符", text.len());
                    return Ok(text);
                }
                Err(e) => {
                    last_error = Some(e);
                    if attempt < MAX_RETRIES - 1 {
                        tracing::debug!("剪贴板读取失败 (尝试 {}/{}), 重试中...", attempt + 1, MAX_RETRIES);
                        std::thread::sleep(Duration::from_millis(RETRY_DELAY_MS));
                    }
                }
            }
        }
        
        let error_msg = last_error
            .map(|e| e.to_string())
            .unwrap_or_else(|| "Unknown error".to_string());
        
        tracing::error!("剪贴板读取失败，已用尽所有重试: {}", error_msg);
        
        Err(ClipboardError::ReadError(error_msg))
    }
    
    /// 写入文本到剪贴板
    /// 
    /// 使用重试机制（最多 3 次，间隔 20ms）以应对剪贴板访问冲突。
    /// 
    /// # 参数
    /// 
    /// * `text` - 要写入的文本内容
    /// 
    /// # 返回
    /// 
    /// * `Ok(())` - 写入成功
    /// * `Err(ClipboardError)` - 写入失败
    /// 
    /// # 示例
    /// 
    /// ```no_run
    /// use tauri_ai_assistant_lib::services::ClipboardService;
    /// 
    /// let mut service = ClipboardService::new().unwrap();
    /// service.set_text("Hello, World!").expect("Failed to write to clipboard");
    /// ```
    pub fn set_text(&mut self, text: &str) -> Result<(), ClipboardError> {
        const MAX_RETRIES: u32 = 3;
        const RETRY_DELAY_MS: u64 = 20;
        
        tracing::debug!("尝试写入剪贴板: {} 字符", text.len());
        
        let mut last_error = None;
        
        for attempt in 0..MAX_RETRIES {
            match self.clipboard.set_text(text) {
                Ok(_) => {
                    tracing::info!("成功写入剪贴板: {} 字符", text.len());
                    return Ok(());
                }
                Err(e) => {
                    last_error = Some(e);
                    if attempt < MAX_RETRIES - 1 {
                        tracing::debug!("剪贴板写入失败 (尝试 {}/{}), 重试中...", attempt + 1, MAX_RETRIES);
                        std::thread::sleep(Duration::from_millis(RETRY_DELAY_MS));
                    }
                }
            }
        }
        
        let error_msg = last_error
            .map(|e| e.to_string())
            .unwrap_or_else(|| "Unknown error".to_string());
        
        tracing::error!("剪贴板写入失败，已用尽所有重试: {}", error_msg);
        
        Err(ClipboardError::WriteError(error_msg))
    }
    
    /// 检查剪贴板是否包含文本
    /// 
    /// # 返回
    /// 
    /// * `true` - 剪贴板包含文本内容
    /// * `false` - 剪贴板为空或不包含文本
    /// 
    /// # 示例
    /// 
    /// ```no_run
    /// use tauri_ai_assistant_lib::services::ClipboardService;
    /// 
    /// let mut service = ClipboardService::new().unwrap();
    /// if service.has_text() {
    ///     println!("Clipboard has text");
    /// }
    /// ```
    pub fn has_text(&mut self) -> bool {
        self.get_text().is_ok()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    
    // Note: Clipboard tests may fail if run in parallel due to shared system resource
    // Run with: cargo test -- --test-threads=1
    
    #[test]
    fn test_clipboard_service_creation() {
        let result = ClipboardService::new();
        assert!(result.is_ok(), "Should be able to create clipboard service");
    }
    
    #[test]
    fn test_set_and_get_text() {
        let mut service = ClipboardService::new().expect("Failed to create service");
        let test_text = "Test clipboard content 12345";
        
        // Set text
        let set_result = service.set_text(test_text);
        assert!(set_result.is_ok(), "Should be able to set text");
        
        // Small delay to ensure clipboard is updated
        std::thread::sleep(Duration::from_millis(50));
        
        // Get text
        let get_result = service.get_text();
        assert!(get_result.is_ok(), "Should be able to get text");
        assert_eq!(get_result.unwrap(), test_text, "Retrieved text should match set text");
    }
    
    #[test]
    fn test_has_text_after_set() {
        let mut service = ClipboardService::new().expect("Failed to create service");
        
        // Set some text
        service.set_text("Some text for has_text test").expect("Failed to set text");
        
        // Small delay
        std::thread::sleep(Duration::from_millis(50));
        
        // Check has_text
        assert!(service.has_text(), "Should have text after setting");
    }
    
    #[test]
    fn test_empty_text_handling() {
        let mut service = ClipboardService::new().expect("Failed to create service");
        
        // Set empty text
        service.set_text("").expect("Should be able to set empty text");
        
        // Small delay
        std::thread::sleep(Duration::from_millis(50));
        
        // Try to get text - should return EmptyClipboard error
        let result = service.get_text();
        assert!(result.is_err(), "Getting empty text should return error");
        
        if let Err(ClipboardError::EmptyClipboard) = result {
            // Expected error type
        } else {
            panic!("Expected EmptyClipboard error, got: {:?}", result);
        }
    }
    
    /// Task 2.3: Test empty clipboard edge case
    /// Tests that reading from an empty clipboard returns the appropriate error
    /// Validates: Requirement 2.4
    #[test]
    fn test_empty_clipboard_edge_case() {
        let mut service = ClipboardService::new().expect("Failed to create service");
        
        // Clear clipboard by setting empty string
        service.set_text("").expect("Should be able to clear clipboard");
        std::thread::sleep(Duration::from_millis(50));
        
        // Attempt to read from empty clipboard
        let result = service.get_text();
        
        // Should return EmptyClipboard error
        assert!(result.is_err(), "Reading from empty clipboard should return error");
        match result {
            Err(ClipboardError::EmptyClipboard) => {
                // Expected behavior
            }
            other => panic!("Expected EmptyClipboard error, got: {:?}", other),
        }
    }
    
    /// Task 2.3: Test has_text with empty clipboard
    /// Tests that has_text returns false for empty clipboard
    /// Validates: Requirement 2.4
    #[test]
    fn test_has_text_with_empty_clipboard() {
        let mut service = ClipboardService::new().expect("Failed to create service");
        
        // Clear clipboard
        service.set_text("").expect("Should be able to clear clipboard");
        std::thread::sleep(Duration::from_millis(50));
        
        // has_text should return false for empty clipboard
        assert!(!service.has_text(), "has_text should return false for empty clipboard");
    }
    
    /// Task 2.3: Test whitespace-only clipboard
    /// Tests edge case where clipboard contains only whitespace
    /// Validates: Requirement 2.4
    #[test]
    fn test_whitespace_only_clipboard() {
        let mut service = ClipboardService::new().expect("Failed to create service");
        
        // Set whitespace-only text
        let whitespace_text = "   \t\n  ";
        service.set_text(whitespace_text).expect("Should be able to set whitespace text");
        std::thread::sleep(Duration::from_millis(50));
        
        // Should be able to read whitespace text (it's not empty)
        let result = service.get_text();
        assert!(result.is_ok(), "Should be able to read whitespace text");
        assert_eq!(result.unwrap(), whitespace_text, "Whitespace should be preserved");
    }
    
    /// Task 2.3: Test error message format for read failure
    /// Tests that read errors contain meaningful error messages
    /// Validates: Requirement 2.4
    #[test]
    fn test_read_error_message_format() {
        let mut service = ClipboardService::new().expect("Failed to create service");
        
        // Set empty text to trigger EmptyClipboard error
        service.set_text("").expect("Should be able to set empty text");
        std::thread::sleep(Duration::from_millis(50));
        
        let result = service.get_text();
        
        // Verify error message is meaningful
        match result {
            Err(e) => {
                let error_msg = e.to_string();
                assert!(!error_msg.is_empty(), "Error message should not be empty");
                assert!(
                    error_msg.contains("剪贴板") || error_msg.contains("clipboard"),
                    "Error message should mention clipboard: {}",
                    error_msg
                );
            }
            Ok(_) => panic!("Expected error, got Ok"),
        }
    }
    
    /// Task 2.3: Test multiple consecutive reads
    /// Tests that multiple reads of the same clipboard content are consistent
    /// Validates: Requirement 2.4
    #[test]
    fn test_multiple_consecutive_reads() {
        let mut service = ClipboardService::new().expect("Failed to create service");
        
        let test_text = "Consistent clipboard content";
        service.set_text(test_text).expect("Failed to set text");
        std::thread::sleep(Duration::from_millis(50));
        
        // Read multiple times
        for i in 0..5 {
            let result = service.get_text();
            assert!(result.is_ok(), "Read #{} should succeed", i + 1);
            assert_eq!(
                result.unwrap(),
                test_text,
                "Read #{} should return consistent content",
                i + 1
            );
        }
    }
    
    /// Task 2.3: Test very long text edge case
    /// Tests clipboard handling with very long text content
    /// Validates: Requirement 2.4
    #[test]
    fn test_very_long_text() {
        let mut service = ClipboardService::new().expect("Failed to create service");
        
        // Create a very long text (10KB)
        let long_text = "A".repeat(10_000);
        
        let set_result = service.set_text(&long_text);
        assert!(set_result.is_ok(), "Should be able to set very long text");
        
        std::thread::sleep(Duration::from_millis(100)); // Longer delay for large content
        
        let get_result = service.get_text();
        assert!(get_result.is_ok(), "Should be able to read very long text");
        assert_eq!(
            get_result.unwrap().len(),
            long_text.len(),
            "Long text length should be preserved"
        );
    }
    
    /// Task 2.3: Test rapid write-read cycles
    /// Tests clipboard service under rapid consecutive operations
    /// Validates: Requirement 2.4
    #[test]
    fn test_rapid_write_read_cycles() {
        let mut service = ClipboardService::new().expect("Failed to create service");
        
        for i in 0..10 {
            let text = format!("Rapid test iteration {}", i);
            
            service.set_text(&text).expect("Rapid write should succeed");
            std::thread::sleep(Duration::from_millis(30));
            
            let result = service.get_text();
            assert!(result.is_ok(), "Rapid read #{} should succeed", i);
            assert_eq!(
                result.unwrap(),
                text,
                "Rapid read #{} should return correct content",
                i
            );
        }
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
        
        /// **Feature: tauri-ai-text-assistant, Property 1: 剪贴板文本传递完整性**
        /// 
        /// **Validates: Requirements 2.5**
        /// 
        /// 对于任何有效的剪贴板文本内容，当系统成功读取后，传递给前端状态的文本
        /// 应该与剪贴板中的原始文本完全一致。
        /// 
        /// This property test verifies that:
        /// 1. Any text written to the clipboard can be read back
        /// 2. The read text is identical to the written text
        /// 3. No data corruption or loss occurs during the round-trip
        #[test]
        fn prop_clipboard_text_integrity(
            text in "[\\PC]{1,1000}"  // Any printable character, 1-1000 chars
        ) {
            // Skip empty strings as they are handled separately
            prop_assume!(!text.is_empty());
            
            // Create clipboard service
            let mut service = ClipboardService::new()
                .expect("Failed to create clipboard service");
            
            // Write text to clipboard
            service.set_text(&text)
                .expect("Failed to write text to clipboard");
            
            // Small delay to ensure clipboard is updated
            std::thread::sleep(Duration::from_millis(50));
            
            // Read text back from clipboard
            let retrieved_text = service.get_text()
                .expect("Failed to read text from clipboard");
            
            // Verify integrity: retrieved text must match original text exactly
            prop_assert_eq!(
                &retrieved_text,
                &text,
                "Clipboard text integrity violated: retrieved text does not match original"
            );
        }
        
        #[test]
        fn prop_clipboard_unicode_integrity(
            text in "[\\p{L}\\p{N}\\p{P}\\p{S}\\s]{1,500}"  // Unicode letters, numbers, punctuation, symbols, whitespace
        ) {
            // Skip empty strings
            prop_assume!(!text.trim().is_empty());
            
            let mut service = ClipboardService::new()
                .expect("Failed to create clipboard service");
            
            service.set_text(&text)
                .expect("Failed to write unicode text to clipboard");
            
            std::thread::sleep(Duration::from_millis(50));
            
            let retrieved_text = service.get_text()
                .expect("Failed to read unicode text from clipboard");
            
            prop_assert_eq!(
                &retrieved_text,
                &text,
                "Unicode text integrity violated"
            );
        }
        
        #[test]
        fn prop_clipboard_special_chars_integrity(
            text in r"[\n\r\t\x20-\x7E]{1,500}"  // Newlines, tabs, printable ASCII
        ) {
            prop_assume!(!text.is_empty());
            
            let mut service = ClipboardService::new()
                .expect("Failed to create clipboard service");
            
            service.set_text(&text)
                .expect("Failed to write text with special chars to clipboard");
            
            std::thread::sleep(Duration::from_millis(50));
            
            let retrieved_text = service.get_text()
                .expect("Failed to read text with special chars from clipboard");
            
            prop_assert_eq!(
                &retrieved_text,
                &text,
                "Special characters integrity violated"
            );
        }
        
        #[test]
        fn prop_clipboard_multiple_operations(
            texts in prop::collection::vec("[\\PC]{1,200}", 2..5)
        ) {
            let mut service = ClipboardService::new()
                .expect("Failed to create clipboard service");
            
            // Test multiple sequential write-read operations
            for text in texts.iter() {
                prop_assume!(!text.is_empty());
                
                service.set_text(text)
                    .expect("Failed to write text in sequence");
                
                std::thread::sleep(Duration::from_millis(50));
                
                let retrieved = service.get_text()
                    .expect("Failed to read text in sequence");
                
                prop_assert_eq!(
                    &retrieved,
                    text,
                    "Sequential operation integrity violated"
                );
            }
        }
    }
}
