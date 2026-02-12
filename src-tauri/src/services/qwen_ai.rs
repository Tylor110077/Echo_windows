use tauri::{AppHandle, Emitter};
use serde::{Deserialize, Serialize};
use reqwest::Client;
use futures::StreamExt;
use std::time::Instant;

use super::ai::{AIError, StreamChunkPayload, StreamCompletePayload};

/// 阿里云通义千问 API 请求消息
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct QwenMessage {
    pub role: String,
    pub content: String,
}

/// 阿里云通义千问 API 请求体
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct QwenRequest {
    pub model: String,
    pub messages: Vec<QwenMessage>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub stream: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub temperature: Option<f32>,
}

/// 阿里云通义千问 API 响应（非流式）
#[derive(Debug, Clone, Deserialize)]
pub struct QwenResponse {
    pub model: String,
    pub choices: Vec<QwenChoice>,
    pub usage: Option<QwenUsage>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct QwenChoice {
    pub message: QwenMessage,
    pub finish_reason: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct QwenUsage {
    pub total_tokens: u32,
    pub prompt_tokens: u32,
    pub completion_tokens: u32,
}

/// 阿里云通义千问流式响应数据块
#[derive(Debug, Clone, Deserialize)]
pub struct QwenStreamChunk {
    pub choices: Vec<QwenStreamChoice>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct QwenStreamChoice {
    pub delta: QwenDelta,
    pub finish_reason: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct QwenDelta {
    pub content: Option<String>,
}

/// 阿里云通义千问 AI 服务
pub struct QwenAIService {
    app_handle: AppHandle,
    client: Client,
    api_key: String,
    api_base: String,
}

impl QwenAIService {
    /// 创建通义千问 AI 服务实例
    pub fn new(app_handle: AppHandle) -> Result<Self, AIError> {
        // 从环境变量读取配置
        let api_key = std::env::var("DASHSCOPE_API_KEY")
            .map_err(|_| AIError::InitializationError(
                "DASHSCOPE_API_KEY 环境变量未设置".to_string()
            ))?;
        
        let api_base = std::env::var("DASHSCOPE_API_BASE")
            .unwrap_or_else(|_| "https://dashscope.aliyuncs.com".to_string());
        
        let default_model = std::env::var("DASHSCOPE_MODEL")
            .unwrap_or_else(|_| "qwen-plus".to_string());
        
        // 创建HTTP客户端，禁用代理以避免连接问题
        let client = Client::builder()
            .timeout(std::time::Duration::from_secs(60))
            .no_proxy()  // 禁用系统代理
            .build()
            .map_err(|e| AIError::InitializationError(format!("HTTP 客户端创建失败: {}", e)))?;
        
        tracing::info!("通义千问 AI 服务初始化成功: default_model={}, api_base={}", default_model, api_base);
        tracing::info!("已禁用系统代理，直接连接到 API");
        
        Ok(Self {
            app_handle,
            client,
            api_key,
            api_base,
        })
    }
    
    /// 处理用户输入并生成流式响应
    pub async fn process_input(&self, input: &str, mode: &str, history: &[crate::commands::ConversationMessage], model: &str, api_key: &str) -> Result<(), AIError> {
        self.process_input_with_temperature(input, mode, history, model, api_key, None).await
    }
    
    /// 处理用户输入并生成流式响应（支持自定义temperature）
    pub async fn process_input_with_temperature(&self, input: &str, mode: &str, history: &[crate::commands::ConversationMessage], model: &str, api_key: &str, temperature: Option<f32>) -> Result<(), AIError> {
        tracing::info!("通义千问 AI 处理输入: 模式={}, 模型={}, 输入长度={}, 历史消息数={}, temperature={:?}, api_key长度={}", mode, model, input.len(), history.len(), temperature, api_key.len());
        
        // 根据模式构建系统提示词
        let system_prompt = match mode {
            "chat" => "你是一个友好、专业的AI助手。请简洁、准确地回答用户的问题。",
            _ => "你是一个有帮助的AI助手。",
        };
        
        // 构建请求消息：系统提示词 + 历史消息 + 当前用户输入
        let mut messages = vec![
            QwenMessage {
                role: "system".to_string(),
                content: system_prompt.to_string(),
            },
        ];
        
        // 添加历史消息
        for msg in history {
            messages.push(QwenMessage {
                role: msg.role.clone(),
                content: msg.content.clone(),
            });
        }
        
        // 添加当前用户输入
        messages.push(QwenMessage {
            role: "user".to_string(),
            content: input.to_string(),
        });
        
        // 构建请求体，使用传入的模型参数
        let request = QwenRequest {
            model: model.to_string(),
            messages,
            stream: Some(true),
            temperature,
        };
        
        // 发送流式请求，使用传入的API key
        self.stream_request(request, api_key).await?;
        
        tracing::info!("通义千问 AI 响应发送完成");
        
        Ok(())
    }
    
    /// 静默处理输入（流式，用于静默替换模式）
    pub async fn process_silent_streaming(&self, input: &str, prompt_template: &str, model: &str, api_key: &str) -> Result<(), AIError> {
        tracing::info!("通义千问 AI 流式静默处理: 模型={}, 输入长度={}", model, input.len());
        
        // 构建消息：模板 + 用户输入
        let messages = vec![
            QwenMessage {
                role: "system".to_string(),
                content: "你是一个专业的文本处理助手。请严格按照用户要求处理文本，直接返回处理后的结果，不要添加任何解释、标记或额外内容。".to_string(),
            },
            QwenMessage {
                role: "user".to_string(),
                content: format!("{}\n\n{}", prompt_template, input),
            },
        ];
        
        // 构建请求体，强制 temperature = 0.1，启用流式
        let request = QwenRequest {
            model: model.to_string(),
            messages,
            stream: Some(true),
            temperature: Some(0.1),
        };
        
        // 使用流式请求方法
        self.stream_request(request, api_key).await
    }
    
    /// 静默处理输入（非流式，用于静默替换模式）
    pub async fn process_silent(&self, input: &str, prompt_template: &str, model: &str) -> Result<String, AIError> {
        tracing::info!("通义千问 AI 静默处理: 模型={}, 输入长度={}", model, input.len());
        
        // 构建消息：模板 + 用户输入
        let messages = vec![
            QwenMessage {
                role: "system".to_string(),
                content: "你是一个专业的文本处理助手。请严格按照用户要求处理文本，直接返回处理后的结果，不要添加任何解释、标记或额外内容。".to_string(),
            },
            QwenMessage {
                role: "user".to_string(),
                content: format!("{}\n\n{}", prompt_template, input),
            },
        ];
        
        // 构建请求体，强制 temperature = 0.1
        let request = QwenRequest {
            model: model.to_string(),
            messages,
            stream: Some(false),
            temperature: Some(0.1),
        };
        
        // 发送非流式请求
        let url = format!("{}/compatible-mode/v1/chat/completions", self.api_base);
        
        tracing::debug!("发送静默请求到: {}", url);
        
        let response = self.client
            .post(&url)
            .header("Authorization", format!("Bearer {}", self.api_key))
            .header("Content-Type", "application/json")
            .json(&request)
            .send()
            .await
            .map_err(|e| AIError::StreamError(format!("请求发送失败: {}", e)))?;
        
        // 检查响应状态
        if !response.status().is_success() {
            let status = response.status();
            let error_text = response.text().await.unwrap_or_else(|_| "无法读取错误信息".to_string());
            tracing::error!("API 请求失败: status={}, error={}", status, error_text);
            return Err(AIError::ResponseGenerationError(
                format!("API 返回错误: {} - {}", status, error_text)
            ));
        }
        
        // 解析响应
        let qwen_response: QwenResponse = response.json().await
            .map_err(|e| AIError::ResponseGenerationError(format!("解析响应失败: {}", e)))?;
        
        // 提取内容
        let content = qwen_response.choices
            .first()
            .ok_or_else(|| AIError::ResponseGenerationError("响应中没有选项".to_string()))?
            .message
            .content
            .clone();
        
        tracing::info!("静默处理完成，返回内容长度: {}", content.len());
        tracing::debug!("AI返回内容前100字符: {}", &content.chars().take(100).collect::<String>());
        tracing::debug!("AI返回内容后100字符: {}", &content.chars().rev().take(100).collect::<String>().chars().rev().collect::<String>());
        
        Ok(content)
    }
    
    /// 发送流式请求并处理响应
    async fn stream_request(&self, request: QwenRequest, api_key: &str) -> Result<(), AIError> {
        let url = format!("{}/compatible-mode/v1/chat/completions", self.api_base);
        
        tracing::debug!("发送请求到: {}", url);
        
        // 使用传入的API key，如果为空则使用环境变量中的
        let effective_api_key = if api_key.is_empty() {
            tracing::warn!("前端未提供API key，使用环境变量中的API key");
            &self.api_key
        } else {
            tracing::info!("使用前端提供的API key");
            api_key
        };
        
        let start_time = Instant::now();
        let mut chunk_index = 0;
        
        // 发送 POST 请求
        let response = self.client
            .post(&url)
            .header("Authorization", format!("Bearer {}", effective_api_key))
            .header("Content-Type", "application/json")
            .json(&request)
            .send()
            .await
            .map_err(|e| AIError::StreamError(format!("请求发送失败: {}", e)))?;
        
        // 检查响应状态
        if !response.status().is_success() {
            let status = response.status();
            let error_text = response.text().await.unwrap_or_else(|_| "无法读取错误信息".to_string());
            tracing::error!("API 请求失败: status={}, error={}", status, error_text);
            return Err(AIError::ResponseGenerationError(
                format!("API 返回错误: {} - {}", status, error_text)
            ));
        }
        
        // 处理流式响应
        let mut stream = response.bytes_stream();
        let mut buffer = String::new();
        let mut consecutive_errors = 0;
        const MAX_CONSECUTIVE_ERRORS: u32 = 3;
        
        while let Some(chunk_result) = stream.next().await {
            // 处理读取错误，但不立即中断
            let chunk = match chunk_result {
                Ok(c) => {
                    consecutive_errors = 0; // 重置错误计数
                    c
                }
                Err(e) => {
                    consecutive_errors += 1;
                    tracing::warn!("读取响应流出错 (第{}次): {}", consecutive_errors, e);
                    
                    if consecutive_errors >= MAX_CONSECUTIVE_ERRORS {
                        tracing::error!("连续{}次读取失败，终止流式响应", MAX_CONSECUTIVE_ERRORS);
                        return Err(AIError::StreamError(format!("读取响应流失败: {}", e)));
                    }
                    
                    // 跳过这个错误的chunk，继续处理
                    continue;
                }
            };
            
            // 尝试将字节转换为UTF-8字符串
            let chunk_str = String::from_utf8_lossy(&chunk);
            buffer.push_str(&chunk_str);
            
            // 处理 SSE 格式的数据 - 按行分割处理
            while let Some(newline_pos) = buffer.find('\n') {
                let line = buffer[..newline_pos].trim().to_string();
                buffer.drain(..=newline_pos);
                
                // 跳过空行
                if line.is_empty() {
                    continue;
                }
                
                if line.starts_with("data: ") {
                    let data = line.trim_start_matches("data: ").trim();
                    
                    // 检查是否是结束标记
                    if data == "[DONE]" {
                        tracing::debug!("收到流式响应结束标记");
                        break;
                    }
                    
                    // 解析 JSON 数据
                    match serde_json::from_str::<QwenStreamChunk>(data) {
                        Ok(stream_chunk) => {
                            if let Some(choice) = stream_chunk.choices.first() {
                                if let Some(content) = &choice.delta.content {
                                    if !content.is_empty() {
                                        tracing::debug!("发送数据块 #{}: {} 字符", chunk_index, content.len());
                                        
                                        // 发送数据块到前端
                                        let payload = StreamChunkPayload {
                                            chunk: content.clone(),
                                            index: chunk_index,
                                        };
                                        
                                        // 如果发送事件失败，记录但不中断流
                                        if let Err(e) = self.app_handle.emit("stream-chunk", payload) {
                                            tracing::warn!("发送 stream-chunk 事件失败: {}", e);
                                        } else {
                                            chunk_index += 1;
                                        }
                                    }
                                }
                            }
                        }
                        Err(e) => {
                            tracing::warn!("解析 SSE 数据失败: {}, 数据: {}", e, data);
                            // 不中断流，继续处理下一行
                        }
                    }
                }
            }
        }
        
        // 发送完成信号
        let duration = start_time.elapsed().as_millis() as u64;
        let complete_payload = StreamCompletePayload {
            total_chunks: chunk_index,
            duration,
        };
        
        tracing::info!("流式响应发送完成: {} 数据块, 耗时 {}ms", chunk_index, duration);
        
        self.app_handle
            .emit("stream-complete", complete_payload)
            .map_err(|e| AIError::EventEmitError(
                format!("发送 stream-complete 事件失败: {}", e)
            ))?;
        
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    
    #[test]
    fn test_qwen_message_serialization() {
        let message = QwenMessage {
            role: "user".to_string(),
            content: "Hello".to_string(),
        };
        
        let json = serde_json::to_string(&message).unwrap();
        assert!(json.contains("user"));
        assert!(json.contains("Hello"));
    }
    
    #[test]
    fn test_qwen_request_serialization() {
        let request = QwenRequest {
            model: "qwen-plus".to_string(),
            messages: vec![
                QwenMessage {
                    role: "user".to_string(),
                    content: "test".to_string(),
                },
            ],
            stream: Some(true),
        };
        
        let json = serde_json::to_string(&request).unwrap();
        assert!(json.contains("qwen-plus"));
        assert!(json.contains("test"));
        assert!(json.contains("stream"));
    }
    
    #[test]
    fn test_qwen_stream_chunk_deserialization() {
        let json = r#"{"choices":[{"delta":{"content":"Hello"},"finish_reason":null}]}"#;
        let chunk: QwenStreamChunk = serde_json::from_str(json).unwrap();
        
        assert_eq!(chunk.choices.len(), 1);
        assert_eq!(chunk.choices[0].delta.content, Some("Hello".to_string()));
    }
}
