@echo off
echo 正在结束相关进程...
echo.

echo 结束 Node.js 进程...
taskkill /IM node.exe /F 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✓ Node.js 进程已结束
) else (
    echo - 没有找到 Node.js 进程
)

echo.
echo 结束 npm 进程...
taskkill /IM npm.cmd /F 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✓ npm 进程已结束
) else (
    echo - 没有找到 npm 进程
)

echo.
echo 结束 Tauri 应用...
taskkill /IM tauri-ai-assistant.exe /F 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✓ Tauri 应用已结束
) else (
    echo - 没有找到 Tauri 应用
)

echo.
echo 结束 Cargo 进程...
taskkill /IM cargo.exe /F 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✓ Cargo 进程已结束
) else (
    echo - 没有找到 Cargo 进程
)

echo.
echo 结束 Rust 编译器...
taskkill /IM rustc.exe /F 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✓ Rust 编译器已结束
) else (
    echo - 没有找到 Rust 编译器
)

echo.
echo 检查端口 1420...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :1420') do (
    echo 结束占用端口 1420 的进程 %%a...
    taskkill /PID %%a /F 2>nul
)

echo.
echo ========================================
echo 清理完成！
echo ========================================
echo.
echo 现在可以重新运行: npm run tauri dev
echo.
pause
