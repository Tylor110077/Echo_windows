pub mod commands;
pub mod config;
pub mod error;
pub mod services;

use commands::AppState;
use services::hotkey::HotkeyListener;
use tauri::Manager;
use tracing_subscriber::{fmt, layer::SubscriberExt, util::SubscriberInitExt, EnvFilter};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // 加载 .env 文件
    if let Err(e) = dotenvy::dotenv() {
        eprintln!("Warning: Failed to load .env file: {}", e);
    }
    
    // Task 10.1: 配置 tracing 日志系统
    let env_filter = EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| EnvFilter::new("debug"));
    
    let console_layer = fmt::layer()
        .with_target(true)
        .with_thread_ids(false)
        .with_line_number(true);
    
    tracing_subscriber::registry()
        .with(env_filter)
        .with(console_layer)
        .init();
    
    tracing::info!("Logging initialized with console output");
    
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            // Initialize AppState
            let app_handle = app.handle().clone();
            let state = AppState::new(app_handle.clone())
                .expect("Failed to initialize AppState");
            
            app.manage(state);
            
            // Initialize HotkeyListener with Tauri's global shortcut plugin
            match HotkeyListener::new(app_handle.clone()) {
                Ok(_listener) => {
                    tracing::info!("全局快捷键初始化成功");
                    // Note: listener is stored in the plugin, no need to keep reference
                }
                Err(e) => {
                    tracing::error!("全局快捷键初始化失败: {}", e);
                    // Continue running even if hotkeys fail
                }
            }
            
            // Initialize system tray
            if let Err(e) = services::tray::init_tray(&app_handle) {
                tracing::error!("系统托盘初始化失败: {}", e);
                // Continue running even if tray fails
            }
            
            tracing::info!("Tauri AI Text Assistant initialized successfully");
            Ok(())
        })
        .on_window_event(|window, event| {
            // 拦截窗口关闭事件，隐藏到托盘而非退出
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                window.hide().unwrap();
                api.prevent_close();
                tracing::info!("窗口关闭请求被拦截，隐藏到托盘");
            }
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_clipboard_text,
            commands::submit_input,
            commands::hide_window,
            commands::show_window,
            commands::process_silent,
            commands::process_silent_streaming,
            commands::set_clipboard_text,
            commands::delete_selection,
            commands::paste_delta,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
