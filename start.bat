@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Sunhwa 运营工作台
echo.
echo   正在启动 Sunhwa 运营工作台...
echo   浏览器将自动打开 http://localhost:5178
echo   关闭此窗口即可停止服务
echo.
start "" "http://localhost:5178"
node server.js
pause
