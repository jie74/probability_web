@echo off
chcp 65001 >nul
title 概率论与数理统计可视化平台 - 本地服务器

REM ============================================
REM  一键启动网站（网页模式：本地 HTTP 服务器）
REM  双击本文件即可，浏览器会自动打开
REM  http://localhost:8848/index.html
REM  关闭本窗口即停止服务器
REM ============================================

REM 切换到 bat 所在目录（即网站根目录），无论从哪里双击都有效
cd /d "%~dp0"

set PORT=8848
set URL=http://localhost:%PORT%/index.html

REM 检查端口是否已被占用（已在运行则直接打开浏览器）
netstat -ano | findstr ":%PORT% " | findstr "LISTENING" >nul
if %errorlevel%==0 (
    echo [提示] 端口 %PORT% 已有服务在运行，直接打开浏览器...
    start "" "%URL%"
    timeout /t 2 >nul
    exit /b 0
)

echo ============================================
echo   概率论与数理统计可视化平台
echo   本地地址: %URL%
echo   请勿关闭本窗口（关闭即停止服务器）
echo ============================================
echo.

REM 优先使用 Python 启动静态服务器
where python >nul 2>nul
if %errorlevel%==0 (
    echo [启动] 正在启动本地服务器（Python）...
    start "" "%URL%"
    python -m http.server %PORT% --bind 127.0.0.1
    goto :eof
)

REM 备用方案：使用 Node.js 的 http-server
where npx >nul 2>nul
if %errorlevel%==0 (
    echo [启动] 未找到 Python，改用 Node.js 启动...
    start "" "%URL%"
    npx --yes http-server -p %PORT% -a 127.0.0.1
    goto :eof
)

echo [错误] 未找到 Python 或 Node.js，请先安装其一：
echo        Python: https://www.python.org/downloads/
echo        Node.js: https://nodejs.org/
pause
