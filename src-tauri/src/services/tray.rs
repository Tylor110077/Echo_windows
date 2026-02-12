use tauri::{
    AppHandle, Manager,
    tray::{TrayIconBuilder, TrayIconEvent, MouseButton, MouseButtonState},
    menu::{Menu, MenuItem, PredefinedMenuItem},
    image::Image,
};
use std::path::PathBuf;

/// 初始化系统托盘
pub fn init_tray(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    tracing::info!("初始化系统托盘");
    
    // 构建托盘菜单
    let show_item = MenuItem::with_id(app, "show", "显示主窗口", true, None::<&str>)?;
    let separator = PredefinedMenuItem::separator(app)?;
    let quit_item = MenuItem::with_id(app, "quit", "退出 Echo", true, None::<&str>)?;
    
    let menu = Menu::with_items(app, &[
        &show_item,
        &separator,
        &quit_item,
    ])?;
    
    // 加载托盘图标 - 尝试多个可能的路径
    let possible_paths = vec![
        PathBuf::from("icons/Echo.ico"),
        PathBuf::from("src-tauri/icons/Echo.ico"),
        PathBuf::from("../icons/Echo.ico"),
    ];
    
    let mut icon_path = None;
    for path in possible_paths {
        if path.exists() {
            icon_path = Some(path);
            break;
        }
    }
    
    // 如果找不到，尝试从资源目录加载
    if icon_path.is_none() {
        if let Ok(resource_dir) = app.path().resource_dir() {
            let path = resource_dir.join("icons").join("Echo.ico");
            if path.exists() {
                icon_path = Some(path);
            }
        }
    }
    
    tracing::debug!("托盘图标路径: {:?}", icon_path);
    
    // 尝试加载图标
    let icon = if let Some(path) = icon_path {
        match Image::from_path(&path) {
            Ok(img) => {
                tracing::info!("成功加载托盘图标: {:?}", path);
                img
            }
            Err(e) => {
                tracing::warn!("加载托盘图标失败: {}, 使用默认图标", e);
                // 使用应用图标作为后备
                app.default_window_icon()
                    .cloned()
                    .ok_or("无法获取默认图标")?
            }
        }
    } else {
        tracing::warn!("未找到托盘图标文件，使用默认图标");
        app.default_window_icon()
            .cloned()
            .ok_or("无法获取默认图标")?
    };
    
    // 创建托盘图标
    let _tray = TrayIconBuilder::new()
        .icon(icon)
        .menu(&menu)
        .tooltip("Echo - AI 文本助手")
        .on_menu_event(|app, event| {
            match event.id().as_ref() {
                "show" => {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.show();
                        let _ = window.set_focus();
                        let _ = window.center();
                        tracing::info!("从托盘显示主窗口");
                    }
                }
                "quit" => {
                    tracing::info!("从托盘退出应用");
                    app.exit(0);
                }
                _ => {}
            }
        })
        .on_tray_icon_event(|tray, event| {
            // 左键单击切换窗口显示/隐藏
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                let app = tray.app_handle();
                if let Some(window) = app.get_webview_window("main") {
                    match window.is_visible() {
                        Ok(true) => {
                            let _ = window.hide();
                            tracing::debug!("托盘左键点击: 隐藏窗口");
                        }
                        Ok(false) => {
                            let _ = window.show();
                            let _ = window.set_focus();
                            let _ = window.center();
                            tracing::debug!("托盘左键点击: 显示窗口");
                        }
                        Err(e) => {
                            tracing::error!("检查窗口可见性失败: {}", e);
                        }
                    }
                }
            }
        })
        .build(app)?;
    
    tracing::info!("系统托盘初始化成功");
    Ok(())
}
